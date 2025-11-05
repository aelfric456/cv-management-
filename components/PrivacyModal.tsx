import React from 'react';
import { Shield, X } from 'lucide-react';

interface PrivacyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PrivacyModal: React.FC<PrivacyModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) {
    return null;
  }

  return (
    <div 
        className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4"
        onClick={onClose}
        aria-modal="true"
        role="dialog"
    >
      <div 
        className="bg-slate-800 border border-slate-700 rounded-lg shadow-xl max-w-2xl w-full p-6 md:p-8 relative transform transition-all"
        onClick={e => e.stopPropagation()}
      >
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-500 hover:text-slate-200"
          aria-label="Close privacy policy"
        >
          <X className="w-6 h-6" />
        </button>
        
        <div className="flex items-center gap-3 mb-4">
            <Shield className="w-8 h-8 text-sky-400" />
            <h2 className="text-2xl font-bold text-slate-100">Privacy Policy</h2>
        </div>

        <div className="space-y-4 text-slate-300 max-h-[70vh] overflow-y-auto pr-4">
          <p>
            Your privacy is critically important to us. This policy outlines how your data is handled within the AI CV Skill Analyzer application.
          </p>
          
          <div>
            <h3 className="font-semibold text-slate-100 text-lg mb-1">1. Data Storage</h3>
            <p className="text-slate-400">
              All data you provide, including your username, password credentials, and uploaded CV files, is stored exclusively in your web browser's <strong className="text-sky-300">Local Storage and Session Storage</strong>. No data is ever sent to or stored on a central server.
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-slate-100 text-lg mb-1">2. Data Isolation</h3>
            <p className="text-slate-400">
              Each user account is completely isolated. The application creates a unique storage space for each username. This means a user logged in with one account <strong className="text-sky-300">cannot</strong> access, view, or even know about the data belonging to another user. Your candidate pool is visible only to you when you are logged in.
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-slate-100 text-lg mb-1">3. AI Processing</h3>
            <p className="text-slate-400">
              When you request a skill analysis or job match, the text content of the relevant CV is sent to the Google Gemini API for processing. This data is used solely for the purpose of generating the analysis and is subject to Google's API privacy policies. The original files and your personal account information are not sent.
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-slate-100 text-lg mb-1">4. Data Deletion</h3>
            <p className="text-slate-400">
              You have full control over your data. Deleting a CV removes it permanently from your browser's storage. Clearing your browser's cache and site data will erase all information associated with this application, including all user accounts and CVs stored on your device.
            </p>
          </div>
        </div>
        
        <div className="mt-6 text-right">
            <button 
                onClick={onClose}
                className="px-4 py-2 bg-sky-600 hover:bg-sky-500 rounded-md text-white font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-sky-500"
            >
                Understood
            </button>
        </div>

      </div>
    </div>
  );
};
