import React, { useState, useEffect, useCallback } from 'react';
import { getCurrentUser, logout } from './services/authService';
import AuthPage from './pages/AuthPage';
import DashboardPage from './pages/DashboardPage';

const App: React.FC = () => {
  const [user, setUser] = useState<string | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    try {
      const currentUser = getCurrentUser();
      setUser(currentUser);
    } catch (error) {
      console.error("Error reading session storage:", error);
      setUser(null);
    } finally {
      setIsInitializing(false);
    }
  }, []);

  const handleLogin = useCallback(() => {
    setUser(getCurrentUser());
  }, []);

  const handleLogout = useCallback(() => {
    logout();
    setUser(null);
  }, []);

  if (isInitializing) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-slate-600 border-t-sky-400 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 font-sans">
      {user ? (
        <DashboardPage user={user} onLogout={handleLogout} />
      ) : (
        <AuthPage onAuthSuccess={handleLogin} />
      )}
    </div>
  );
};

export default App;
