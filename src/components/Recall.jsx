import {useEffect,useState} from 'react'
import {Link} from 'react-router-dom'

export function useClock(){
  const [now,update]=useState(()=>Date.now())
  useEffect(()=>{
    const refresh=()=>update(Date.now())
    const id=setInterval(refresh,15000)
    window.addEventListener('focus',refresh)
    return ()=>{clearInterval(id);window.removeEventListener('focus',refresh)}
  },[])
  return now
}
export function Recall(){
  const now=useClock()
  const due=JSON.parse(localStorage.getItem('studybuddy-review')||'[]').filter(item=>item.due<=now)
  return due.length?<Link className="review-link" to="/ai-buddy?review=1">Ready for recall · {due.length} {due.length===1?'question':'questions'} to revisit →</Link>:null
}
