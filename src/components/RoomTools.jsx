import Mixer from './Mixer'
import {useState} from 'react'
import {AudioLines, Sparkles, X} from 'lucide-react'
import AIStudyBuddy from '../pages/AIStudyBuddy'

export default function RoomTools({room,subject}){
  const [panel,show]=useState('')
  return <div className="room-tools">
    <div hidden={panel!=='chat'}><AIStudyBuddy room={room} subject={subject}/></div>
    <div hidden={panel!=='audio'}><Mixer/></div>
    <div className="tool-row">
      <button onClick={()=>show(panel==='audio'?'':'audio')}><AudioLines size={16}/>Sounds</button>
      <button onClick={()=>show(panel==='chat'?'':'chat')}><Sparkles size={16}/>AI Buddy</button>
      {panel && <button aria-label="Close" onClick={()=>show('')}><X size={16}/></button>}
    </div>
  </div>
}
