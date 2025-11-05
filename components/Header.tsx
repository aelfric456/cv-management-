import React from 'react';
import { BotMessageSquare, LogOut, User } from 'lucide-react';

interface HeaderProps {
    user?: string | null;
    onLogout?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ user, onLogout }) => {
  return (
    <header className="bg-slate-900/50 backdrop-blur-sm border-b border-slate-800 sticky top-0 z-10">
      <div className="container mx-auto px-4 md:px-8 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
            <BotMessageSquare className="w-8 h-8 text-sky-400"/>
            <h1 className="text-xl md:text-2xl font-bold text-slate-100 tracking-tight">
              AI CV Skill Analyzer
            </h1>
        </div>
        {user && (
            <div className="flex items-center gap-4">
                <div className="hidden sm:flex items-center gap-2 text-sm text-slate-400">
                    <User className="w-4 h-4 text-slate-500" />
                    <span>{user}</span>
                </div>
                <button 
                    onClick={onLogout}
                    className="flex items-center gap-2 px-3 py-2 bg-slate-800 hover:bg-slate-700 rounded-md text-slate-300 hover:text-white font-semibold text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-slate-500"
                    aria-label="Logout"
                >
                    <LogOut className="w-4 h-4" />
                    <span className="hidden sm:inline">Logout</span>
                </button>
            </div>
        )}
      </div>
    </header>
  );
};
