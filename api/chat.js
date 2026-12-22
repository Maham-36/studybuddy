const requests = new Map()
export default async function chat(req,res) {
  if (req.method !== 'POST') return res.status(405).end()
  const {messages,context} = req.body || {}
  if (!Array.isArray(messages) || !messages.length || messages.length > 12 ||
      messages.some(m => !['user','assistant'].includes(m?.role) || typeof m.content !== 'string' || m.content.length > 6000))
    return res.status(400).json({error:'Check your message length.'})
  const key = process.env.GEMINI_API_KEY?.trim()
  if (!key) return res.status(503).json({error:'AI is offline. The site owner needs to configure GEMINI_API_KEY.'})
  // Per-instance burst protection. Configure a shared limit at the Vercel edge too.
  const now=Date.now()
  const ip=req.headers["x-vercel-forwarded-for"] || req.socket.remoteAddress
  for (const [key,bucket] of requests) if(bucket.until<=now) requests.delete(key)
  const bucket=requests.get(ip) || {count:0,until:now+60000}
  requests.set(ip,bucket)
  if (++bucket.count>12) return res.status(429).json({error:"Please wait a minute before asking again."})
  const model = process.env.GEMINI_MODEL?.trim() || 'gemini-3.1-flash-lite'
  const url = 'https://generativelanguage.googleapis.com/v1beta/models/' +
    encodeURIComponent(model) + ':generateContent'
  // A rolling 12-message window can begin with an orphaned assistant reply.
  const first = messages.findIndex(m => m.role === 'user')
  if (first < 0 || messages.at(-1).role !== 'user') {
    return res.status(400).json({error:'Please send a question.'})
  }
  const contents = messages.slice(first).map(({role,content}) => ({
    role: role === 'assistant' ? 'model' : 'user',
    parts: [{text:content}]
  }))
  contents[0].parts.unshift({text:'Study preferences: ' + JSON.stringify(context || {}).slice(0,600) + '\n'})
  try {
    const response = await fetch(url, {
      method:'POST',
      headers:{'Content-Type':'application/json','x-goog-api-key':key},
      signal:AbortSignal.timeout(40000),
      body:JSON.stringify({
        systemInstruction:{parts:[{text:'You are StudyBuddy, a patient tutor. Answer in the learner’s language. Use plain text, concise steps and concrete examples. For Feynman practice identify specific gaps. For quizzes ask one question at a time and wait for the answer. Apply study preferences when relevant.'}]},
        contents,
        generationConfig:{maxOutputTokens:2048,...(req.body.deck===true?{
          responseMimeType:'application/json',
          responseSchema:{type:'ARRAY',items:{type:'OBJECT',required:['front','back'],
            properties:{front:{type:'STRING'},back:{type:'STRING'}}}}
        }:{})}
      })
    })
    const data = await response.json().catch(()=>({}))
    if (!response.ok) {
      const status = response.status
      const invalidKey = data.error?.details?.some(d=>d.reason==='API_KEY_INVALID')
      let error = 'Gemini is unavailable. Try again shortly.'
      if (status === 429) error = 'Gemini reached a usage limit. Try later or check the project quota in Google AI Studio.'
      else if (invalidKey || status === 401 || status === 403) error = 'Gemini denied access. Check the server key and project permissions.'
      else if (status === 404) error = 'The selected Gemini model is unavailable. Check GEMINI_MODEL.'
      else if (status === 400) error = 'Gemini rejected the request. Check the request and regional availability.'
      return res.status(status === 429 ? 429 : 502).json({error})
    }
    const candidate = data.candidates?.[0]
    const answer = candidate?.content?.parts?.filter(p=>!p.thought).map(p=>p.text).join('').trim()
    if (!answer || data.promptFeedback?.blockReason || candidate.finishReason === 'SAFETY') {
      return res.status(422).json({error:'Buddy could not answer this question. Try rephrasing it.'})
    }
    return res.json({answer})
  } catch (error) {
    const timeout = error.name === 'TimeoutError'
    return res.status(timeout ? 504 : 502).json({error:timeout
      ? 'Buddy took too long. Try a shorter question.'
      : 'Could not reach Gemini. Please retry shortly.'})
  }
}
