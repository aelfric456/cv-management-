import React, { useState } from 'react';
import { BotMessageSquare, LogIn, UserPlus } from 'lucide-react';
import { login, register } from '../services/authService';
import { Loader } from '../components/Loader';
import { PrivacyModal } from '../components/PrivacyModal';

interface AuthPageProps {
  onAuthSuccess: () => void;
}

const AuthPage: React.FC<AuthPageProps> = ({ onAuthSuccess }) => {
  const [isLoginView, setIsLoginView] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPrivacyModalOpen, setIsPrivacyModalOpen] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) {
      setError("Username and password are required.");
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      if (isLoginView) {
        await login(username, password);
      } else {
        await register(username, password);
        // Automatically log in after successful registration
        await login(username, password);
      }
      onAuthSuccess();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <div className="flex flex-col justify-center items-center min-h-screen px-4">
          <div className="text-center mb-8">
              <div className="inline-flex items-center gap-3 mb-2">
                  <BotMessageSquare className="w-10 h-10 text-sky-400"/>
                  <h1 className="text-4xl font-bold text-slate-100 tracking-tight">
                      AI CV Skill Analyzer
                  </h1>
              </div>
              <p className="text-slate-400">Login or register to manage your candidate pool.</p>
          </div>

        <div className="w-full max-w-sm bg-slate-800 p-8 rounded-lg shadow-2xl border border-slate-700">
          <h2 className="text-2xl font-bold text-center text-slate-100 mb-6">
            {isLoginView ? 'Hiring Manager Login' : 'Create Account'}
          </h2>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-slate-400 mb-2">Username</label>
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                required
                autoComplete="username"
              />
            </div>
            <div>
              <label htmlFor="password" aria-label="Password" className="block text-sm font-medium text-slate-400 mb-2">Password</label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                required
                autoComplete={isLoginView ? "current-password" : "new-password"}
              />
            </div>
            
            {error && <p className="text-sm text-red-400 text-center">{error}</p>}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex justify-center items-center gap-2 py-2 px-4 bg-sky-600 hover:bg-sky-500 disabled:bg-sky-800 disabled:cursor-not-allowed rounded-md text-white font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-sky-500"
            >
              {isLoading ? <Loader /> : (isLoginView ? <LogIn className="w-5 h-5"/> : <UserPlus className="w-5 h-5" />)}
              <span>{isLoading ? 'Processing...' : (isLoginView ? 'Login' : 'Register & Login')}</span>
            </button>
          </form>

          <p className="text-center text-sm text-slate-400 mt-6">
            {isLoginView ? "Don't have an account? " : "Already have an account? "}
            <button
              onClick={() => {
                setIsLoginView(!isLoginView);
                setError(null);
              }}
              className="font-medium text-sky-400 hover:text-sky-300"
            >
              {isLoginView ? 'Register here' : 'Login here'}
            </button>
          </p>
        </div>

        <footer className="text-center mt-8">
            <button
                onClick={() => setIsPrivacyModalOpen(true)}
                className="text-sm text-slate-500 hover:text-slate-400 underline"
            >
                Privacy Policy
            </button>
        </footer>
      </div>
      <PrivacyModal isOpen={isPrivacyModalOpen} onClose={() => setIsPrivacyModalOpen(false)} />
    </>
  );
};

export default AuthPage;