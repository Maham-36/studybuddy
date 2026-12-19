import useToday,{shift,dateKey} from '../useToday'
import {
  ChevronLeft,
  ChevronRight,
  Clock3,
  Plus,
} from 'lucide-react';
import { useEffect,useState } from 'react';
function Calendar() {
  const today = useToday()
  const [chosen, choose] = useState(null)
  const selectedDay = chosen || today
  const selected = new Date(selectedDay+'T12:00')
  const monday = shift(selected,-((selected.getDay()+6)%7))
  const days = Array.from({length:7},(_,i)=>shift(monday,i))
  const select = key => choose(key===today ? null : key)
const [showAddEvent, setShowAddEvent] = useState(false);
const [newEvent, setNewEvent] = useState({
  time: '',
  title: '',
  type: 'Study',
});
const [events, setEvents] = useState(() => {
  const savedEvents = localStorage.getItem('studybuddy-events');
    return savedEvents ? JSON.parse(savedEvents) : [];
});
useEffect(() => {
  localStorage.setItem('studybuddy-events', JSON.stringify(events));
}, [events]);
const daily = events.filter(e=>e.date===selectedDay).sort((a,b)=>a.time.localeCompare(b.time))
const addEvent = () => {
  if (!newEvent.title.trim() || !newEvent.time) return;

  setEvents((current) => [
    ...current,
    {
      ...newEvent,
      date: selectedDay,
      title: newEvent.title.trim(),
    },
  ]);

  setNewEvent({
    time: '',
    title: '',
    type: 'Study',
  });

  setShowAddEvent(false);
};
  return (
    <main className="page calendar-page">
      <div className="page-header">
        <div>
          <span className="page-eyebrow">YOUR SCHEDULE</span>
          <h1>Calendar</h1>
          <p>Plan your study sessions and keep your week intentional.</p>
        </div>

        <button className="calendar-add" onClick={() => setShowAddEvent((current) => !current)}>
          <Plus size={15} />
          Add event
        </button>
      </div>
    {showAddEvent && (
  <div className="calendar-event-form">
    <input
      type="time"
      value={newEvent.time}
      onChange={(event) =>
        setNewEvent({
          ...newEvent,
          time: event.target.value,
        })
      }
    />

    <input
      type="text"
      placeholder="Event title"
      value={newEvent.title}
      onChange={(event) =>
        setNewEvent({
          ...newEvent,
          title: event.target.value,
        })
      }
    />

    <select
      value={newEvent.type}
      onChange={(event) =>
        setNewEvent({
          ...newEvent,
          type: event.target.value,
        })
      }
    >
      <option value="Study">Study</option>
      <option value="Task">Task</option>
      <option value="Personal">Personal</option>
    </select>

    <button onClick={addEvent}>Add</button>
  </div>
)}
      <section className="calendar-card">

        <div className="calendar-top">
          <div>
            <h2>{selected.toLocaleDateString(undefined,{month:'long',year:'numeric'})}</h2>
            <input aria-label="Choose date" type="date" value={selectedDay} onChange={e=>select(e.target.value || today)} />
          </div>

          <div className="calendar-arrows">
            <button aria-label="Previous week" onClick={()=>select(dateKey(shift(selected,-7)))}>
              <ChevronLeft size={16} />
            </button>

            <button style={{width:54}} onClick={()=>choose(null)}>Today</button><button aria-label="Next week" onClick={()=>select(dateKey(shift(selected,7)))}>
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        <div className="calendar-days">
          {days.map((item) => (
            <button
              key={dateKey(item)}
              className={
                selectedDay === dateKey(item)
                  ? 'calendar-day active'
                  : 'calendar-day'
              }
              onClick={() => select(dateKey(item))}
            >
              <span>{item.toLocaleDateString(undefined,{weekday:'short'})}</span>
              <strong>{item.getDate()}</strong>
            </button>
          ))}
        </div>

      </section>

      <section className="schedule-section">

        <div className="schedule-heading">
          <div>
            <span className="page-eyebrow">{selectedDay===today?'TODAY':'SCHEDULE'}</span>
            <h2>{selected.toLocaleDateString(undefined,{month:'long',day:'numeric'})}</h2>
          </div>

          <span className="schedule-count">
            {daily.length} events
          </span>
        </div>

        <div className="schedule-list">

          {!daily.length && <p>No events planned for this day.</p>}
          {daily.map((event,i) => (
            <div className="schedule-item" key={i}>

              <div className="schedule-time">
                <Clock3 size={13} />
                {event.time}
              </div>

              <div className="schedule-line" />

              <div className="schedule-content">
                <h3>{event.title}</h3>
                <span>{event.type}</span>
              </div>

            </div>
          ))}

        </div>

      </section>
    {events.some(e=>!e.date) && <details><summary>Previous undated events</summary>{events.filter(e=>!e.date).map((e,i)=><p key={i}>{e.time} · {e.title} <button onClick={()=>setEvents(events.map(x=>x===e?{...x,date:selectedDay}:x))}>Move to {selectedDay}</button></p>)}</details>}
    </main>
  );
}

export default Calendar;