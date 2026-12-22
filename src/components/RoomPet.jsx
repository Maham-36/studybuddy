import {useEffect,useState} from 'react'
import {Pet} from './World'

export default function RoomPet({rest,party,running}){
  const name=localStorage.getItem('studybuddy-pet')||'Plum'
  const [tick,advance]=useState(0)
  const [playing,play]=useState(false)
  useEffect(()=>{
    const timer=setInterval(()=>advance(t=>t+1),9000)
    return ()=>clearInterval(timer)
  },[])
  useEffect(()=>{
    if(!playing)return
    const timeout=setTimeout(()=>play(false),4400)
    return ()=>clearTimeout(timeout)
  },[playing])
  const activity=party?'cheering':rest?'sleeping':playing?'playing':running?'reading':['playing','watching','reading'][tick%3]
  return <button className={'room-pet '+activity} type="button" aria-label={name+' is '+activity+(rest?'':'. Play with '+name)} title={rest?name+' is resting':'Play with '+name} onClick={()=>play(true)} disabled={rest}>
    <Pet name={name} sleep={activity==='sleeping'} party={party}/>
    {activity==='playing'&&<svg className="yarn" viewBox="0 0 50 50" aria-hidden="true">
      <circle cx="25" cy="25" r="21" fill="#fe8ba8" stroke="#61294f" strokeWidth="3"/>
      <path d="M7 15Q28 18 35 42M13 9Q34 15 41 35M21 6Q40 14 45 26M7 34Q11 25 19 23M13 41Q16 32 25 29M21 45Q25 36 30 36" fill="none" stroke="#ffdae0" strokeWidth="3"/>
    </svg>}
    {activity==='reading'&&<svg className="pet-book" viewBox="0 0 90 42" aria-hidden="true">
      <path d="M4 6Q22 2 45 12Q65 2 86 6L80 34Q57 33 45 40Q33 34 10 34Z" fill="#7a488e" stroke="#39213b" strokeWidth="3"/>
      <path d="M9 2Q25 1 45 9Q59 1 81 2L76 28Q59 27 45 35Q31 27 14 28Z" fill="#fff1cb"/>
      <path stroke="#b98e82" fill="none" strokeWidth="2" d="M45 10V34M17 10l21 5M18 16l20 5M53 15l19-5M53 21l18-5"/>
    </svg>}
    {activity==='watching'&&<span className="firefly">✦</span>}
    {activity==='cheering'&&<span className="pet-hearts">♥ ✦ ♥</span>}
    {activity==='sleeping'&&<span className="pet-hearts">z Z</span>}
  </button>
}
