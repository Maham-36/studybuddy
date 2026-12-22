import test from 'node:test'
import assert from 'node:assert/strict'
import chat from '../api/chat.js'

test('Gemini tutor handles context, follow-ups and safe errors', async t => {
  const oldKey = process.env.GEMINI_API_KEY
  t.after(()=>{if(oldKey===undefined) delete process.env.GEMINI_API_KEY; else process.env.GEMINI_API_KEY=oldKey})
  const req = {method:'POST',headers:{},socket:{},body:{
    context:{subject:'Math'},
    messages:[{role:'assistant',content:'old'},{role:'user',content:'Fractions'},{role:'assistant',content:'Half'},{role:'user',content:'quiz me'}]
  }}
  const res = {status(code){this.code=code;return this},json(body){return body}}
  delete process.env.GEMINI_API_KEY
  await chat(req,res)
  assert.equal(res.code,503)
  process.env.GEMINI_API_KEY=' dummy '
  let status=200
  const mock=t.mock.method(globalThis,'fetch',async(url,options)=>{
    assert.equal(options.headers['x-goog-api-key'],'dummy')
    assert(!url.includes('dummy'))
    const {contents}=JSON.parse(options.body)
    assert.deepEqual(contents.map(c=>c.role),['user','model','user'])
    assert.match(contents[0].parts[0].text,/Math/)
    return Response.json(status===200?{candidates:[{content:{parts:[{thought:true,text:'hidden'},{text:'Question'}]}}]}:
      {error:{message:'private',details:[{reason:'API_KEY_INVALID'}]}},{status})
  })
  assert.deepEqual(await chat(req,res),{answer:'Question'})
  status=429
  assert.match((await chat(req,res)).error,/usage limit/)
  status=400
  assert.match((await chat(req,res)).error,/denied access/)
  assert.equal(mock.mock.callCount(),3)
})
