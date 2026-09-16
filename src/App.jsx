import { Routes, Route } from 'react-router-dom';

import MainLayout from './layouts/MainLayout';
import Home from './pages/Home';
import StudySpace from './pages/StudySpace';
import Tasks from './pages/Tasks';
import Calendar from './pages/Calendar';
import Progress from './pages/Progress';
import Subjects from './pages/Subjects';
import Sanctuary from './pages/Sanctuary';
import Settings from './pages/Settings';
import AIStudyBuddy from './pages/AIStudyBuddy';
import SubjectDetails from './pages/SubjectDetails';

function App() {
  return (
    <MainLayout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/study-space" element={<StudySpace />} />
        <Route path="/tasks" element={<Tasks />} />
        <Route path="/calendar" element={<Calendar />} />
        <Route path="/progress" element={<Progress />} />
        <Route path="/subjects" element={<Subjects />} />
        <Route path="/sanctuary" element={<Sanctuary />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/ai-buddy" element={<AIStudyBuddy />} />
        <Route path="/subjects/:subjectId" element={<SubjectDetails />} />
      </Routes>
    </MainLayout>
  );
}

export default App;