import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout';
import ScrollToTop from './components/common/ScrollToTop';
import { BottomSheetProvider } from './contexts/BottomSheetContext';
import { ToastProvider } from './contexts/ToastContext';
import { CardConfigProvider } from './contexts/CardConfigContext';
import Home from './pages/Home';
import Workouts from './pages/Workouts';
import WorkoutEditor from './pages/WorkoutEditor';
import ActiveWorkout from './pages/ActiveWorkout';
import Progress from './pages/Progress';
import WorkoutHistory from './pages/WorkoutHistory';
import ExerciseDetail from './pages/ExerciseDetail';
import Settings from './pages/Settings';
import ConnectedApps from './pages/ConnectedApps';
import WellnessGoals from './pages/WellnessGoals';
import PersonalRecords from './pages/PersonalRecords';
import Social from './pages/Social';
import Search from './pages/Search';
import Notifications from './pages/Notifications';
import Programs from './pages/Programs';
import ProgramEditor from './pages/ProgramEditor';
import ClubDetail from './pages/ClubDetail';
import './index.css';

function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
      <BottomSheetProvider>
      <CardConfigProvider>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="workouts" element={<Workouts />} />
          <Route path="workout/new" element={<WorkoutEditor />} />
          <Route path="workout/edit/:id" element={<WorkoutEditor />} />
          <Route path="workout/active/:templateId?" element={<ActiveWorkout />} />
          <Route path="workout/history/:id" element={<WorkoutHistory />} />
          <Route path="exercise/:id" element={<ExerciseDetail />} />
          <Route path="progress" element={<Progress />} />
          <Route path="personal-records" element={<PersonalRecords />} />
          <Route path="programs" element={<Programs />} />
          <Route path="program/new" element={<ProgramEditor />} />
          <Route path="program/edit/:id" element={<ProgramEditor />} />
          <Route path="social" element={<Social />} />
          <Route path="club/:id" element={<ClubDetail />} />
          <Route path="search" element={<Search />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="settings" element={<Settings />} />
          <Route path="connected-apps" element={<ConnectedApps />} />
          <Route path="wellness-goals" element={<WellnessGoals />} />
        </Route>
      </Routes>
      </CardConfigProvider>
      </BottomSheetProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;
