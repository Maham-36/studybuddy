import {Recall} from '../components/Recall'
import {Garden,usePeriod} from '../components/World'
import {studyRooms,totalTime} from '../data/studyRooms'
import useToday,{shift} from '../useToday'
import {
  ArrowRight,
  BookOpen,
  Brain,
  Coffee,
  Leaf,
  Play,
  Sparkles,
  Timer,
} from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import {useState, useEffect} from 'react';
import studyDesk from '../assets/study-desk.jpg';


const worlds = [
  {
    name: 'Late Night Café',
    description: 'warm lights · quiet conversations · lo-fi',
    icon: Coffee,
    image:
      'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Rainy Window',
    description: 'soft rain · distant thunder · calm',
    icon: Sparkles,
    image:
      'https://images.unsplash.com/photo-1517999144091-3d9dca6d1e43?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Quiet Library',
    description: 'pages turning · wooden desks · silence',
    icon: BookOpen,
    image:
      'https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=900&q=80',
  },
];

// One matching photo per "what sounds right" option, so each card feels
// like its own little scene rather than a flat block of color.
const STARTING_IMAGES = {
  knowWhatINeed:
    'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=900&q=80',
  teachMe:
    'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=900&q=80',
  dontWantTo:
    'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=80',
};

const SANCTUARY_TEASER_IMAGE =
  'https://images.unsplash.com/photo-1466781783364-36c955e42a7f?auto=format&fit=crop&w=1200&q=80';

