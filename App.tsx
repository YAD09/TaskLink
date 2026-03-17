
import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Suspense, lazy } from 'react';
import { Layout } from './components/Layout';
import { Loader2 } from 'lucide-react';
import { DeadlineExtensionModal } from './components/DeadlineExtensionModal';

// Lazy-loaded routes
const Auth = lazy(() => import('./pages/Auth').then(m => ({ default: m.Auth })));
const Dashboard = lazy(() => import('./pages/Dashboard').then(m => ({ default: m.Dashboard })));
const TaskFeed = lazy(() => import('./pages/TaskFeed').then(m => ({ default: m.TaskFeed })));
const PostTask = lazy(() => import('./pages/PostTask').then(m => ({ default: m.PostTask })));
const TaskDetail = lazy(() => import('./pages/TaskDetail').then(m => ({ default: m.TaskDetail })));
const Wallet = lazy(() => import('./pages/Wallet').then(m => ({ default: m.Wallet })));
const Admin = lazy(() => import('./pages/Admin').then(m => ({ default: m.Admin })));
const Profile = lazy(() => import('./pages/Profile').then(m => ({ default: m.Profile })));
const CompleteProfile = lazy(() => import('./pages/CompleteProfile').then(m => ({ default: m.CompleteProfile })));
const PublicProfile = lazy(() => import('./pages/PublicProfile').then(m => ({ default: m.PublicProfile })));
const Notifications = lazy(() => import('./pages/Notifications').then(m => ({ default: m.Notifications })));
const Home = lazy(() => import('./pages/Home').then(m => ({ default: m.Home })));
const Safety = lazy(() => import('./pages/Safety').then(m => ({ default: m.Safety })));
const Terms = lazy(() => import('./pages/Terms').then(m => ({ default: m.Terms })));
const Privacy = lazy(() => import('./pages/Privacy').then(m => ({ default: m.Privacy })));
const Academy = lazy(() => import('./pages/Academy').then(m => ({ default: m.Academy })));
const Leaderboard = lazy(() => import('./pages/Leaderboard').then(m => ({ default: m.Leaderboard })));
import { User, Task, Notification, TaskStatus } from './types';
import { API, getErrorMessage } from './services/api';

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [extendModalTask, setExtendModalTask] = useState<Task | null>(null);

  // Dark Mode State
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('theme');
      if (saved) return saved === 'dark';
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  // Apply Dark Mode
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  const toggleTheme = () => setDarkMode(!darkMode);

  // Initialize
  useEffect(() => {
    checkSession();
  }, []);

  const checkSession = async () => {
    try {
      const currentUser = await API.auth.getCurrentUser();
      if (currentUser) {
        setUser(currentUser);
        loadData(currentUser.id);

        // Redirect to complete-profile for OAuth users who haven't filled bio yet
        if (!currentUser.bio) {
          window.location.href = '/#/complete-profile';
        }
      }
    } catch (e) {
      console.error("Session check error:", getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  const loadData = async (userId: string) => {
    const taskData = await API.tasks.list();
    setTasks(taskData);
    const notifData = await API.notifications.fetchReal(userId);
    setNotifications(notifData);

    // Check for expired tasks and create notifications
    await API.tasks.checkExpiredTasks(userId);
    // Check for overnight logic
    await API.tasks.checkOvernightExpiry(userId);

    // Refresh user profile to keep balance in sync
    const updatedUser = await API.auth.getCurrentUser();
    if (updatedUser) setUser(updatedUser);
  };

  // Poll for updates (Simulation of Realtime Subscription) AND Cross-tab sync
  useEffect(() => {
    if (!user) return;

    // 1. Polling fallback
    const interval = setInterval(() => {
      loadData(user.id);
    }, 5000);

    // 2. Real-time Cross-tab Sync
    const handleStorageChange = () => {
      loadData(user.id);
    };

    window.addEventListener('storage', handleStorageChange);

    return () => {
      clearInterval(interval);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [user]);

  const handleLogin = (newUser: User, rememberMe: boolean) => {
    setUser(newUser);
    loadData(newUser.id);

    // Only redirect to complete-profile if bio is missing (first-time user)
    if (!newUser.bio) {
      window.location.href = '/#/complete-profile';
    } else {
      window.location.href = '/#/dashboard';
    }
  };

  const handleLogout = async () => {
    await API.auth.logout();
    setUser(null);
    window.location.href = '/#/auth'; // Redirect to login page
  };

  const handlePostTask = async (newTask: Task) => {
    if (!user) return;
    try {
      await API.tasks.create(newTask, user);
      // Optimistic update
      setUser({ ...user, balance: user.balance - newTask.budget, escrowBalance: user.escrowBalance + newTask.budget });
      loadData(user.id);
    } catch (e: any) {
      alert(getErrorMessage(e));
    }
  };

  const handleUpdateTask = async (updatedTask: Task) => {
    if (!user) return;
    try {
      // Check if it's an offer being made (simple heuristic: offers count increased)
      const oldTask = tasks.find(t => t.id === updatedTask.id);

      if (oldTask && updatedTask.offers.length > oldTask.offers.length) {
        const newOffer = updatedTask.offers[updatedTask.offers.length - 1];
        const dbOffer = await API.tasks.addOffer(newOffer);
        // Replace temp offer in current task lists if needed
      } else if (updatedTask.status !== TaskStatus.CANCELLED) {
        // Only call update if it's NOT a cancellation (cancel already handled its own DB logic)
        await API.tasks.update(updatedTask, user);
      }
      // Always reload data after update to ensure sync
      await loadData(user.id);
    } catch (e: any) {
      console.error("Task update failed", e);
      // Re-throw so component can handle it if needed
      throw e;
    }
  };

  const handleUpdateUser = async (updatedUser: User) => {
    await API.auth.updateProfile(updatedUser);
    setUser(updatedUser);
  };

  const handleMarkRead = async (id: string) => {
    await API.notifications.markAsRead(id);
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
  };

  const handleMarkAllRead = async () => {
    if (user) {
      await API.notifications.markAllRead(user.id);
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    }
  };

  const handleExtendDeadline = async (taskId: string, newDeadline: string) => {
    await API.tasks.extendDeadline(taskId, newDeadline);
    if (user) await loadData(user.id);
  };

  const handleRefreshUser = async () => {
    if (!user) return;
    const freshUser = await API.auth.getCurrentUser();
    if (freshUser) setUser(freshUser);
  };

  const handleCancelExpiredTask = async (taskId: string) => {
    if (!user) return;
    await API.tasks.cancel(taskId, user);
    await loadData(user.id);
  };

  const handleOpenExtendModal = (taskId: string) => {
    const task = tasks.find(t => t.id === taskId);
    if (task) setExtendModalTask(task);
  };

  if (loading) return <div className="flex items-center justify-center h-screen bg-slate-50 dark:bg-slate-950 text-slate-500 dark:text-slate-400 font-medium">Loading TaskLink...</div>;

  return (
    <Router>
      <Suspense fallback={<div className="flex items-center justify-center h-screen bg-slate-50 dark:bg-slate-950 text-slate-500"><Loader2 className="w-8 h-8 animate-spin text-primary-500" /></div>}>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home user={user} darkMode={darkMode} toggleTheme={toggleTheme} />} />
          <Route path="/safety" element={<Safety />} />
          <Route path="/academy" element={<Academy />} />
          <Route path="/leaderboard" element={<Leaderboard />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/auth" element={!user ? <Auth onLogin={handleLogin} darkMode={darkMode} toggleTheme={toggleTheme} /> : <Navigate to="/dashboard" />} />

          {/* Protected Routes (Wrapped in Layout) */}
          <Route element={
            user ? (
              <Layout
                user={user}
                tasks={tasks}
                notifications={notifications}
                onLogout={handleLogout}
                darkMode={darkMode}
                toggleTheme={toggleTheme}
              >
                {/* This empty outlet handles nested routes if we used standard RR6 structure, 
                       but here we just wrap individual components for simplicity in migration */}
                <></>
              </Layout>
            ) : <Navigate to="/auth" />
          }>
            {/* We manually wrap children in Layout logic via route composition or render prop pattern if strictly needed, 
                but simpler here: just check user state inside map */}
          </Route>
        </Routes>
      </Suspense>

      {/* Active User Routes with Sidebar Layout */}
      {user && (
        <Suspense fallback={<div className="flex items-center justify-center h-screen bg-slate-50 dark:bg-slate-950 text-slate-500"><Loader2 className="w-8 h-8 animate-spin text-primary-500" /></div>}>
          <Routes>
            <Route path="/dashboard" element={<Layout user={user} tasks={tasks} notifications={notifications} onLogout={handleLogout} darkMode={darkMode} toggleTheme={toggleTheme}><Dashboard user={user} tasks={tasks} /></Layout>} />
            <Route path="/tasks" element={<Layout user={user} tasks={tasks} notifications={notifications} onLogout={handleLogout} darkMode={darkMode} toggleTheme={toggleTheme}><TaskFeed tasks={tasks} /></Layout>} />
            <Route path="/tasks/:id" element={<Layout user={user} tasks={tasks} notifications={notifications} onLogout={handleLogout} darkMode={darkMode} toggleTheme={toggleTheme}><TaskDetail tasks={tasks} user={user} onUpdateTask={handleUpdateTask} onRefreshUser={handleRefreshUser} /></Layout>} />
            <Route path="/post" element={<Layout user={user} tasks={tasks} notifications={notifications} onLogout={handleLogout} darkMode={darkMode} toggleTheme={toggleTheme}><PostTask user={user} onPost={handlePostTask} /></Layout>} />

            <Route path="/wallet" element={<Layout user={user} tasks={tasks} notifications={notifications} onLogout={handleLogout} darkMode={darkMode} toggleTheme={toggleTheme}><Wallet user={user} onUpdateUser={handleUpdateUser} /></Layout>} />
            <Route path="/profile" element={<Layout user={user} tasks={tasks} notifications={notifications} onLogout={handleLogout} darkMode={darkMode} toggleTheme={toggleTheme}><Profile user={user} onUpdateProfile={handleUpdateUser} /></Layout>} />
            <Route path="/complete-profile" element={<CompleteProfile user={user} onUpdateUser={handleUpdateUser} />} />
            <Route path="/u/:userId" element={<Layout user={user} tasks={tasks} notifications={notifications} onLogout={handleLogout} darkMode={darkMode} toggleTheme={toggleTheme}><PublicProfile /></Layout>} />
            <Route path="/notifications" element={<Layout user={user} tasks={tasks} notifications={notifications} onLogout={handleLogout} darkMode={darkMode} toggleTheme={toggleTheme}><Notifications notifications={notifications} onMarkAllRead={handleMarkAllRead} onMarkRead={handleMarkRead} onExtendDeadline={handleOpenExtendModal} /></Layout>} />
            <Route path="/admin" element={user?.role === 'ADMIN' ? <Layout user={user} tasks={tasks} notifications={notifications} onLogout={handleLogout} darkMode={darkMode} toggleTheme={toggleTheme}><Admin /></Layout> : <Navigate to="/" />} />
          </Routes>
        </Suspense>
      )}

      {/* Deadline Extension Modal */}
      {extendModalTask && (
        <DeadlineExtensionModal
          task={extendModalTask}
          onExtend={handleExtendDeadline}
          onCancel={handleCancelExpiredTask}
          onClose={() => setExtendModalTask(null)}
        />
      )}
    </Router>
  );
}

export default App;
