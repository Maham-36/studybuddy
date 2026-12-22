import {Pet} from '../components/World'
import { Check, Plus, Search, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useEffect } from 'react';
function Tasks() {
  const [cheer,celebrate]=useState(false)
const [tasks, setTasks] = useState(() => {
  const savedTasks = localStorage.getItem('studybuddy-tasks');

  return savedTasks ? JSON.parse(savedTasks).map(t=>({priority:'Medium',subject:'General',...t,title:t.title||t.text||''})) : [];
});

  const [newTask, setNewTask] = useState('');
  const [search, setSearch] = useState('');

  useEffect(()=>{if(cheer){const id=setTimeout(()=>celebrate(false),2400);return ()=>clearTimeout(id)}},[cheer])
  const toggleTask = (id) => {
    if(!tasks.find(t=>t.id===id)?.completed)celebrate(true)
    setTasks((current) =>
      current.map((task) =>
        task.id === id
          ? { ...task, completed: !task.completed }
          : task
      )
    );
  };
useEffect(() => {
  localStorage.setItem('studybuddy-tasks', JSON.stringify(tasks));
}, [tasks]);
  const addTask = () => {
    if (!newTask.trim()) return;

    setTasks((current) => [
      ...current,
      {
        id: Date.now(),
        title: newTask.trim(),
        subject: 'General',
        priority: 'Medium',
        completed: false,
      },
    ]);

    setNewTask('');
  };

  const deleteTask = (id) => {
    setTasks((current) => current.filter((task) => task.id !== id));
  };

  const filteredTasks = tasks.filter((task) =>
    task.title.toLowerCase().includes(search.toLowerCase())
  );

  const completed = tasks.filter((task) => task.completed).length;

  return (
    <main className="page tasks-page">{cheer&&<div className="task-pet"><Pet party/></div>}
      <div className="page-header">
        <div>
          <span className="page-eyebrow">YOUR WORKSPACE</span>
          <h1>Tasks</h1>
          <p>
            Keep your study sessions focused and your workload clear.
          </p>
        </div>

        <div className="task-summary">
          <strong>{completed}</strong>
          <span>completed</span>
        </div>
      </div>

      <div className="tasks-toolbar">
        <div className="task-search">
          <Search size={16} />
          <input
            type="text"
            placeholder="Search tasks..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <div className="add-task-form">
          <input
            type="text"
            placeholder="Add a new task..."
            value={newTask}
            onChange={(event) => setNewTask(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') addTask();
            }}
          />

          <button onClick={addTask}>
            <Plus size={16} />
            Add task
          </button>
        </div>
      </div>

      <section className="tasks-list">
        {filteredTasks.map((task) => (
          <div
            className={`task-card ${
              task.completed ? 'task-completed' : ''
            }`}
            key={task.id}
          >
            <button
              className="task-check-large"
              onClick={() => toggleTask(task.id)}
            >
              {task.completed && <Check size={15} />}
            </button>

            <div className="task-card-content">
              <h3>{task.title}</h3>
              <span>{task.subject}</span>
            </div>

            <span
              className={`priority priority-${task.priority.toLowerCase()}`}
            >
              {task.priority}
            </span>

            <button
              className="delete-task"
              onClick={() => deleteTask(task.id)}
              title="Delete task"
            >
              <Trash2 size={15} />
            </button>
          </div>
        ))}

        {filteredTasks.length === 0 && (
          <div className="empty-tasks">
            <p>No tasks found.</p>
          </div>
        )}
      </section>
    </main>
  );
}

export default Tasks;