import { useEffect,useState } from 'react';
import {Link} from 'react-router-dom';
import {
  BookOpen,
  Clock3,
  Flame,
  ChevronRight,
  Plus,
  Trash2,
  Pencil,
  X,
} from 'lucide-react';

import '../styles/Subjects.css';



function Subjects() {
  const [subjects, setSubjects] = useState(() => {
  const saved = localStorage.getItem('studybuddy-subjects');

  return saved ? JSON.parse(saved) : [];
});

useEffect(() => {
  const handleStorageChange = () => {
    const saved = localStorage.getItem('studybuddy-subjects');

    if (saved) {
      setSubjects(JSON.parse(saved));
    }
  };

  window.addEventListener('storage', handleStorageChange);

  return () => {
    window.removeEventListener('storage', handleStorageChange);
  };
}, []);

  const [showForm, setShowForm] = useState(false);

  const [editingSubject, setEditingSubject] = useState(null);

  const [form, setForm] = useState({
    name: '',
    code: '',
    progress: 50,
    color: 'lilac',
  });

  const saveSubjects = (updatedSubjects) => {
    setSubjects(updatedSubjects);
    localStorage.setItem(
      'studybuddy-subjects',
      JSON.stringify(updatedSubjects)
    );
  };

  const openAddForm = () => {
    setEditingSubject(null);

    setForm({
      name: '',
      code: '',
      progress: 50,
      color: 'lilac',
    });

    setShowForm(true);
  };

  const openEditForm = (subject) => {
    setEditingSubject(subject);

    setForm({
      name: subject.name,
      code: subject.code,
      progress: subject.progress,
      color: subject.color,
    });

    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingSubject(null);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: name === 'progress' ? Number(value) : value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!form.name.trim() || !form.code.trim()) {
      return;
    }

    if (editingSubject) {
      const updatedSubjects = subjects.map((subject) =>
        subject.id === editingSubject.id
          ? {
              ...subject,
              name: form.name.trim(),
              code: form.code.trim(),
              progress: form.progress,
              color: form.color,
            }
          : subject
      );

      saveSubjects(updatedSubjects);
    } else {
      const newSubject = {
  id: Date.now(),
  name: form.name.trim(),
  code: form.code.trim(),
  progress: form.progress,
  studyMinutes: 0,
  topics: [],
  color: form.color,
};

      saveSubjects([...subjects, newSubject]);
    }

    closeForm();
  };

  const deleteSubject = (id) => {
    const subject = subjects.find((item) => item.id === id);

    const confirmed = window.confirm(
      `Delete ${subject?.name || 'this subject'}?`
    );

    if (!confirmed) return;

    const updatedSubjects = subjects.filter(
      (subject) => subject.id !== id
    );

    saveSubjects(updatedSubjects);
  };

  const averageProgress =
    subjects.length > 0
      ? Math.round(
          subjects.reduce(
            (total, subject) => total + subject.progress,
            0
          ) / subjects.length
        )
      : 0;

  const strongSubjects = subjects.filter(
    (subject) => subject.progress >= 75
  ).length;

  return (
    <main className="subjects-page">

      {/* HEADER */}

      <section className="subjects-header">
        <div>
          <span className="eyebrow">YOUR ACADEMICS</span>

          <h1>Subjects</h1>

          <p>
            Keep track of what you're learning and how far you've come.
          </p>
        </div>

        <button
          className="add-subject-btn"
          onClick={openAddForm}
        >
          <Plus size={16} />
          Add subject
        </button>
      </section>


      {/* OVERVIEW */}

      <section className="subject-overview">

        <div className="overview-card">
          <div className="overview-icon">
            <BookOpen size={19} />
          </div>

          <div>
            <strong>{subjects.length}</strong>
            <span>Active subjects</span>
          </div>
        </div>


        <div className="overview-card">
          <div className="overview-icon">
            <Clock3 size={19} />
          </div>

          <div>
            <strong>{averageProgress}%</strong>
            <span>Average knowledge</span>
          </div>
        </div>


        <div className="overview-card">
          <div className="overview-icon">
            <Flame size={19} />
          </div>

          <div>
            <strong>{strongSubjects}</strong>
            <span>Strong subjects</span>
          </div>
        </div>

      </section>


      {/* SUBJECT LIST */}

      <section className="subjects-list">

        <div className="subjects-section-heading">
          <div>
            <span className="eyebrow">CURRENT SEMESTER</span>
            <h2>Your subjects</h2>
          </div>

          <span className="semester-label">
            Semester 5
          </span>
        </div>


        <div className="subjects-cards">

          {subjects.map((subject) => (

            <Link
            to ={`/subjects/${subject.id}`}
              className="subject-item"
              key={subject.id}
            >

              <div
                className={`subject-color ${subject.color}`}
              />

              <div className="subject-main">

                <div className="subject-heading">

                  <div>
                    <span className="subject-code">
                      {subject.code}
                    </span>

                    <h3>{subject.name}</h3>
                  </div>

                  <div className="subject-actions">

                    <button
                      className="subject-action-btn"
                      onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            openEditForm(subject);
                            }}
                      title="Edit subject"
                    >
                      <Pencil size={14} />
                    </button>

                    <button
                      className="subject-action-btn delete"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        deleteSubject(subject.id);
                        }}
                      title="Delete subject"
                    >
                      <Trash2 size={14} />
                    </button>

                  </div>

                </div>


                {/* KNOWLEDGE / PROGRESS */}

                <div className="subject-progress-row">

                  <div className="progress-track">
                    <div
                      className={`progress-fill ${subject.color}`}
                      style={{
                        width: `${subject.progress}%`,
                      }}
                    />
                  </div>

                  <strong>
                    {subject.progress}%
                  </strong>

                </div>


                <div className="subject-footer">
                  <span>
  {subject.studyMinutes
    ? `${Math.floor(subject.studyMinutes / 60)}h ${subject.studyMinutes % 60}m studied`
    : '0m studied'}
