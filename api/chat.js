const requests = new Map()
export default async function chat(req,res) {
  if (req.method !== 'POST') return res.status(405).end()
  const {messages,context} = req.body || {}
  if (!Array.isArray(messages) || !messages.length || messages.length > 12 ||
      messages.some(m => !['user','assistant'].includes(m?.role) || typeof m.content !== 'string' || m.content.length > 6000))
    return res.status(400).json({error:'Check your message length.'})
  const key = process.env.OPENAI_API_KEY?.trim()
  if (!key) return res.status(503).json({error:'AI is offline. The site owner needs to configure OPENAI_API_KEY.'})
  // Per-instance burst protection. Configure a shared limit at the Vercel edge too.
  const now=Date.now()
  const ip=req.headers["x-vercel-forwarded-for"] || req.socket.remoteAddress
  for (const [key,bucket] of requests) if(bucket.until<=now) requests.delete(key)
  const bucket=requests.get(ip) || {count:0,until:now+60000}
  requests.set(ip,bucket)
  if (++bucket.count>12) return res.status(429).json({error:"Please wait a minute before asking again."})
  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions',{
      method:'POST',signal:AbortSignal.timeout(40000),
      headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},
      body:JSON.stringify({
        model:process.env.OPENAI_MODEL || 'gpt-4.1-mini',max_completion_tokens:1200,
        messages:[
          {role:'system',content:'You are StudyBuddy, a patient tutor. Answer the actual question in the learner’s language. Use clear steps and worked examples. For Feynman practice identify specific gaps in their explanation. Follow the learner’s preferences when relevant. Use plain text.'},
          {role:'user',content:'Study preferences: '+JSON.stringify(context || {}).slice(0,600)},
          ...messages.map(({role,content})=>({role,content}))
        ]
      })
    })
    const data = await response.json()
    if (!response.ok) {
      const code = data.error?.code || data.error?.type
      let error = 'The AI service is temporarily unavailable. Please retry shortly.'
      if (['insufficient_quota','billing_hard_limit_reached','billing_not_active'].includes(code)) {
        error = 'Buddy has no available API quota. The site owner should check OpenAI billing and usage limits.'
      } else if (response.status === 401) {
        error = 'OpenAI rejected the API key. The site owner should check the key in Vercel and redeploy.'
      } else if (response.status === 429) {
        error = 'Buddy is handling too many requests. Please wait a minute and retry.'
      } else if (response.status === 403 || response.status === 404) {
        error = 'Buddy cannot access the AI service or model. The site owner should check OpenAI project permissions and model access.'
      } else if (response.status === 400) {
        error = 'The AI service rejected the request. Try a shorter question or start a new chat.'
      }
      // Never record the provider message, which can contain key fragments.
      console.error('Tutor request failed', response.status, response.headers.get('x-request-id'))
      return res.status(502).json({error})
    }
    const answer = data.choices?.[0]?.message?.content
    if (!answer) return res.status(502).json({error:'Buddy returned an empty response. Try rephrasing your question.'})
    res.json({answer})
  } catch (error) {
    const timeout = error.name === 'TimeoutError'
    res.status(timeout ? 504 : 502).json({error:timeout
      ? 'Buddy took too long to respond. Try a shorter question.'
      : 'Could not connect to the AI service. Please retry shortly.'})
  }
}
