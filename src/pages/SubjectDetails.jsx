import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock3,
  TrendingUp,
  AlertCircle,
  Plus,
  X,
  Pencil,
  Trash2,
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import '../styles/Subjects.css';

function SubjectDetails() {
  const { subjectId } = useParams();

  const [subject, setSubject] = useState(null);
  const [showTopicForm, setShowTopicForm] = useState(false);

  const [topicForm, setTopicForm] = useState({
    name: '',
    progress: 50,
  });

  const [editingTopic, setEditingTopic] = useState(null);

  useEffect(() => {
    const saved = localStorage.getItem('studybuddy-subjects');

    if (!saved) {
      return;
    }
    
    const subjects = JSON.parse(saved);

    const selectedSubject = subjects.find(
      (item) => String(item.id) === String(subjectId)
    );

    setSubject(selectedSubject || null);
  }, [subjectId]);

  const openTopicForm = () => {
    setEditingTopic(null);

    setTopicForm({
      name: '',
      progress: 50,
    });

    setShowTopicForm(true);
  };

  const closeTopicForm = () => {
    setShowTopicForm(false);
    setEditingTopic(null);
  };

  const handleTopicChange = (e) => {
    const { name, value } = e.target;

    setTopicForm((previous) => ({
      ...previous,
      [name]: name === 'progress' ? Number(value) : value,
    }));
  };

  const handleAddTopic = (e) => {
    e.preventDefault();

    if (!topicForm.name.trim()) {
      return;
    }

    const saved = localStorage.getItem('studybuddy-subjects');

    if (!saved) {
      return;
    }

    const subjects = JSON.parse(saved);

    const updatedSubjects = subjects.map((item) => {
      if (String(item.id) !== String(subjectId)) {
        return item;
      }

      const existingTopics = item.topics || [];

      if (editingTopic) {
        return {
          ...item,
          topics: existingTopics.map((topic) =>
            topic.id === editingTopic.id
              ? {
                  ...topic,
                  name: topicForm.name.trim(),
                  progress: topicForm.progress,
                }
              : topic
          ),
        };
      }

      return {
        ...item,
        topics: [
          ...existingTopics,
          {
            id: Date.now(),
            name: topicForm.name.trim(),
            progress: topicForm.progress,
          },
        ],
      };
    });

    localStorage.setItem(
      'studybuddy-subjects',
      JSON.stringify(updatedSubjects)
    );
    const subjectToUpdate = updatedSubjects.find(
  (item) => String(item.id) === String(subjectId)
);

const updatedTopics = subjectToUpdate?.topics || [];

const newProgress =
  updatedTopics.length > 0
    ? Math.round(
        updatedTopics.reduce(
          (total, topic) => total + topic.progress,
          0
        ) / updatedTopics.length
      )
    : 0;

const subjectsWithProgress = updatedSubjects.map((item) =>
  String(item.id) === String(subjectId)
    ? {
        ...item,
        progress: newProgress,
      }
    : item
);

localStorage.setItem(
  'studybuddy-subjects',
  JSON.stringify(subjectsWithProgress)
);
    const updatedSubject = subjectsWithProgress.find(
      (item) => String(item.id) === String(subjectId)
    );

    setSubject(updatedSubject);
    closeTopicForm();
  };

  const openEditTopicForm = (topic) => {
    setEditingTopic(topic);

    setTopicForm({
      name: topic.name,
      progress: topic.progress,
    });

    setShowTopicForm(true);
  };

  const deleteTopic = (topicId) => {
    const topic = (subject.topics || []).find(
      (item) => item.id === topicId
    );
    
    const confirmed = window.confirm(
      `Delete ${topic?.name || 'this topic'}?`
    );

    if (!confirmed) {
      return;
    }

    const saved = localStorage.getItem('studybuddy-subjects');

    if (!saved) {
      return;
    }

    const subjects = JSON.parse(saved);

    const updatedSubjects = subjects.map((item) => {
      if (String(item.id) !== String(subjectId)) {
        return item;
      }

      return {
        ...item,
        topics: (item.topics || []).filter(
          (topic) => topic.id !== topicId
        ),
      };
    });

    const subjectToUpdate = updatedSubjects.find(
  (item) => String(item.id) === String(subjectId)
);

const updatedTopics = subjectToUpdate?.topics || [];

const newProgress =
  updatedTopics.length > 0
    ? Math.round(
        updatedTopics.reduce(
          (total, topic) => total + topic.progress,
          0
        ) / updatedTopics.length
      )
    : 0;

const subjectsWithProgress = updatedSubjects.map((item) =>
  String(item.id) === String(subjectId)
    ? {
        ...item,
        progress: newProgress,
      }
    : item
);

localStorage.setItem(
  'studybuddy-subjects',
  JSON.stringify(subjectsWithProgress)
);

const updatedSubject = subjectsWithProgress.find(
  (item) => String(item.id) === String(subjectId)
);

    setSubject(updatedSubject);
  };

  if (!subject) {
    return (
      <main className="page subject-detail-page">
        <Link to="/subjects" className="back-link">
          <ArrowLeft size={15} />
          Back to subjects
        </Link>

        <h1>Subject not found</h1>

        <p>
          This subject doesn't exist in your saved subjects.
        </p>
      </main>
    );
  }
const topics = subject.topics || [];

const calculatedProgress =
  topics.length > 0
    ? Math.round(
        topics.reduce(
          (total, topic) => total + topic.progress,
          0
        ) / topics.length
      )
    : subject.progress;
  const strongAreas = topics.filter(
    (topic) => topic.progress >= 75
  );

  const needsReview = topics.filter(
    (topic) => topic.progress < 50
  );

  const improving = topics.filter(
    (topic) => topic.progress >= 50 && topic.progress < 75
  );

  return (
    <main className="page subject-detail-page">

      <Link to="/subjects" className="back-link">
        <ArrowLeft size={15} />
        Back to subjects
      </Link>

      <header className="subject-detail-header">

        <div>
          <span className={`subject-detail-code ${subject.color}`}>
            {subject.code}
          </span>

          <h1>{subject.name}</h1>

          <p>
            Review your understanding and see where to focus next.
          </p>
        </div>

        <div className={`subject-detail-progress ${subject.color}`}>
          {calculatedProgress}%
          <span>overall</span>
        </div>

      </header>

      <section className="detail-stats">

        <div className="detail-stat">
          <BookOpen size={17} />

          <div>
            <strong>{topics.length}</strong>
            <span>Topics</span>
          </div>
        </div>

        <div className="detail-stat">
          <Clock3 size={17} />

          <div>
            <strong>
  {subject.studyMinutes
    ? `${Math.floor(subject.studyMinutes / 60)}h ${subject.studyMinutes % 60}m`
    : '0m'}
</strong>
            <span>Study time</span>
          </div>
        </div>

        <div className="detail-stat">
          <CheckCircle2 size={17} />

          <div>
            <strong>{strongAreas.length}</strong>
            <span>Strong areas</span>
          </div>
        </div>

      </section>

      <section className="topic-section">

        <div className="section-heading">

          <div>
            <span>YOUR UNDERSTANDING</span>
            <h2>Topics</h2>
          </div>

          <button
            className="add-subject-btn"
            type="button"
            onClick={openTopicForm}
          >
            <Plus size={16} />
            Add topic
          </button>

        </div>

        {topics.length > 0 ? (

          <div className="topic-list">

            {topics.map((topic) => (

              <div
                className="topic-card"
                key={topic.id || topic.name}
              >

                <div className="topic-info">

                  <div>
                    <strong>{topic.name}</strong>
                    <span>{topic.progress}%</span>
                  </div>

                  <div className="topic-actions">

                    <button
                      className="subject-action-btn"
                      type="button"
                      onClick={() => openEditTopicForm(topic)}
                      title="Edit topic"
                    >
                      <Pencil size={14} />
                    </button>

                    <button
                      className="subject-action-btn delete"
                      type="button"
                      onClick={() => deleteTopic(topic.id)}
                      title="Delete topic"
                    >
                      <Trash2 size={14} />
                    </button>

                  </div>

                </div>

                <div className="progress-track">

                  <div
                    className={`progress-fill ${subject.color}`}
                    style={{
                      width: `${topic.progress}%`,
                    }}
                  />

                </div>

              </div>

            ))}

          </div>

        ) : (

          <div className="topics-empty">

            <BookOpen size={28} />

            <h3>No topics yet</h3>

            <p>
              Add topics to start tracking your understanding.
            </p>

          </div>

        )}

      </section>

      <section className="understanding-grid">

        <div className="understanding-card">
          <TrendingUp size={18} />

          <span>IMPROVING</span>

          <h3>{improving.length} areas</h3>

          <p>
            Keep practicing these topics and they can become strong areas.
          </p>
        </div>

        <div className="understanding-card">
          <AlertCircle size={18} />

          <span>NEEDS REVIEW</span>

          <h3>{needsReview.length} areas</h3>

          <p>
            These topics could use another focused study session.
          </p>
        </div>

        <div className="understanding-card">
          <CheckCircle2 size={18} />

          <span>STRONG AREAS</span>

          <h3>{strongAreas.length} areas</h3>

          <p>
            You're showing solid understanding here. Keep it fresh.
          </p>
        </div>

      </section>

      <section className="subject-review-grid">

        <div className="subject-review-card">
          <span className="subject-review-label">
            💪 YOU'RE STRONG AT
          </span>

          {strongAreas.length > 0 ? (
            <ul>
              {strongAreas.map((topic) => (
                <li key={topic.id || topic.name}>{topic.name}</li>
              ))}
            </ul>
          ) : (
            <p className="subject-review-empty">
              Nothing here yet — keep studying and it'll fill in.
            </p>
          )}
        </div>

        <div className="subject-review-card">
          <span className="subject-review-label">
            ⚠️ NEEDS ATTENTION
          </span>

          {needsReview.length > 0 ? (
            <ul>
              {needsReview.map((topic) => (
                <li key={topic.id || topic.name}>{topic.name}</li>
              ))}
            </ul>
          ) : (
            <p className="subject-review-empty">
              Nothing urgent. Nice work.
            </p>
          )}
        </div>

      </section>

      <section className="buddy-observation-card">

        <div className="buddy-observation-header">
          <span className="buddy-observation-avatar">B</span>
          <span className="buddy-observation-label">
            BUDDY'S OBSERVATION
          </span>
        </div>

        <p>
          {topics.length === 0
            ? "I haven't formed a read on this subject yet. Ask me and I'll tell you what I see."
            : needsReview.length > 0
            ? `${needsReview[0].name} is pulling your average down — a focused 20-minute session there would help more than another pass over what you already know.`
            : strongAreas.length > 0
            ? `You're steady across ${subject.name}. ${strongAreas[0].name} in particular looks solid — this would be a good subject to teach back to someone else.`
            : "You're still building a feel for this subject. Keep logging topics and I'll start noticing patterns."}
        </p>

      </section>

      {showTopicForm && (

        <div
          className="subject-modal-overlay"
          onClick={closeTopicForm}
        >

          <div
            className="subject-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="subject-modal-header">

              <div>

                <span className="eyebrow">
                  {editingTopic ? 'UPDATE TOPIC' : 'NEW TOPIC'}
                </span>

                <h2>
                  {editingTopic ? 'Edit topic' : 'Add topic'}
                </h2>

              </div>

              <button
                className="modal-close"
                type="button"
                onClick={closeTopicForm}
              >
                <X size={18} />
              </button>

            </div>

            <form onSubmit={handleAddTopic}>

              <label>
                Topic name

                <input
                  type="text"
                  name="name"
                  placeholder="e.g. Process Scheduling"
                  value={topicForm.name}
                  onChange={handleTopicChange}
                  autoFocus
                />

              </label>

              <label>
                How well do you understand it?

                <div className="knowledge-row">

                  <input
                    type="range"
                    name="progress"
                    min="0"
                    max="100"
                    value={topicForm.progress}
                    onChange={handleTopicChange}
                  />

                  <strong>{topicForm.progress}%</strong>

                </div>

              </label>

              <button
                type="submit"
                className="save-subject-btn"
              >
                {editingTopic ? 'Update topic' : 'Add topic'}
              </button>

            </form>

          </div>

        </div>

      )}

    </main>
  );
}

export default SubjectDetails;