</span>

                  <span>
                    {subject.progress >= 75
                      ? 'Strong area'
                      : subject.progress >= 50
                      ? 'Improving'
                      : 'Needs review'}
                  </span>
                </div>

              </div>

            </Link>

          ))}


          {/* EMPTY STATE */}

          {subjects.length === 0 && (
            <div className="subjects-empty">
              <BookOpen size={30} />

              <h3>No subjects yet</h3>

              <p>
                Add your first subject to start tracking your progress.
              </p>

              <button
                className="add-subject-btn"
                onClick={openAddForm}
              >
                <Plus size={16} />
                Add subject
              </button>
            </div>
          )}

        </div>

      </section>


      {/* ADD / EDIT MODAL */}

      {showForm && (
        <div
          className="subject-modal-overlay"
          onClick={closeForm}
        >

          <div
            className="subject-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="subject-modal-header">

              <div>
                <span className="eyebrow">
                  {editingSubject
                    ? 'UPDATE SUBJECT'
                    : 'NEW SUBJECT'}
                </span>

                <h2>
                  {editingSubject
                    ? 'Edit subject'
                    : 'Add subject'}
                </h2>
              </div>

              <button
                className="modal-close"
                onClick={closeForm}
              >
                <X size={18} />
              </button>

            </div>


            <form onSubmit={handleSubmit}>

              <label>
                Subject name

                <input
                  type="text"
                  name="name"
                  placeholder="e.g. Computer Networks"
                  value={form.name}
                  onChange={handleChange}
                  autoFocus
                />
              </label>


              <label>
                Course code

                <input
                  type="text"
                  name="code"
                  placeholder="e.g. CS-507"
                  value={form.code}
                  onChange={handleChange}
                />
              </label>


              <label>
                How much do you know?

                <div className="knowledge-row">

                  <input
                    type="range"
                    name="progress"
                    min="0"
                    max="100"
                    value={form.progress}
                    onChange={handleChange}
                  />

                  <strong>
                    {form.progress}%
                  </strong>

                </div>

              </label>


              <label>
                Subject color

                <div className="color-options">

                  {['lilac', 'rose', 'sage', 'warm'].map(
                    (color) => (

                      <button
                        type="button"
                        key={color}
                        className={`color-option ${color} ${
                          form.color === color
                            ? 'selected'
                            : ''
                        }`}
                        onClick={() =>
                          setForm((previous) => ({
                            ...previous,
                            color,
                          }))
                        }
                      />

                    )
                  )}

                </div>

              </label>


              <button
                type="submit"
                className="save-subject-btn"

              >
                {editingSubject
                  ? 'Save changes'
                  : 'Add subject'}
              </button>

            </form>

          </div>

        </div>
      )}

    </main>
  );
}

export default Subjects;