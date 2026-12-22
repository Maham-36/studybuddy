import RoomPet from '../components/RoomPet'
import {Art} from '../components/World'
import {totalTime} from '../data/studyRooms'
import {useRef} from 'react'
import RoomTools from '../components/RoomTools'
import {
  ArrowLeft,
  Check,
  ChevronDown,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  Settings2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import {useNavigate} from 'react-router-dom';
import {studyRooms} from '../data/studyRooms.js';


export default function StudySpace() {
    const [subjects, setSubjects] = useState(() => {
  const saved = localStorage.getItem('studybuddy-subjects');

  return saved ? JSON.parse(saved) : [];
});

const [selectedSubjectId, setSelectedSubjectId] = useState(() => {
  return localStorage.getItem('studybuddy-selected-subject') || '';
});
useEffect(() => {
  if (selectedSubjectId) {
    localStorage.setItem(
      'studybuddy-selected-subject',
      selectedSubjectId
    );
  }
}, [selectedSubjectId]);
  const [isRunning, setIsRunning] = useState(false);
  const [seconds, setSeconds] = useState(()=>Number(localStorage.getItem('studybuddy-focus-minutes')||25)*60);
  const [earned,setEarned]=useState(()=>totalTime())
  const [rest,setRest]=useState(false)
  const [party,cheer]=useState(false)
  const [reward,setReward]=useState('')
  const deadline=useRef(0)
  useEffect(()=>{
    if(!party)return
    const id=setTimeout(()=>cheer(false),2600)
    return ()=>clearTimeout(id)
  },[party])
  useEffect(()=>{
    if(!isRunning)return
    const tick=()=>setSeconds(Math.max(0,Math.ceil((deadline.current-Date.now())/1000)))
    const id=setInterval(tick,250)
    return ()=>clearInterval(id)
  },[isRunning])

  const [focusMinutes, setFocusMinutes] = useState(() => {
  const saved = localStorage.getItem('studybuddy-focus-minutes');

  return saved ? Number(saved) : 25;
});
useEffect(() => {
  localStorage.setItem(
    'studybuddy-focus-minutes',
    String(focusMinutes)
  );
}, [focusMinutes]);
 const [showTasks, setShowTasks] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const navigate = useNavigate();

const [showRooms, setShowRooms] = useState(false);
const [selectedRoom, setSelectedRoom] = useState(() => {
  const id=localStorage.getItem('studybuddy-selected-room')
  return studyRooms.some(r=>r.id===id && (r.unlock||0)<=earned)?id:null
});
useEffect(() => {
  if (selectedRoom) {
    localStorage.setItem(
      'studybuddy-selected-room',
      selectedRoom
    );
  }
}, [selectedRoom]);

// Two-step "choose your room" flow: pick a subject first (if any exist),
// then pick a room for that subject. `pendingRoomId` is the room the
// person has highlighted but not yet confirmed with "Enter room".
const [pickingSubjectFirst, setPickingSubjectFirst] = useState(() => {
  const saved = localStorage.getItem('studybuddy-subjects');
  const savedSubjects = saved ? JSON.parse(saved) : [];
  const alreadyChosen = localStorage.getItem('studybuddy-selected-subject');

  return savedSubjects.length > 0 && !alreadyChosen;
});
const [pendingRoomId, setPendingRoomId] = useState(null);
const [isVideoMuted, setIsVideoMuted] = useState(true);
const [videoLoadError, setVideoLoadError] = useState({});

const [expandedWidget, setExpandedWidget] = useState(null);
const [showPomodoroSettings, setShowPomodoroSettings] = useState(false);
const [tasks, setTasks] = useState(() => {
  const saved = localStorage.getItem('studybuddy-tasks');

  return saved ? JSON.parse(saved) : [];
});
useEffect(() => {
  localStorage.setItem('studybuddy-tasks', JSON.stringify(tasks));
}, [tasks]);
const[newTask, setNewTask] = useState('');
  /* TIMER */

  useEffect(() => {
  if (!isRunning || seconds !== 0) return;
  if(rest){
    setIsRunning(false)
    setRest(false)
    setSeconds(focusMinutes*60)
    setReward('')
    return
  }

  const savedSubjects = localStorage.getItem('studybuddy-subjects');



  const savedSubjectsArray = JSON.parse(savedSubjects||'[]');

  const updatedSubjects = savedSubjectsArray.map((subject) =>
    String(subject.id) === String(selectedSubjectId)
      ? {
          ...subject,
          studyMinutes: (subject.studyMinutes || 0) + focusMinutes,
        }
      : subject
  );

  localStorage.setItem(
    'studybuddy-subjects',
    JSON.stringify(updatedSubjects)
  );

  setSubjects(updatedSubjects);

  const savedSessions =
    localStorage.getItem('studybuddy-sessions');

  const sessions = savedSessions
    ? JSON.parse(savedSessions)
    : [];

  const newSession = {
    id: Date.now(),
    subjectId: selectedSubjectId,
    durationMinutes: focusMinutes,
    completedAt: new Date().toISOString(),
  };

  localStorage.setItem(
    'studybuddy-sessions',
    JSON.stringify([...sessions, newSession])
  );

  setIsRunning(false);
  setSeconds(300)
  setRest(true)
  cheer(true)
  const updated=totalTime()
  setEarned(updated)
  const unlocked=studyRooms.filter(r=>r.unlock>updated-focusMinutes&&r.unlock<=updated)
  setReward(unlocked.length?'Unlocked '+unlocked.map(r=>r.name).join(', '):'+'+focusMinutes+' garden minutes')
}, [seconds, isRunning, selectedSubjectId, focusMinutes,rest]);
  const minutes = Math.floor(seconds / 60)
    .toString()
    .padStart(2, '0');

  const remainingSeconds = (seconds % 60)
    .toString()
    .padStart(2, '0');

  const selectedSubject = subjects.find(
    (subject) => String(subject.id) === String(selectedSubjectId)
  );

  const activeRoom = studyRooms.find((room) => room.id === selectedRoom);

  const leaveRoom = () => {
    setSelectedRoom(null);
    setIsRunning(false);setRest(false);setSeconds(focusMinutes*60);setReward('');
    setPendingRoomId(null);
    localStorage.removeItem('studybuddy-selected-room');
  };

  /* FULLSCREEN */

  const enterFullscreen = () => {
    const element = document.documentElement;

    if (!document.fullscreenElement) {
      element.requestFullscreen?.();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.();
      setIsFullscreen(false);
    }
  };


    if (!selectedRoom && pickingSubjectFirst) {
    return (
      <main className="room-selection-page">

        <div className="room-selection-header">
          <div>
            <span className="eyebrow">YOUR STUDY WORLD</span>

            <h1>Pick a subject</h1>

            <p>
              What are we setting up a room for?
            </p>
          </div>

          <button
            className="room-selection-back"
            onClick={() => navigate('/')}
          >
            <ArrowLeft size={16} />
            Back home
          </button>
        </div>

        <section className="subject-pick-grid">

          {subjects.map((subject) => (
            <button
              key={subject.id}
              className={`subject-pick-card ${subject.color || ''}`}
              onClick={() => {
                setSelectedSubjectId(String(subject.id));
                setPickingSubjectFirst(false);
              }}
            >
              <span className="subject-pick-code">{subject.code}</span>
              <strong>{subject.name}</strong>
              <span className="subject-pick-progress">
                {subject.progress}% mastered
              </span>
            </button>
          ))}

        </section>

        <button
          className="subject-pick-skip"
          onClick={() => setPickingSubjectFirst(false)}
        >
          I'll decide once I'm in the room →
        </button>

      </main>
    );
  }

    if (!selectedRoom) {
    return (
      <main className="room-selection-page">

        <div className="room-selection-header">
          <div>
            <span className="eyebrow">YOUR STUDY WORLD</span>

            <h1>Choose your room</h1>

            <p>
              {selectedSubject
                ? `Setting up for ${selectedSubject.name}. Where should we sit?`
                : 'Pick an atmosphere that helps you settle in and focus.'}
            </p>
          </div>

          <button
            className="room-selection-back"
            onClick={() => navigate('/')}
          >
            <ArrowLeft size={16} />
            Back home
          </button>
        </div>

        <div className="room-count-row">
          <span>{studyRooms.length} ROOMS</span>
        </div>

        <section className="room-grid">

          {studyRooms.map((room, index) => (
            <motion.button
              key={room.id}
              disabled={room.unlock>earned}
              className={`room-card ${
                pendingRoomId === room.id ? 'selected' : ''
              }`}
              whileHover={{ y: -5 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setPendingRoomId(room.id)}
            >

              {room.unlock ? <Art index={room.art}/> : <div
                className="room-card-image"
                style={{
                  backgroundImage: `url(${room.image})`,
                }}
              />}

              <div className="room-card-overlay" />

              <span className="room-card-number">
                {String(index + 1).padStart(2, '0')}
              </span>

              <div className="room-card-content">

                <span className="room-card-status">
                  <span className="room-card-icon">{room.icon}</span>
                  {room.name}
                  {pendingRoomId === room.id && (
                    <span className="room-card-selected-badge">
                      SELECTED
                    </span>
                  )}
                </span>

                <p className="room-card-tags">{room.unlock>earned?'Locked · '+(room.unlock-earned)+' more minutes':room.tags}</p>

              </div>

            </motion.button>
          ))}

        </section>

        {pendingRoomId && (
          <button
            className="room-enter-confirm"
            onClick={() => setSelectedRoom(pendingRoomId)}
          >
            Enter{' '}
            {studyRooms.find((room) => room.id === pendingRoomId)?.name}
          </button>
        )}

      </main>
    );
  }
  return (
    <main className="study-space">

      <div className="study-world">

        {/* =================================
            MAIN VIDEO
        ================================= */}

       <div className="study-video-placeholder">

  {activeRoom?.video && !videoLoadError[activeRoom.id] ? (
    // Drop a matching file into public/videos and this plays
    // automatically — full screen, muted state controlled by the
    // Mute button above. If the file is missing/misnamed, onError
    // below quietly falls back to the room's still photo instead.
    <video
      key={activeRoom.id}
      className="study-room-video"
      src={activeRoom.video}
      poster={activeRoom.image}
      autoPlay
      loop
      muted={isVideoMuted}
      playsInline
      onError={() =>
        setVideoLoadError((previous) => ({
          ...previous,
          [activeRoom.id]: true,
        }))
      }
    />
  ) : (
    <>
      <div
        className="study-room-image"
        style={{
          backgroundImage: `url(${activeRoom?.image})`,
        }}
      />

      {activeRoom?.unlock && <Art index={activeRoom.art}/>}
    </>
  )}

</div>
        <div className="study-world-overlay" />


        {/* =================================
            TOP BAR
        ================================= */}

        <div className="study-topbar">

          <button className="study-back" onClick={leaveRoom}>
            <ArrowLeft size={17} />
            <span>Leave space</span>
          </button>

          <div className="room-selector-wrapper">

  <button
    className="world-name"
    onClick={() => setShowRooms(!showRooms)}
  >
    <span className="world-status" />
    {activeRoom?.name}
    <ChevronDown size={13} />
  </button>

  {showRooms && (
    <div className="room-menu">
{studyRooms.filter(r=>!r.unlock||r.unlock<=earned).map((room) => (
  <button
    key={room.id}
    onClick={() => {
      setSelectedRoom(room.id);
      setShowRooms(false);
    }}
  >
    <span className="room-dot" />
    {room.name}
  </button>
))}
      
    </div>
  )}

</div>

          <button
            className="icon-button"
            disabled={!activeRoom?.video} onClick={() => setIsVideoMuted(!isVideoMuted)}
            title={isVideoMuted ? 'Unmute' : 'Mute'}
          >
            {isVideoMuted ? (
              <VolumeX size={17} />
            ) : (
              <Volume2 size={17} />
            )}
          </button>

          <button
            className="icon-button"
            onClick={enterFullscreen}
            title="Fullscreen"
          >
            <Maximize2 size={17} />
          </button>

        </div>


        {/* =================================
            POMODORO
        ================================= */}

        <motion.div
          className={`floating-widget pomodoro-widget ${
            expandedWidget === 'pomodoro' ? 'widget-expanded' : ''
            }`}
            onClick={() =>
            setExpandedWidget(
                expandedWidget === 'pomodoro' ? null : 'pomodoro'
            )
            }
          drag
          dragMomentum={false}
        >

          <div className="widget-header">

            <div>
              <span className="widget-eyebrow">
                FOCUS SESSION
              </span>

              <h3>{rest?'Break':'Pomodoro'}</h3>
            </div>

            <button
  className="widget-close"
  onClick={(event) => {
    event.stopPropagation();
    setShowPomodoroSettings(!showPomodoroSettings);
  }}
>
  <Settings2 size={15} />
</button>
          </div>
        <select
  value={selectedSubjectId}
  onChange={(event) => {
    event.stopPropagation();
    setSelectedSubjectId(event.target.value);
  }}
  onClick={(event) => event.stopPropagation()}
  className="study-subject-select"
>
  <option value="">Choose subject</option>

  {subjects.map((subject) => (
    <option key={subject.id} value={subject.id}>
      {subject.name}
    </option>
  ))}
</select>
          <div className="timer">
            {minutes}:{remainingSeconds}
          </div>

          <div className="timer-mode">
            {rest?'Five-minute rest':'Deep focus · '+focusMinutes+' min'}
          </div>
          {showPomodoroSettings && (
  <div className="pomodoro-settings">
    <span>Session length</span>

    <div className="pomodoro-options">
  {[15, 25, 45, 60].map((minutes) => (
    <button
      key={minutes}
      className={focusMinutes === minutes ? 'active' : ''}
      onClick={(event) => {
        event.stopPropagation();
        setRest(false);setReward('');setFocusMinutes(minutes);
        setSeconds(minutes * 60);
        setIsRunning(false);
      }}
    >
      {minutes}
    </button>
  ))}
</div>
  </div>
)}

          <div className="timer-controls">

            <button
              className="timer-main-button"
              onClick={e=>{e.stopPropagation();if(!isRunning)deadline.current=Date.now()+seconds*1000;setIsRunning(!isRunning)}}
            >
              {isRunning ? (
                <>
                  <Pause size={14} />
                  Pause
                </>
              ) : (
                <>
                  <Play size={14} fill="currentColor" />
                  {rest?'Rest':'Start'}
                </>
              )}
            </button>

            <button
              className="timer-reset"
              aria-label={rest?'Skip break':'Reset timer'}
              onClick={e => {
                e.stopPropagation();setRest(false);setReward('')
                setSeconds(focusMinutes * 60);
                setIsRunning(false);
              }}
            >
              <RotateCcw size={15} />
            </button>

          </div>

        </motion.div>


        {/* =================================
            TASKS
        ================================= */}

        {!showTasks && <button className="restore-list" onClick={()=>setShowTasks(true)}>Show tasks</button>}
        {showTasks && (
          <motion.div
            className={`floating-widget tasks-widget ${
                expandedWidget === 'tasks' ? 'widget-expanded' : ''
            }`}
            drag
            dragMomentum={false}
            onClick={() =>
                setExpandedWidget(
                expandedWidget === 'tasks' ? null : 'tasks'
                )
            }
            >

            <div className="widget-header">

              <div>
                <span className="widget-eyebrow">
                  FOR TODAY
                </span>

                <h3>Study list</h3>
              </div>

              <button
                className="widget-close"
                onClick={() => setShowTasks(false)}
              >
                <X size={15} />
              </button>

            </div>


           {tasks.length === 0 ? (
  <div className="tasks-empty">
    <span>No tasks yet.</span>
    <small>Add something you want to focus on.</small>
  </div>
) : (
  tasks.map((task) => (
    <div className="task-item" key={task.id}>
      <button
        className={`task-check ${task.completed ? 'completed' : ''}`}
        onClick={() => {
          if(!task.completed)cheer(true)
          setTasks((currentTasks) =>
            currentTasks.map((item) =>
              item.id === task.id
                ? { ...item, completed: !item.completed }
                : item
            )
          );
        }}
      >
        {task.completed && <Check size={11} />}
      </button>

      <span className={task.completed ? 'completed-task' : ''}>
        {task.title||task.text}
      </span>
    </div>
  ))
)}


           <div className="add-task-row">
  <input
    type="text"
    placeholder="New task..."
    value={newTask}
    onChange={(event) => setNewTask(event.target.value)}
    onClick={(event) => event.stopPropagation()}
    onKeyDown={(event) => {
      if (event.key === 'Enter' && newTask.trim()) {
        setTasks((currentTasks) => [
          ...currentTasks,
          {
            id: Date.now(),
            title: newTask.trim(),subject:'General',priority:'Medium',
            completed: false,
          },
        ]);

        setNewTask('');
      }
    }}
  />

  <button
    className="add-task-button"
    onClick={(event) => {
      event.stopPropagation();

      if (!newTask.trim()) return;

      setTasks((currentTasks) => [
        ...currentTasks,
        {
          id: Date.now(),
          title: newTask.trim(),subject:'General',priority:'Medium',
          completed: false,
        },
      ]);

      setNewTask('');
    }}
  >
    +
  </button>
</div> 

          </motion.div>
        )}


        {/* =================================
            BOTTOM BAR
        ================================= */}

        <div className="desk-pet"><RoomPet party={party} rest={rest} running={isRunning}/>{rest&&<button onClick={()=>{setRest(false);setReward('');setIsRunning(false);setSeconds(focusMinutes*60)}}>{reward} · Skip break</button>}</div>
        <RoomTools room={activeRoom?.name} subject={selectedSubject?.name}/>
      </div>
    </main>
  );
}
