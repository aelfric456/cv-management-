import React from 'react';
import type { MatchResult } from '../types';
import { CheckCircle2, XCircle, Star, X } from 'lucide-react';

interface MatchResultDisplayProps {
  data: MatchResult;
}

const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-emerald-400';
    if (score >= 60) return 'text-sky-400';
    if (score >= 40) return 'text-yellow-400';
    return 'text-red-400';
}

export const MatchResultDisplay: React.FC<MatchResultDisplayProps> = ({ data }) => {
  return (
    <div className="space-y-6">
        <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6 shadow-lg text-center">
            <h3 className="text-lg font-bold text-slate-100 mb-2">
                Match Score
            </h3>
            <p className={`text-6xl font-bold ${getScoreColor(data.score)}`}>{data.score}<span className="text-3xl text-slate-500">/100</span></p>
            <p className="text-slate-400 mt-4 max-w-2xl mx-auto">{data.rationale}</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-5 shadow-lg">
                 <h3 className="flex items-center gap-2 text-lg font-bold text-emerald-400 mb-4 border-b border-slate-700 pb-2">
                    <CheckCircle2 className="w-6 h-6" />
                    Matching Skills
                </h3>
                {data.matchingSkills.length > 0 ? (
                    <ul className="space-y-2">
                        {data.matchingSkills.map(skill => (
                            <li key={skill} className="flex items-start gap-3">
                                <Star className="w-4 h-4 text-yellow-400 mt-1 flex-shrink-0"/>
                                <span className="text-slate-300">{skill}</span>
                            </li>
                        ))}
                    </ul>
                ) : <p className="text-slate-500">No matching skills identified.</p>}
            </div>
            <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-5 shadow-lg">
                <h3 className="flex items-center gap-2 text-lg font-bold text-red-400 mb-4 border-b border-slate-700 pb-2">
                    <XCircle className="w-6 h-6" />
                    Missing Skills
                </h3>
                {data.missingSkills.length > 0 ? (
                    <ul className="space-y-2">
                        {data.missingSkills.map(skill => (
                            <li key={skill} className="flex items-start gap-3">
                                <X className="w-4 h-4 text-slate-500 mt-1 flex-shrink-0"/>
                                <span className="text-slate-300">{skill}</span>
                            </li>
                        ))}
                    </ul>
                ) : <p className="text-slate-500">No missing skills identified.</p>}
            </div>
        </div>
    </div>
  );
};
