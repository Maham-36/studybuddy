const requests = new Map()
export default async function chat(req,res) {
  if (req.method !== 'POST') return res.status(405).end()
  const {messages,context} = req.body || {}
  if (!Array.isArray(messages) || !messages.length || messages.length > 12 ||
      messages.some(m => !['user','assistant'].includes(m?.role) || typeof m.content !== 'string' || m.content.length > 6000))
    return res.status(400).json({error:'Check your message length.'})
  if (!process.env.OPENAI_API_KEY) return res.status(503).json({error:'AI is offline. The site owner needs to configure OPENAI_API_KEY.'})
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
      headers:{Authorization:'Bearer '+process.env.OPENAI_API_KEY,'Content-Type':'application/json'},
      body:JSON.stringify({
        model:process.env.OPENAI_MODEL || 'gpt-4.1-mini',max_completion_tokens:1200,
        messages:[
          {role:'system',content:'You are StudyBuddy, a patient tutor. Answer the actual question in the learner’s language. Use clear steps and worked examples. For Feynman practice identify specific gaps in their explanation. Follow the learner’s preferences when relevant. Use plain text.'},
          {role:'user',content:'Study preferences: '+JSON.stringify(context || {}).slice(0,600)},
          ...messages.map(({role,content})=>({role,content}))
        ]
      })
    })
    const answer = (await response.json()).choices?.[0]?.message?.content
    if (!response.ok || !answer) throw Error()
    res.json({answer})
  } catch {
    res.status(502).json({error:'Buddy could not answer right now. Please try again.'})
  }
}