function Home() {
  const period=usePeriod()
  const name=localStorage.getItem('studybuddy-user-name')?.trim()
  const last=studyRooms.find(r=>r.id===localStorage.getItem('studybuddy-selected-room'))
  function surprise(){
    const choices=studyRooms.filter(r=>r.id!==last?.id && (!r.unlock||r.unlock<=totalTime()))
    localStorage.setItem('studybuddy-selected-room',choices[Math.floor(Math.random()*choices.length)].id)
  }
  const today = new Date(useToday()+'T00:00')
  const monday = shift(today,-((today.getDay()+6)%7))
      const [twoMinuteMode, setTwoMinuteMode] = useState(false);
  const [timeLeft, setTimeLeft] = useState(120);
  const [starterFinished, setStarterFinished] = useState(false);
  const [started,start]=useState(false)
  const[quickFocus, setQuickFocus] = useState(false);
  const[quickFocusFinished, setQuickFocusFinished] = useState(false);
  const [subjects, setSubjects] = useState([]);
const [selectedSubjectId, setSelectedSubjectId] = useState('');
const [tasks, setTasks] = useState([]);
const [sessions, setSessions] = useState([]);
const week = sessions.filter(s=>new Date(s.completedAt)>=monday && new Date(s.completedAt)<shift(today,1))
const minutes = week.reduce((sum,s)=>sum+Number(s.durationMinutes||0),0)
const days = new Set(week.map(s=>new Date(s.completedAt).toDateString())).size
useEffect(() => {
  const saved = localStorage.getItem('studybuddy-subjects');

  if (saved) {
    setSubjects(JSON.parse(saved));
  }
}, []);  
useEffect(() => {
  const savedTasks = localStorage.getItem('studybuddy-tasks');
  const savedSessions = localStorage.getItem('studybuddy-sessions');

  if (savedTasks) {
    try {
      setTasks(JSON.parse(savedTasks));
    } catch {
      setTasks([]);
    }
  }

  if (savedSessions) {
    try {
      setSessions(JSON.parse(savedSessions));
    } catch {
      setSessions([]);
    }
  }
}, []);
  useEffect(() => {
  if (
    (!twoMinuteMode && !quickFocus) ||
    starterFinished ||
    quickFocusFinished ||
    (quickFocus && !started)
  ) {
    return;
  }

  if (timeLeft <= 0) {
    if (twoMinuteMode) {
      const log=JSON.parse(localStorage.getItem('studybuddy-sessions')||'[]')
      log.push({id:Date.now(),durationMinutes:2,completedAt:new Date().toISOString()})
      localStorage.setItem('studybuddy-sessions',JSON.stringify(log));setSessions(log)
      setStarterFinished(true);
    }

    if (quickFocus) {
      completeQuickFocus();
      setQuickFocusFinished(true);
    }

    return;
  }

  const timer = setInterval(() => {
    setTimeLeft((time) => time - 1);
  }, 1000);

  return () => clearInterval(timer);
}, [
  twoMinuteMode,
  quickFocus,started,
  timeLeft,
  starterFinished,
  quickFocusFinished,
  selectedSubjectId,
]);
  const startTwoMinuteMode = () => {
    setTimeLeft(120);
    setStarterFinished(false);
    setTwoMinuteMode(true);
  };

  const closeTwoMinuteMode = () => {
    setTwoMinuteMode(false);
    setTimeLeft(120);
    setStarterFinished(false);
  };
 const startQuickFocus = () => {
  setTimeLeft(600);
  setQuickFocusFinished(false);
  start(false);setQuickFocus(true);
};
const closeQuickFocus = () => {
  setQuickFocus(false);
  setTimeLeft(600);
  setQuickFocusFinished(false);
  setSelectedSubjectId('');
};
const completeQuickFocus = () => {
  const saved = localStorage.getItem('studybuddy-subjects');
  const savedSessions =
  localStorage.getItem('studybuddy-sessions');

const sessions = savedSessions
  ? JSON.parse(savedSessions)
  : [];

const newSession = {
  id: Date.now(),
  subjectId: selectedSubjectId,
  durationMinutes: 10,
  completedAt: new Date().toISOString(),
};

localStorage.setItem(
  'studybuddy-sessions',
  JSON.stringify([...sessions, newSession])
);
setSessions([...sessions,newSession]);

  if (!saved || !selectedSubjectId) {
    return;
  }

  const savedSubjects = JSON.parse(saved);

  const updatedSubjects = savedSubjects.map((subject) =>
    String(subject.id) === String(selectedSubjectId)
      ? {
          ...subject,
          studyMinutes: (subject.studyMinutes || 0) + 10,
        }
      : subject
  );

  localStorage.setItem(
    'studybuddy-subjects',
    JSON.stringify(updatedSubjects)
  );

  setSubjects(updatedSubjects);
};
  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };
  return (
    <div className="home-page">

      {/* HERO */}

      <section className="home-hero">

        <img
          src={studyDesk}
          alt="A cozy study desk"
          className="home-hero-image"
        />

        <div className="home-hero-overlay" />

        <div className="home-hero-content">

          <motion.div
            className="hero-kicker"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Sparkles size={13} />
            STUDYBUDDY  /  YOUR VIRTUAL STUDY SPACE
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            {name?(period==='night'?'Still up':'Good '+period)+', '+name.slice(0,14)+(period==='night'?'?':'.'):'Find your focus.'}
            <br />
            <span>Learn with AI.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            {last?last.name+' is waiting. '+tasks.filter(t=>!t.completed).length+' tasks left.':'Choose a cozy room, mix sounds and start a focus timer.'}
            <br />
            Ask Buddy to explain a tricky topic or quiz you as you go.
          </motion.p>

          <motion.div
            className="hero-actions"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Link to="/study-space" className="hero-primary">
              <Play size={14} fill="currentColor" />
              {last?'Continue studying':'Choose a room'}
            </Link>

            <Link to="/ai-buddy" className="hero-secondary"><Brain size={16}/> Ask AI Buddy</Link>
            <Link className="hero-secondary" onClick={surprise} to="/study-space"><Sparkles size={15}/>Surprise me</Link>
            <button className="hero-secondary" onClick={startQuickFocus}>
              <Timer size={14} />
              Quick focus
            </button>
          </motion.div>

        </div>

        <div className="hero-note">
          <span>{today.toLocaleDateString(undefined,{weekday:'long',month:'short',day:'numeric'})}</span>
          <span>·</span>
          <span>{minutes} min this week</span>
        </div>

      </section>


      <Recall/>
      <Garden minutes={totalTime(sessions)} compact/>

      <section className="home-section starting-section">

        <div className="section-heading">
          <span>RIGHT NOW</span>
          <h2>What sounds right?</h2>
        </div>

        <div className="starting-options">

          <Link
            to="/study-space"
            className="starting-option option-primary"
          >
            <div
              className="starting-option-bg"
              style={{
                backgroundImage: `url(${STARTING_IMAGES.knowWhatINeed})`,
              }}
            />
            <div className="starting-option-scrim" />

            <div className="starting-option-content">
              <div className="option-icon">
                <BookOpen size={19} />
              </div>

              <div>
                <h3>I know what I need to do</h3>
                <p>Give me a quiet place and let me get started.</p>
              </div>

              <ArrowRight size={17} />
            </div>
          </Link>


          <Link to="/ai-buddy" className="starting-option">
            <div
              className="starting-option-bg"
              style={{
                backgroundImage: `url(${STARTING_IMAGES.teachMe})`,
              }}
            />
            <div className="starting-option-scrim" />

            <div className="starting-option-content">
              <div className="option-icon">
                <Brain size={19} />
              </div>

              <div>
                <h3>Teach me something</h3>
                <p>Tell me what you're studying. We'll figure it out.</p>
              </div>

              <ArrowRight size={17} />
            </div>
          </Link>


          <motion.button
  className="starting-option"
  whileHover={{ x: 5 }}
  onClick={startTwoMinuteMode}
>
  <div
    className="starting-option-bg"
    style={{
      backgroundImage: `url(${STARTING_IMAGES.dontWantTo})`,
    }}
  />
  <div className="starting-option-scrim" />

  <div className="starting-option-content">
    <div className="option-icon">
      <Coffee size={19} />
    </div>

    <div>
      <h3>I don't want to study</h3>
      <p>That's okay. We'll start ridiculously small.</p>
    </div>

    <ArrowRight size={17} />
  </div>
</motion.button>

        </div>

      </section>


      {/* TODAY */}

      <section className="home-section today-section">

        <div className="today-intro">

          <div>
            <span>JUST A LITTLE LOOK</span>
            <h2>Your week, so far.</h2>
          </div>

          <div className="today-streak">
            <strong>{days}</strong>
            <span>days<br />showing up</span>
          </div>

        </div>


        <div className="today-line">

          <div className="today-stat">
            <Timer size={17} />
            <div>
              <strong>{minutes} min</strong>
              <span>focused this week</span>
            </div>
          </div>

          <div className="today-stat">
            <Sparkles size={17} />
            <div>
              <strong>{tasks.filter(t=>!t.completed).length}</strong>
              <span>things waiting</span>
            </div>
          </div>

          <div className="today-stat">
            <Leaf size={17} />
            <div>
              <strong>{week.length}</strong>
              <span>focus sessions</span>
            </div>
          </div>

        </div>

      </section>


      {/* SUBJECTS */}

      <section className="home-section subjects-section">

        <div className="section-heading-row">

          <div className="section-heading">
            <span>KEEP GROWING</span>
            <h2>Your subjects.</h2>
          </div>

          <span className="quiet-link">
            Your little progress garden
          </span>

        </div>


        <div className="subject-list">

          {subjects.map((subject, index) => (

            <motion.div
              className="subject-row"
              key={subject.id}
              whileHover={{ x: 5 }}
            >

              <div className="subject-symbol">
  <BookOpen size={17} />
</div>

<div className="subject-name">
  <strong>{subject.name}</strong>
  <span>{subject.code || 'Subject'}</span>
</div>

              <div className="subject-progress">

                <div className="progress-track">
                  <motion.div
                    className="progress-fill"
                    initial={{ width: 0 }}
                    animate={{ width: `${subject.progress}%` }}
                    transition={{
                      delay: index * 0.08,
                      duration: 0.8,
                    }}
                  />
                </div>

              </div>

              <strong className="subject-percent">
                {subject.progress}%
              </strong>

            </motion.div>

          ))}

        </div>

      </section>


      {/* STUDY WORLDS */}

      <section className="home-section worlds-section">

        <div className="section-heading-row">

          <div className="section-heading">
            <span>CHANGE THE ATMOSPHERE</span>
            <h2>Where will you study?</h2>
          </div>

          <Link to="/study-space" onClick={()=>localStorage.removeItem('studybuddy-selected-room')} className="quiet-link">
            Explore worlds <ArrowRight size={13} />
          </Link>

        </div>


        <div className="worlds-strip">

          {worlds.map((world, index) => {

            const Icon = world.icon;

            return (
              <motion.div
                className={`world-card world-${index}`}
                key={world.name}
                whileHover={{ scale: 1.015 }}
              >

                <div
                  className="world-card-bg"
                  style={{ backgroundImage: `url(${world.image})` }}
                />
                <div className="world-card-scrim" />

                <div className="world-card-glow" />

                <div className="world-card-content">

                  <div className="world-icon">
                    <Icon size={18} />
                  </div>

                  <div>
                    <h3>{world.name}</h3>
                    <p>{world.description}</p>
                  </div>

                  <Link to="/study-space" onClick={()=>localStorage.setItem('studybuddy-selected-room',studyRooms[index].id)} className="world-enter">
                    <ArrowRight size={16} />
                  </Link>

                </div>

              </motion.div>
            );
          })}

        </div>

      </section>


      {/* SANCTUARY */}

      <section className="sanctuary-teaser">

        <div
          className="sanctuary-teaser-bg"
          style={{ backgroundImage: `url(${SANCTUARY_TEASER_IMAGE})` }}
        />
        <div className="sanctuary-teaser-scrim" />

        <div className="sanctuary-copy">
          <span>SOMETHING IS GROWING</span>
          <h2>Your little sanctuary.</h2>
          <p>
            Every focused session leaves something behind.
          </p>
        </div>

        <div className="sanctuary-visual">
          <div className="garden-orb">
            <Leaf size={26} />
          </div>

          <div className="garden-dot dot-one" />
          <div className="garden-dot dot-two" />
          <div className="garden-dot dot-three" />
        </div>

        <Link to="/sanctuary" className="sanctuary-link">
          Visit sanctuary
          <ArrowRight size={14} />
        </Link>

      </section>
          {twoMinuteMode && (
  <div className="focus-overlay">

    <div className="focus-modal">

      {!starterFinished ? (
        <>
          <span className="page-eyebrow">JUST TWO MINUTES</span>

          <h2>Let's make starting easy.</h2>

          <p>
            Read your notes, think through a topic, or simply talk
            yourself through what you're about to study.
          </p>

          <div className="focus-timer">
            {formatTime(timeLeft)}
          </div>

          <span className="focus-hint">
            You don't have to finish anything. Just stay with it.
          </span>
        </>
      ) : (
        <>
          <span className="page-eyebrow">YOU STARTED ✦</span>

          <h2>Two minutes are done.</h2>

          <p>
            You showed up. That's the hardest part.
            What do you want to do now?
          </p>

          <div className="focus-actions">
            <button
              className="focus-continue"
              onClick={() => {
                setTwoMinuteMode(false);
                setTimeLeft(120);
                setStarterFinished(false);

              }}
            >
              Continue for 10 minutes
            </button>

            <button
              className="focus-end"
              onClick={closeTwoMinuteMode}
            >
              End session
            </button>
          </div>
        </>
      )}

    </div>

  </div>
)}
{quickFocus && (
  <div className="focus-overlay">

    <div className="focus-modal">

      {!quickFocusFinished ? (
        <>
          <span className="page-eyebrow">QUICK FOCUS</span>
        <select
  value={selectedSubjectId}
  onChange={(e) => setSelectedSubjectId(e.target.value)}
  className="focus-subject-select"
>
  <option value="">General focus</option>

  {subjects.map((subject) => (
    <option
      key={subject.id}
      value={subject.id}
    >
      {subject.name}
    </option>
  ))}
</select>
          <h2>Just you and the next 10 minutes.</h2>

          <p>
            Put everything else aside and focus on one small thing.
            You don't need to finish it. Just give it your attention.
          </p>

          <div className="focus-timer">
            {formatTime(timeLeft)}
          </div>

          {!started && <button className="focus-continue" onClick={()=>start(true)}>Start 10 minutes</button>}
        </>
      ) : (
        <>
          <span className="page-eyebrow">FOCUS COMPLETE ✦</span>

          <h2>You showed up.</h2>

          <p>
            Ten focused minutes can be enough to change the direction
            of your whole study session.
          </p>

          <div className="focus-actions">

            <button
              className="focus-continue"
              onClick={startQuickFocus}
            >
              Another 10 minutes
            </button>

            <button
              className="focus-end"
              onClick={closeQuickFocus}
            >
              I'm done
            </button>

          </div>
        </>
      )}

    </div>

  </div>
)}
    </div>
  );
}

export default Home;