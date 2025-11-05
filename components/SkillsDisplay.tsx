
import React from 'react';
import type { SkillCategory } from '../types';

interface SkillsDisplayProps {
  data: SkillCategory[];
}

export const SkillsDisplay: React.FC<SkillsDisplayProps> = ({ data }) => {
  if (!data || data.length === 0) {
    return (
      <div className="text-center p-8 bg-slate-800 rounded-lg border border-slate-700">
        <p className="text-slate-400">No skills were extracted from the document.</p>
      </div>
    );
  }

  const colors = [
    'bg-sky-900/50 text-sky-300 border-sky-700/50',
    'bg-teal-900/50 text-teal-300 border-teal-700/50',
    'bg-indigo-900/50 text-indigo-300 border-indigo-700/50',
    'bg-purple-900/50 text-purple-300 border-purple-700/50',
    'bg-pink-900/50 text-pink-300 border-pink-700/50',
    'bg-emerald-900/50 text-emerald-300 border-emerald-700/50',
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {data.map((category, index) => (
        <div 
          key={category.category} 
          className="bg-slate-800/50 border border-slate-700 rounded-xl p-5 shadow-lg flex flex-col"
          style={{ animation: `fadeInUp 0.5s ease-out ${index * 0.1}s forwards`, opacity: 0 }}
        >
          <h3 className="text-lg font-bold text-slate-100 mb-4 border-b border-slate-700 pb-2">
            {category.category}
          </h3>
          <div className="flex flex-wrap gap-2">
            {category.skills.map((skill) => (
              <span
                key={skill}
                className={`px-3 py-1 text-sm font-medium rounded-full border ${colors[index % colors.length]}`}
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      ))}
      <style>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
};
