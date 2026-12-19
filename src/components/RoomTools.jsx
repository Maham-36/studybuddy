import {useEffect,useRef,useState} from 'react'
import {AudioLines, Sparkles, X} from 'lucide-react'
import AIStudyBuddy from '../pages/AIStudyBuddy'

function ambience(name,volume){
  const ctx=new AudioContext()
  const gain=ctx.createGain()
  gain.gain.value=volume
  gain.connect(ctx.destination)
  const buffer=ctx.createBuffer(1,ctx.sampleRate*8,ctx.sampleRate)
  const samples=buffer.getChannelData(0)
  for(let i=0;i<samples.length;i++) samples[i]=Math.random()*2-1
  const noise=ctx.createBufferSource()
  noise.buffer=buffer
  noise.loop=true
  const filter=ctx.createBiquadFilter()
  filter.frequency.value={'Soft rain':3200,'Ocean waves':950,'Brown noise':165,'Forest breeze':480}[name]
  const level=ctx.createGain()
  level.gain.value=name==='Brown noise'?1.6:0.42
  if(name==='Ocean waves'||name==='Forest breeze'){
    const swell=ctx.createOscillator()
    swell.frequency.value=name==='Ocean waves'?0.12:0.065
    const depth=ctx.createGain()
    depth.gain.value=0.29
    swell.connect(depth).connect(level.gain)
    swell.start()
  }
  noise.connect(filter).connect(level).connect(gain)
  noise.start()
  ctx.resume()
  return {stop:()=>ctx.close(),adjust:v=>gain.gain.setTargetAtTime(v,ctx.currentTime,0.04)}
}

export default function RoomTools({room,subject}){
  const [panel,show]=useState('')
  const [sound,setSound]=useState('')
  const [volume,setVolume]=useState(0.35)
  const player=useRef()
  useEffect(()=>()=>player.current?.stop(),[])
  function play(name){
    player.current?.stop()
    player.current=name?ambience(name,volume):null
    setSound(name)
  }
  return <div className="room-tools">
    <div hidden={panel!=='chat'}><AIStudyBuddy room={room} subject={subject}/></div>
    {panel==='audio' && <div className="sound-box">
      <h3>Calming sounds</h3>
      {['Soft rain','Ocean waves','Brown noise','Forest breeze',''].map(name=>
        <button key={name} aria-pressed={sound===name} onClick={()=>play(name)}>{name||'Off'}</button>)}
      <input type="range" aria-label="Ambience volume" min="0" max="1" step=".01" value={volume} onChange={e=>{
        setVolume(+e.target.value)
        player.current?.adjust(+e.target.value)
      }}/>
    </div>}
    <div className="tool-row">
      <button onClick={()=>show(panel==='audio'?'':'audio')}><AudioLines size={16}/>{sound||'Sounds'}</button>
      <button onClick={()=>show(panel==='chat'?'':'chat')}><Sparkles size={16}/>AI Buddy</button>
      {panel && <button aria-label="Close" onClick={()=>show('')}><X size={16}/></button>}
    </div>
  </div>
}
