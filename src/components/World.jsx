import {useEffect,useState} from 'react'
import {Link} from 'react-router-dom'
import {hiddenRooms,totalTime} from '../data/studyRooms'

export function Art({index}){
  return <svg className="landscape" aria-hidden="true" viewBox={[(index%2)*627+3,Math.floor(index/2)*418+3,621,412].join(' ')} preserveAspectRatio="xMidYMid slice">
    <image href="/worlds.png" width="1254" height="1254"/>
  </svg>
}

export function usePeriod(){
  const read=()=>{
    const h=new Date().getHours()
    return h<5||h>=22?'night':h<12?'morning':h<17?'afternoon':'evening'
  }
  const [period,set]=useState(read)
  useEffect(()=>{
    const id=setInterval(()=>set(read()),15000)
    return ()=>clearInterval(id)
  },[])
  return period
}

const coats={Maple:'#ffbc7b',Mochi:'#fff0df',Plum:'#c6afff'}
export function Pet({sleep=false,party=false,name=localStorage.getItem('studybuddy-pet')}){
  if(!coats[name]) return null
  return <svg role="img" aria-label={name+(sleep?' sleeping':party?' celebrating':'')} className={'kitten '+(party?'party':'')} viewBox="0 0 120 96">
    <ellipse cx="58" cy="87" rx="49" ry="6" fill="#170b2744"/>
    <g stroke="#452940" strokeWidth="3" strokeLinejoin="round" fill={coats[name]}>
      <path className="cat-tail" d="M80 78 Q117 87 108 50 Q98 39 97 54 Q103 69 77 65Z"/>
      <rect x="30" y="47" width="57" height="40" rx="19"/>
      <g className="cat-head"><path d="M20 41 L22 10 Q24 5 43 20 Q58 15 71 20 Q90 5 92 11 L95 41 C100 82 13 82 20 41Z"/>
      <path fill="#ff95a5" stroke="none" d="M27 30L28 17 38 24ZM77 24L86 17 87 30Z"/>
      <path strokeLinecap="round" fill="none" d="M51 51Q55 55 58 50Q61 55 65 51M55 47H61"/>
      {sleep?<path fill="none" d="M34 42q5 6 10 0M70 42q5 6 10 0"/>:<g className="blink" fill="#392437"><circle cx="39" cy="41" r="3"/><circle cx="76" cy="41" r="3"/></g>}
      <path stroke="#f28a91" strokeWidth="5" d="M29 50h9M78 50h9"/>
      </g><ellipse cx="42" cy="82" rx="11" ry="6"/><ellipse className="cat-paw" cx="72" cy="82" rx="11" ry="6"/>
    </g>
    <text x="92" y="22" fill="#ffe2a2" fontSize="19">{sleep?'zZ':party?'✦':'♡'}</text>
  </svg>
}

export function Garden({compact=false,minutes=totalTime()}){
  const [pet,choose]=useState(()=>localStorage.getItem('studybuddy-pet'))
  const next=hiddenRooms.find(r=>r.unlock>minutes)
  const stage=minutes>=1200?'Secret garden':minutes>=300?'Lavender garden':minutes>=60?'First blooms':minutes>=25?'New sprouts':'A little seed'
  return <section className={'patch '+(compact?'small':'')}>
    <div className="meadow">
      <Art index={minutes>=1200?5:0}/>
      <div className="plants">{Array.from({length:Math.min(14,1+Math.floor(minutes/25))},(_,i)=>
        <span key={i} style={{fontSize:24+i%3*8}}>{minutes<25?'🫘':minutes<60?'🌱':minutes>=300&&i%2?'🪻':'🌼'}</span>)}</div>
      <Pet name={pet}/>
    </div>
    <div className="plot">
      <small>YOUR GARDEN · {minutes} MIN</small>
      <h2>{stage}</h2>
      <progress value={minutes} max={next?.unlock||minutes||1}/>
      <p>{next?next.unlock-minutes+' more min to unlock '+next.name:'Every room is open. Your garden is in full bloom.'}</p>
      {compact?<Link to="/sanctuary">{pet?'Visit '+pet:'Adopt a study buddy'} →</Link>:
        <><h3>{pet?pet+' is your study buddy':'Choose a study buddy'}</h3>
        <div className="adopt">{Object.keys(coats).map(n=><button key={n} aria-pressed={pet===n} onClick={()=>{choose(n);localStorage.setItem('studybuddy-pet',n)}}><Pet name={n}/>{n}</button>)}</div>
        <p>25 min · sprouts   /   1 hr · flowers   /   5 hrs · lavender   /   20 hrs · secret garden</p></>}
    </div>
  </section>
}
