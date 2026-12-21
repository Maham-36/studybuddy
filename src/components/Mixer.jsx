import {useEffect,useRef,useState} from 'react'
import {usePeriod} from './World'

const scenes={
  morning:{Birdsong:35,Breeze:20},
  afternoon:{Café:30,Piano:18},
  evening:{Fireplace:36,Piano:25},
  night:{Rain:32,'Brown noise':25},
  Coast:{Ocean:40,Breeze:30},
  Storm:{Thunder:30,Rain:40,'Brown noise':20},
  Hearth:{Fireplace:40,Rain:35}
}
const spectrum={Rain:3000,Ocean:850,'Brown noise':150,Breeze:520,Fireplace:270,Café:650,Thunder:100,Birdsong:0,Piano:0}

// Each layer has its own gain, with one shared audio context for the mixer.
function layer(ctx,name){
  const out=ctx.createGain()
  out.gain.value=0
  out.connect(ctx.destination)
  const noise=ctx.createBufferSource()
  const buf=ctx.createBuffer(1,ctx.sampleRate*8,ctx.sampleRate)
  const data=buf.getChannelData(0)
  for(let i=0;i<data.length;i++){
    const t=i/ctx.sampleRate
    let amp=0.35
    if(name==='Thunder')amp=2*Math.exp(-t*0.9)*Math.min(t*14,1)
    if(name==='Ocean'||name==='Breeze')amp+=0.28*Math.sin(t*Math.PI/4)
    if(name==='Fireplace')amp=Math.random()<0.001?7:0.45
    if(name==='Brown noise')amp=1.3
    if(name==='Café')amp=0.28+0.12*Math.sin(t*Math.PI*2)
    data[i]=(Math.random()*2-1)*amp
  }
  noise.buffer=buf
  noise.loop=true
  const filter=ctx.createBiquadFilter()
  filter.frequency.value=spectrum[name]
  noise.connect(filter).connect(out)
  if(spectrum[name])noise.start()
  let n=0
  function note(){
    const bird=name==='Birdsong'
    const cafe=name==='Café'
    const time=ctx.currentTime
    const f=bird?1700+Math.random()*850:cafe?850+Math.random()*900:[261.63,329.63,392,493.88,440,329.63,293.66,392][n++%8]
    const length=bird?0.23:cafe?0.18:3.2
    for(const harmonic of [1,2,3]){
      const tone=ctx.createOscillator()
      const env=ctx.createGain()
      tone.frequency.setValueAtTime(f*harmonic,time)
      if(bird)tone.frequency.exponentialRampToValueAtTime(f*1.45*harmonic,time+length)
      env.gain.setValueAtTime(0,time)
      env.gain.linearRampToValueAtTime((bird?0.055:cafe?0.04:0.13)/harmonic**2,time+0.014)
      env.gain.exponentialRampToValueAtTime(0.0001,time+length)
      tone.connect(env).connect(out)
      tone.start()
      tone.stop(time+length)
    }
  }
  let interval
  if(['Piano','Café','Birdsong'].includes(name)){
    note()
    interval=setInterval(note,name==='Piano'?1350:name==='Birdsong'?2300:3900)
  }
  return {volume:v=>out.gain.setTargetAtTime(v/100,ctx.currentTime,0.04),stop:()=>{
    clearInterval(interval)
    if(spectrum[name])noise.stop()
    out.disconnect()
  }}
}

export default function Mixer(){
  const period=usePeriod()
  const ctx=useRef(null)
  const tracks=useRef({})
  const [levels,set]=useState({})
  const [saved,save]=useState(()=>JSON.parse(localStorage.getItem('studybuddy-mixes')||'[]'))
  const [name,rename]=useState('')
  useEffect(()=>()=>{Object.values(tracks.current).forEach(t=>t.stop());ctx.current?.close()},[])
  function mix(next){
    ctx.current??=new AudioContext()
    ctx.current.resume()
    for(const key of Object.keys(spectrum)){
      if(next[key]){
        tracks.current[key]??=layer(ctx.current,key)
        tracks.current[key].volume(next[key])
      }else if(tracks.current[key]){
        tracks.current[key].stop()
        delete tracks.current[key]
      }
    }
    set(next)
  }
  function store(items){save(items);localStorage.setItem('studybuddy-mixes',JSON.stringify(items))}
  return <div className="sound-box">
    <h3>Sound mixer</h3>
    <button onClick={()=>mix(scenes[period])}>Play {period} mix</button>
    <div className="mix-presets">{['Coast','Storm','Hearth'].map(s=><button key={s} onClick={()=>mix(scenes[s])}>{s}</button>)}</div>
    {Object.keys(spectrum).map(key=><label key={key}>{key}<input type="range" min="0" max="100" value={levels[key]||0} onChange={e=>mix({...levels,[key]:Number(e.target.value)})}/></label>)}
    <button onClick={()=>mix({})}>Mute all layers</button>
    <form onSubmit={e=>{e.preventDefault();if(!name.trim())return;store([...saved.filter(s=>s.name!==name.trim()),{name:name.trim(),levels}]);rename('')}}>
      <input placeholder="Name your mix" aria-label="Mix name" maxLength={24} value={name} onChange={e=>rename(e.target.value)}/>
      <button disabled={!name.trim()||!Object.values(levels).some(Boolean)}>Save</button>
    </form>
    {saved.map(s=><div className="mix-presets" key={s.name}><button onClick={()=>mix(s.levels)}>{s.name}</button><button aria-label={'Remove '+s.name} onClick={()=>store(saved.filter(item=>item!==s))}>×</button></div>)}
  </div>
}
