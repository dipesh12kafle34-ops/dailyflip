import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import Layout from './components/Layout.jsx';
import ToastContainer from './components/ToastContainer.jsx';
import AuthPage from './pages/AuthPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import RoutinePage from './pages/RoutinePage.jsx';
import FocusPage from './pages/FocusPage.jsx';
import TasksPage from './pages/TasksPage.jsx';
import HabitsPage from './pages/HabitsPage.jsx';
import AnalyticsPage from './pages/AnalyticsPage.jsx';
import JournalPage from './pages/JournalPage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';

export default function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="loader-wrap" style={{ minHeight: '100vh' }}>
        Loading DailyFlip...
      </div>
    );
  }

  return (
    <>
      <Routes>
        <Route path="/auth" element={user ? <Navigate to="/" replace /> : <AuthPage />} />
        <Route element={user ? <Layout /> : <Navigate to="/auth" replace />}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/routine" element={<RoutinePage />} />
          <Route path="/focus" element={<FocusPage />} />
          <Route path="/tasks" element={<TasksPage />} />
          <Route path="/habits" element={<HabitsPage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
          <Route path="/journal" element={<JournalPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>
        <Route path="*" element={<Navigate to={user ? '/' : '/auth'} replace />} />
      </Routes>
      <ToastContainer />
    </>
  );
}
