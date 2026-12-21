import {Garden} from '../components/World'
import {
  Cloud,
  Coffee,
  Headphones,
  Moon,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

// Each mood maps to a real breathing pattern (inhale / hold / exhale /
// hold), not just a label — the circle animation and pacing actually
// follow these numbers.
const MOODS = {
  Calm: {
    icon: Cloud,
    description: 'Box breathing — even and steady.',
    image:
      'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80',
    pattern: [
      { label: 'Breathe in', seconds: 4, scale: 1.35 },
      { label: 'Hold', seconds: 4, scale: 1.35 },
      { label: 'Breathe out', seconds: 4, scale: 1 },
      { label: 'Hold', seconds: 4, scale: 1 },
    ],
  },
  Focused: {
    icon: Headphones,
    description: 'Equal breathing to clear your head fast.',
    image:
      'https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=1200&q=80',
    pattern: [
      { label: 'Breathe in', seconds: 4, scale: 1.3 },
      { label: 'Breathe out', seconds: 4, scale: 1 },
    ],
  },
  Cozy: {
    icon: Coffee,
    description: '4-7-8 breathing — slow, warm, unwinding.',
    image:
      'https://images.unsplash.com/photo-1481391319762-47dff72954d9?auto=format&fit=crop&w=1200&q=80',
    pattern: [
      { label: 'Breathe in', seconds: 4, scale: 1.4 },
      { label: 'Hold', seconds: 7, scale: 1.4 },
      { label: 'Breathe out', seconds: 8, scale: 1 },
    ],
  },
  Quiet: {
    icon: Moon,
    description: 'Long, deep, and unhurried.',
    image:
      'https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?auto=format&fit=crop&w=1200&q=80',
    pattern: [
      { label: 'Breathe in', seconds: 6, scale: 1.3 },
      { label: 'Hold', seconds: 2, scale: 1.3 },
      { label: 'Breathe out', seconds: 8, scale: 1 },
      { label: 'Hold', seconds: 2, scale: 1 },
    ],
  },
};

const DURATIONS = [
  { label: '1 min', seconds: 60 },
  { label: '3 min', seconds: 180 },
  { label: '5 min', seconds: 300 },
];

const FEELINGS = ['Refreshed', 'Better', 'Still tense'];

function Sanctuary() {
  const [selectedMood, setSelectedMood] = useState(() => {
    return localStorage.getItem('studybuddy-sanctuary-mood') || 'Calm';
  });

  const [durationSeconds, setDurationSeconds] = useState(180);

  const [isSessionActive, setIsSessionActive] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(durationSeconds);
  const [sessionComplete, setSessionComplete] = useState(false);

  const [phase, setPhase] = useState(() => ({
    index: 0,
    secondsLeft: MOODS[selectedMood].pattern[0].seconds,
  }));

  const [feeling, setFeeling] = useState(null);
  const [note, setNote] = useState('');
  const [log, setLog] = useState(() => {
    const saved = localStorage.getItem('studybuddy-sanctuary-log');
    return saved ? JSON.parse(saved) : [];
  });

  const pattern = MOODS[selectedMood].pattern;
  const currentPhase = pattern[phase.index] || pattern[0];

  useEffect(() => {
    localStorage.setItem('studybuddy-sanctuary-mood', selectedMood);
  }, [selectedMood]);

  // Overall session countdown.
  useEffect(() => {
    if (!isSessionActive) return;

    const timer = setInterval(() => {
      setSecondsLeft((previous) => {
        if (previous <= 1) {
          setIsSessionActive(false);
          setSessionComplete(true);
          return 0;
        }

        return previous - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isSessionActive]);

  // Breathing phase cycle — advances through inhale/hold/exhale/hold
  // on its own clock, independent of the overall countdown.
  useEffect(() => {
    if (!isSessionActive) return;

    const timer = setInterval(() => {
      setPhase((previous) => {
        if (previous.secondsLeft <= 1) {
          const nextIndex = (previous.index + 1) % pattern.length;
          return {
            index: nextIndex,
            secondsLeft: pattern[nextIndex].seconds,
          };
        }

        return { ...previous, secondsLeft: previous.secondsLeft - 1 };
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isSessionActive, pattern]);

  const startSession = () => {
    setSessionComplete(false);
    setFeeling(null);
    setSecondsLeft(durationSeconds);
    setPhase({ index: 0, secondsLeft: pattern[0].seconds });
    setIsSessionActive(true);
  };

  const pauseSession = () => setIsSessionActive(false);
  const resumeSession = () => setIsSessionActive(true);

  const resetSession = () => {
    setIsSessionActive(false);
    setSessionComplete(false);
    setSecondsLeft(durationSeconds);
    setPhase({ index: 0, secondsLeft: pattern[0].seconds });
  };

  const saveCheckIn = (selectedFeeling) => {
    setFeeling(selectedFeeling);

    const entry = {
      mood: selectedMood,
      feeling: selectedFeeling,
      note: note.trim(),
      date: new Date().toISOString(),
    };

    const updatedLog = [entry, ...log].slice(0, 5);

    setLog(updatedLog);
    localStorage.setItem(
      'studybuddy-sanctuary-log',
      JSON.stringify(updatedLog)
    );

    setNote('');
  };

  const minutes = Math.floor(secondsLeft / 60)
    .toString()
    .padStart(2, '0');

  const remainingSeconds = (secondsLeft % 60)
    .toString()
    .padStart(2, '0');

  return (
    <main className="page sanctuary-page">

      <div className="page-header">
        <div>
          <span className="page-eyebrow">YOUR QUIET CORNER</span>
          <h1>Sanctuary</h1>
          <p>A real breathing break, not another timer.</p>
        </div>
      </div>

      {/* MOOD PICKER */}
      <Garden/>
      <section className="mood-section">

        <div className="section-heading">
          <div>
            <span className="page-eyebrow">HOW DO YOU FEEL?</span>
            <h2>Choose your atmosphere</h2>
          </div>
        </div>

        <div className="mood-grid">

          {Object.entries(MOODS).map(([name, mood]) => {
            const Icon = mood.icon;

            return (
              <button
                key={name}
                className={
                  selectedMood === name ? 'mood-card selected' : 'mood-card'
                }
                onClick={() => {
                  if (isSessionActive) return;
                  setSelectedMood(name);
                  setPhase({
                    index: 0,
                    secondsLeft: MOODS[name].pattern[0].seconds,
                  });
                }}
                disabled={isSessionActive}
              >
                <Icon size={18} />
                <span>{name}</span>
              </button>
            );
          })}

        </div>

        <p className="mood-description">
          {MOODS[selectedMood].description}
        </p>

      </section>

      {/* BREATHING SESSION */}
      <section
        className="breathing-card"
        style={{
          backgroundImage: `url(${MOODS[selectedMood].image})`,
        }}
      >

        <div className="breathing-card-scrim" />

        <div className="breathing-card-content">

        {!isSessionActive && !sessionComplete && (
          <>
            <div className="duration-picker">
              {DURATIONS.map((option) => (
                <button
                  key={option.label}
                  className={
                    durationSeconds === option.seconds ? 'selected' : ''
                  }
                  onClick={() => {
                    setDurationSeconds(option.seconds);
                    setSecondsLeft(option.seconds);
                  }}
                >
                  {option.label}
                </button>
              ))}
            </div>

            <div className="breathing-circle-wrap">
              <div className="breathing-circle" />
            </div>

            <button className="sanctuary-start" onClick={startSession}>
              <Play size={14} fill="currentColor" />
              Begin a quiet session
            </button>
          </>
        )}

        {isSessionActive && (
          <div className="sanctuary-session">

            <div className="breathing-circle-wrap">
              <div
                className="breathing-circle active"
                style={{
                  transform: `scale(${currentPhase.scale})`,
                  transitionDuration: `${currentPhase.seconds}s`,
                }}
              />

              <div className="breathing-phase-text">
                <strong>{currentPhase.label}</strong>
                <span>{phase.secondsLeft}s</span>
              </div>
            </div>

            <strong className="sanctuary-timer">
              {minutes}:{remainingSeconds}
            </strong>

            <button className="sanctuary-start" onClick={pauseSession}>
              <Pause size={14} />
              Pause
            </button>

          </div>
        )}

        {!isSessionActive && sessionComplete === false && secondsLeft > 0 &&
          secondsLeft < durationSeconds && (
            <div className="sanctuary-session">
              <span className="sanctuary-session-label">PAUSED</span>

              <strong className="sanctuary-timer">
                {minutes}:{remainingSeconds}
              </strong>

              <div className="sanctuary-paused-actions">
                <button className="sanctuary-start" onClick={resumeSession}>
                  <Play size={14} fill="currentColor" />
                  Resume
                </button>

                <button className="sanctuary-reset-link" onClick={resetSession}>
                  <RotateCcw size={13} />
                  Start over
                </button>
              </div>
            </div>
          )}

        {sessionComplete && (
          <div className="sanctuary-complete-block">

            <span className="sanctuary-session-label">SESSION COMPLETE</span>

            <strong className="sanctuary-complete">Well done.</strong>

            {!feeling ? (
              <>
                <p className="sanctuary-checkin-prompt">
                  How do you feel now?
                </p>

                <div className="sanctuary-feelings">
                  {FEELINGS.map((item) => (
                    <button key={item} onClick={() => saveCheckIn(item)}>
                      {item}
                    </button>
                  ))}
                </div>

                <input
                  type="text"
                  className="sanctuary-note-input"
                  placeholder="Anything on your mind? (optional)"
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  maxLength={120}
                />
              </>
            ) : (
              <p className="sanctuary-checkin-done">
                Noted — {feeling.toLowerCase()}. That's worth something.
              </p>
            )}

            <div className="sanctuary-complete-actions">
              <Link to="/study-space" className="sanctuary-return-btn">
                Return to study
              </Link>

              <button className="sanctuary-reset-link" onClick={resetSession}>
                <RotateCcw size={13} />
                Do another
              </button>
            </div>

          </div>
        )}

        </div>

      </section>

      {log.length > 0 && (
        <section className="sanctuary-log">

          <span className="page-eyebrow">RECENT VISITS</span>

          <div className="sanctuary-log-list">
            {log.map((entry, index) => (
              <div className="sanctuary-log-entry" key={index}>
                <span className="sanctuary-log-mood">{entry.mood}</span>
                <span className="sanctuary-log-feeling">{entry.feeling}</span>
                {entry.note && (
                  <span className="sanctuary-log-note">"{entry.note}"</span>
                )}
              </div>
            ))}
          </div>

        </section>
      )}

    </main>
  );
}

export default Sanctuary;
