import {
  ChevronLeft,
  ChevronRight,
  Clock3,
  Plus,
} from 'lucide-react';
import { useEffect,useState } from 'react';
function Calendar() {
  const [selectedDay, setSelectedDay] = useState(3);
const [showAddEvent, setShowAddEvent] = useState(false);
const [newEvent, setNewEvent] = useState({
  time: '',
  title: '',
  type: 'Study',
});
  const days = [
    { day: 31, month: 'Aug' },
    { day: 1, month: 'Sep' },
    { day: 2, month: 'Sep' },
    { day: 3, month: 'Sep' },
    { day: 4, month: 'Sep' },
    { day: 5, month: 'Sep' },
    { day: 6, month: 'Sep' },
  ];

  const defaultEvents = [
  {
    time: '10:00',
    title: 'Advanced DBMS',
    type: 'Study',
  },
  {
    time: '13:00',
    title: 'Operating Systems',
    type: 'Study',
  },
  {
    time: '16:00',
    title: 'Practice SQL queries',
    type: 'Task',
  },
];
const [events, setEvents] = useState(() => {
  const savedEvents = localStorage.getItem('studybuddy-events');
    return savedEvents ? JSON.parse(savedEvents) : defaultEvents;
});
useEffect(() => {
  localStorage.setItem('studybuddy-events', JSON.stringify(events));
}, [events]);
const addEvent = () => {
  if (!newEvent.title.trim() || !newEvent.time) return;

  setEvents((current) => [
    ...current,
    {
      ...newEvent,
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
            <h2>September 2026</h2>
            <span>Week 36</span>
          </div>

          <div className="calendar-arrows">
            <button>
              <ChevronLeft size={16} />
            </button>

            <button>
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        <div className="calendar-days">
          {days.map((item) => (
            <button
              key={`${item.month}-${item.day}`}
              className={
                selectedDay === item.day
                  ? 'calendar-day active'
                  : 'calendar-day'
              }
              onClick={() => setSelectedDay(item.day)}
            >
              <span>{item.month}</span>
              <strong>{item.day}</strong>
            </button>
          ))}
        </div>

      </section>

      <section className="schedule-section">

        <div className="schedule-heading">
          <div>
            <span className="page-eyebrow">TODAY</span>
            <h2>September {selectedDay}</h2>
          </div>

          <span className="schedule-count">
            {events.length} events
          </span>
        </div>

        <div className="schedule-list">

          {events.map((event) => (
            <div className="schedule-item" key={event.title}>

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
    </main>
  );
}

export default Calendar;