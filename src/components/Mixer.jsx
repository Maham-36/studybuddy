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
const samples={Rain:'rain',Ocean:'waves',Breeze:'wind',Fireplace:'fireplace',Café:'coffee-shop',Thunder:'storm',Birdsong:'birds'}
const channels=[...Object.keys(samples),'Brown noise','Piano']

function layer(ctx,name,onFailure){
  const out=ctx.createGain()
  out.gain.value=0
  out.connect(ctx.destination)
  let stop
  if(samples[name]){
    const audio=new Audio('/sounds/'+samples[name]+'.mp3')
    audio.loop=true
    const source=ctx.createMediaElementSource(audio)
    source.connect(out)
    let active=true
    audio.play().catch(()=>{if(active)onFailure()})
    stop=()=>{active=false;audio.pause();source.disconnect();audio.removeAttribute('src');audio.load()}
  }else if(name==='Brown noise'){
    const noise=ctx.createBufferSource()
    const buffer=ctx.createBuffer(1,ctx.sampleRate*12,ctx.sampleRate)
    const data=buffer.getChannelData(0)
    let last=0
    for(let i=0;i<data.length;i++){
      last=0.997*last+(Math.random()-0.5)*0.022
      data[i]=last*Math.min(i/400,(data.length-i)/400,1)
    }
    noise.buffer=buffer
    noise.loop=true
    noise.connect(out)
    noise.start()
    stop=()=>noise.stop()
  }else{
    let beat=0
    const play=()=>{
      const root=[48,55,64,67,45,52,60,64,41,48,57,60,43,50,59,62][beat++%16]
      for(const harmonic of [1,2,3,4]){
        const tone=ctx.createOscillator()
        const env=ctx.createGain()
        const time=ctx.currentTime
        tone.frequency.value=440*2**((root-69)/12)*harmonic
        env.gain.setValueAtTime(0,time)
        env.gain.linearRampToValueAtTime(0.17/harmonic**2,time+0.012)
        env.gain.exponentialRampToValueAtTime(0.0001,time+3.6)
        tone.connect(env).connect(out)
        tone.start()
        tone.stop(time+3.6)
      }
    }
    play()
    const id=setInterval(play,810)
    stop=()=>clearInterval(id)
  }
  return {volume:v=>out.gain.setTargetAtTime(v/100,ctx.currentTime,0.04),stop:()=>{stop();out.disconnect()}}
}

export default function Mixer(){
  const period=usePeriod()
  const ctx=useRef(null)
  const tracks=useRef({})
  const [error,report]=useState('')
  const [levels,set]=useState({})
  const [saved,save]=useState(()=>JSON.parse(localStorage.getItem('studybuddy-mixes')||'[]'))
  const [name,rename]=useState('')
  useEffect(()=>()=>{Object.values(tracks.current).forEach(t=>t.stop());ctx.current?.close()},[])
  function mix(next){
    report('')
    ctx.current??=new AudioContext()
    ctx.current.resume()
    for(const key of channels){
      if(next[key]){
        tracks.current[key]??=layer(ctx.current,key,()=>{
          tracks.current[key]?.stop()
          delete tracks.current[key]
          set(old=>({...old,[key]:0}))
          report('Could not play '+key+'. Try again.')
        })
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
    <h3>Sound mixer</h3><small>Tap a name to hear it alone. Drag sliders to blend.</small>{error&&<p role="alert">{error}</p>}
    <button onClick={()=>mix(scenes[period])}>Play {period} mix</button>
    <div className="mix-presets">{['Coast','Storm','Hearth'].map(s=><button key={s} onClick={()=>mix(scenes[s])}>{s}</button>)}</div>
    {channels.map(key=><div className="channel" key={key}>
      <button aria-label={'Listen to '+key+' alone'} onClick={()=>mix({[key]:55})}>{key}</button>
      <input type="range" aria-label={key} min="0" max="100" value={levels[key]||0} onChange={e=>mix({...levels,[key]:Number(e.target.value)})}/><output>{levels[key]||0}%</output></div>)}
    <a href="/sounds/credits.txt" target="_blank" rel="noreferrer">Recording credits</a>
    <button onClick={()=>mix({})}>Mute all layers</button>
    <form onSubmit={e=>{e.preventDefault();if(!name.trim())return;store([...saved.filter(s=>s.name!==name.trim()),{name:name.trim(),levels}]);rename('')}}>
      <input placeholder="Name your mix" aria-label="Mix name" maxLength={24} value={name} onChange={e=>rename(e.target.value)}/>
      <button disabled={!name.trim()||!Object.values(levels).some(Boolean)}>Save</button>
    </form>
    {saved.map(s=><div className="mix-presets" key={s.name}><button onClick={()=>mix(s.levels)}>{s.name}</button><button aria-label={'Remove '+s.name} onClick={()=>store(saved.filter(item=>item!==s))}>×</button></div>)}
  </div>
}
