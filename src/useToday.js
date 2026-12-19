import {useEffect,useState} from 'react'
export function dateKey(date) {
  return [date.getFullYear(),date.getMonth()+1,date.getDate()].map(n=>String(n).padStart(2,'0')).join('-')
}
export function shift(date,n) {
  const copy = new Date(date)
  copy.setDate(copy.getDate()+n)
  return copy
}
export default function useToday(){
  const [today,setToday]=useState(()=>dateKey(new Date()))
  useEffect(()=>{
    function refresh(){setToday(dateKey(new Date()))}
    const timer=setInterval(refresh,1000)
    window.addEventListener('focus',refresh)
    return ()=>{clearInterval(timer);window.removeEventListener('focus',refresh)}
  },[])
  return today
}
