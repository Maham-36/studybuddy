import useToday from '../useToday'
import {
  BarChart3,
  CheckCircle2,
  Clock3,
  Flame,
  TrendingUp,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

function Progress() {
  const [subjects, setSubjects] = useState([]);
  const [tasksCompleted, setTasksCompleted] = useState(0);
  const [sessions, setSessions] = useState([]);
  const [selectedDay, setSelectedDay] = useState(null);
  const [selectedSubjectId, setSelectedSubjectId] = useState('');

  // Load subjects
  useEffect(() => {
    const savedSubjects = localStorage.getItem('studybuddy-subjects');

    if (savedSubjects) {
      try {
        setSubjects(JSON.parse(savedSubjects));
      } catch {
        setSubjects([]);
      }
    }
  }, []);

  // Load tasks
  useEffect(() => {
    const savedTasks = localStorage.getItem('studybuddy-tasks');

    if (savedTasks) {
      try {
        const tasks = JSON.parse(savedTasks);

        setTasksCompleted(
          tasks.filter((task) => task.completed).length
        );
      } catch {
        setTasksCompleted(0);
      }
    }
  }, []);

  // Load study sessions
  useEffect(() => {
    const savedSessions = localStorage.getItem('studybuddy-sessions');

    if (savedSessions) {
      try {
        setSessions(JSON.parse(savedSessions));
      } catch {
        setSessions([]);
      }
    }
  }, []);

  // Automatically select the first real subject
  useEffect(() => {
    if (!selectedSubjectId && subjects.length > 0) {
      setSelectedSubjectId(String(subjects[0].id));
    }
  }, [subjects, selectedSubjectId]);

  // Total study time from actual subject data
  const totalStudyMinutes = useMemo(() => {
    return subjects.reduce(
      (total, subject) =>
        total + Number(subject.studyMinutes || 0),
      0
    );
  }, [subjects]);

  const totalHours = Math.floor(totalStudyMinutes / 60);
  const totalMinutes = totalStudyMinutes % 60;

  // Current week: Monday -> Sunday
  const localDay = useToday()
  const weekDays = useMemo(() => {
    const today = new Date(localDay+'T00:00');
    const currentDay = today.getDay();

    const mondayOffset =
      currentDay === 0 ? -6 : 1 - currentDay;

    const monday = new Date(today);
    monday.setDate(today.getDate() + mondayOffset);
    monday.setHours(0, 0, 0, 0);

    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(monday);
      date.setDate(monday.getDate() + index);

      return date;
    });
  }, [localDay]);

  // Build weekly activity from real study sessions
  const weeklyHours = useMemo(() => {
    return weekDays.map((date) => {
      const dayStart = new Date(date);
      dayStart.setHours(0, 0, 0, 0);

      const dayEnd = new Date(date);
      dayEnd.setHours(23, 59, 59, 999);

      const minutes = sessions
        .filter((session) => {
          if (!session.completedAt) return false;

          const sessionDate = new Date(session.completedAt);

          return (
            sessionDate >= dayStart &&
            sessionDate <= dayEnd
          );
        })
        .reduce(
          (total, session) =>
            total + Number(session.durationMinutes || 0),
          0
        );

      return {
        date,
        day: date.toLocaleDateString('en-US', {
          weekday: 'short',
        }),
        minutes,
        hours: minutes / 60,
      };
    });
  }, [weekDays, sessions]);

  const maxWeeklyMinutes = Math.max(
    ...weeklyHours.map((item) => item.minutes),
    1
  );

  // Current selected day
  const activeDay =
    weeklyHours.find(
      (item) =>
        item.date.toDateString() ===
        selectedDay?.toDateString()
    ) || weeklyHours.find(
      (item) =>
        item.date.toDateString() ===
        new Date().toDateString()
    ) ||
    weeklyHours[0];

  // Calculate streak from real study sessions
  const currentStreak = useMemo(() => {
    if (sessions.length === 0) return 0;

    const studiedDates = new Set(
      sessions
        .filter(
          (session) =>
            session.completedAt &&
            Number(session.durationMinutes || 0) > 0
        )
        .map((session) => {
          const date = new Date(session.completedAt);

          return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
        })
    );

    let streak = 0;
    const today = new Date(localDay+'T00:00');

    for (let index = 0; index < 365; index += 1) {
      const date = new Date(today);
      date.setDate(today.getDate() - index);

      const key = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;

      if (studiedDates.has(key)) {
        streak += 1;
      } else {
        break;
      }
    }

    return streak;
  }, [sessions,localDay]);

  // Subject selected by the user
  const selectedSubject = subjects.find(
    (subject) =>
      String(subject.id) === String(selectedSubjectId)
  );

  // Sort subjects by actual study time
  const sortedSubjects = useMemo(() => {
    return [...subjects].sort(
      (a, b) =>
        Number(b.studyMinutes || 0) -
        Number(a.studyMinutes || 0)
    );
  }, [subjects]);

  // Generate dynamic learning insights
  const strongestSubject = useMemo(() => {
    return [...subjects].sort(
      (a, b) =>
        Number(b.progress || 0) -
        Number(a.progress || 0)
    )[0];
  }, [subjects]);

  const needsReviewSubject = useMemo(() => {
    return [...subjects].sort(
      (a, b) =>
        Number(a.progress || 0) -
        Number(b.progress || 0)
    )[0];
  }, [subjects]);

  const improvingSubject = useMemo(() => {
    return [...subjects].sort(
      (a, b) =>
        Number(b.studyMinutes || 0) -
        Number(a.studyMinutes || 0)
    )[0];
  }, [subjects]);

  const stats = [
    {
      label: 'Study time',
      value: `${totalHours}h ${totalMinutes}m`,
      icon: Clock3,
    },
    {
      label: 'Tasks completed',
      value: tasksCompleted,
      icon: CheckCircle2,
    },
    {
      label: 'Current streak',
      value: `${currentStreak} ${
        currentStreak === 1 ? 'day' : 'days'
      }`,
      icon: Flame,
    },
  ];

  return (
    <main className="page progress-page">

      {/* HEADER */}
      <div className="page-header">
        <div>
          <span className="page-eyebrow">
            YOUR JOURNEY
          </span>

          <h1>Progress</h1>

          <p>
            See how consistently you're showing up for yourself.
          </p>
        </div>
      </div>


      {/* STATS */}
      <section className="progress-stats">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              className="progress-stat-card"
              key={stat.label}
            >
              <div className="progress-stat-icon">
                <Icon size={16} />
              </div>

              <span>{stat.label}</span>

              <strong>{stat.value}</strong>
            </div>
          );
        })}
      </section>


      {/* WEEKLY ACTIVITY */}
      <section className="progress-chart-card">

        <div className="progress-card-header">
          <div>
            <span className="page-eyebrow">
              THIS WEEK
            </span>

            <h2>Study activity</h2>
          </div>

          <BarChart3 size={18} />
        </div>


        {sessions.length === 0 ? (
          <div className="progress-empty">
            <p>No study sessions recorded yet.</p>

            <span>
              Complete a Pomodoro session to see your
              weekly activity here.
            </span>
          </div>
        ) : (
          <div className="weekly-chart">

            {weeklyHours.map((item) => {
              const isSelected =
                activeDay?.date.toDateString() ===
                item.date.toDateString();

              const height =
                item.minutes === 0
                  ? 0
                  : Math.max(
                      (item.minutes / maxWeeklyMinutes) * 100,
                      8
                    );

              return (
                <button
                  className={`chart-column ${
                    isSelected ? 'selected' : ''
                  }`}
                  key={item.date.toISOString()}
                  onClick={() =>
                    setSelectedDay(item.date)
                  }
                >

                  <span className="chart-value">
                    {item.minutes > 0
                      ? `${item.hours.toFixed(1)}h`
                      : '0h'}
                  </span>

                  <div className="chart-track">

                    <div
                      className="chart-bar"
                      style={{
                        height: `${height}%`,
                      }}
                    />

                  </div>

                  <span className="chart-day">
                    {item.day}
                  </span>

                </button>
              );
            })}

          </div>
        )}


        {/* DAY INFO */}
        {activeDay && (
          <div className="activity-detail">

            <span>
              {activeDay.day}
            </span>

            <strong>
              {activeDay.hours > 0
                ? `${activeDay.hours.toFixed(1)} hours studied`
                : 'No study time yet'}
            </strong>

          </div>
        )}

      </section>


      {/* SUBJECT TIME */}
      <section className="subject-time-section">

        <div className="progress-card-header">
          <div>
            <span className="page-eyebrow">
              WHERE YOUR TIME GOES
            </span>

            <h2>Time per subject</h2>
          </div>
        </div>


        {subjects.length === 0 ? (
          <div className="progress-empty">
            <p>No subjects yet.</p>

            <span>
              Add subjects and start studying to build your
              progress.
            </span>
          </div>
        ) : (
          <div className="subject-time-grid">

            {sortedSubjects.map((subject) => {

              const isSelected =
                String(selectedSubjectId) ===
                String(subject.id);

              const studyMinutes =
                Number(subject.studyMinutes || 0);

              const hours =
                Math.floor(studyMinutes / 60);

              const minutes =
                studyMinutes % 60;

              const progress =
                Number(subject.progress || 0);

              return (
                <button
                  key={subject.id}
                  className={`subject-time-card ${
                    isSelected ? 'selected' : ''
                  }`}
                  onClick={() =>
                    setSelectedSubjectId(
                      String(subject.id)
                    )
                  }
                >

                  <div
                    className={`subject-time-dot ${
                      subject.color || ''
                    }`}
                  />

                  <div className="subject-time-info">

                    <strong>
                      {subject.name}
                    </strong>

                    <span>
                      {hours}h {minutes}m
                    </span>

                  </div>


                  <div className="subject-mini-progress">

                    <div
                      className={`subject-mini-fill ${
                        subject.color || ''
                      }`}
                      style={{
                        width: `${Math.min(
                          Math.max(progress, 0),
                          100
                        )}%`,
                      }}
                    />

                  </div>

                </button>
              );
            })}

          </div>
        )}


        {/* SELECTED SUBJECT INFO */}
        {selectedSubject && (
          <div className="subject-detail">

            <span>Selected subject</span>

            <strong>
              {selectedSubject.name}
            </strong>

            <small>
              {selectedSubject.studyMinutes || 0} minutes
              studied · {selectedSubject.progress || 0}%
              progress
            </small>

          </div>
        )}

      </section>


      {/* INSIGHTS */}
      <section className="progress-insights">

        <div className="insights-header">
          <span className="page-eyebrow">
            YOUR LEARNING PATTERN
          </span>

          <h2>What needs your attention?</h2>
        </div>


        {subjects.length === 0 ? (
          <div className="progress-empty">
            <p>Insights will appear as you study.</p>

            <span>
              Your subject progress and study activity will
              shape these recommendations.
            </span>
          </div>
        ) : (
          <div className="insights-grid">

            {/* STRONG AREAS */}
            <div className="insight-card strong">

              <div className="insight-icon">
                <Sparkles size={17} />
              </div>

              <span>STRONG AREAS</span>

              <h3>
                {strongestSubject?.name || 'No data yet'}
              </h3>

              <p>
                {strongestSubject
                  ? `Current progress: ${
                      strongestSubject.progress || 0
                    }%. Keep building on this momentum.`
                  : 'Keep studying to build your strongest areas.'}
              </p>

            </div>


            {/* IMPROVING */}
            <div className="insight-card improving">

              <div className="insight-icon">
                <TrendingUp size={17} />
              </div>

              <span>IMPROVING</span>

              <h3>
                {improvingSubject?.name || 'No data yet'}
              </h3>

              <p>
                {improvingSubject
                  ? `${
                      improvingSubject.studyMinutes || 0
                    } minutes of study time recorded.`
                  : 'Complete study sessions to see improvement.'}
              </p>

            </div>


            {/* NEEDS REVIEW */}
            <div className="insight-card review">

              <div className="insight-icon">
                <AlertCircle size={17} />
              </div>

              <span>NEEDS REVIEW</span>

              <h3>
                {needsReviewSubject?.name || 'No data yet'}
              </h3>

              <p>
                {needsReviewSubject
                  ? `Current progress: ${
                      needsReviewSubject.progress || 0
                    }%. Consider giving this subject more attention.`
                  : 'Your review recommendations will appear here.'}
              </p>

            </div>

          </div>
        )}

      </section>


      {/* REMINDER */}
      <section className="progress-message">

        <span className="page-eyebrow">
          A LITTLE REMINDER
        </span>

        <h2>
          Consistency matters more than perfect days.
        </h2>

        <p>
          Every focused session is another step forward.
        </p>

      </section>

    </main>
  );
}

export default Progress;