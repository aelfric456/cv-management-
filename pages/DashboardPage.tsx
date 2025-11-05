import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Header } from '../components/Header';
import { FileUpload } from '../components/FileUpload';
import { SkillsDisplay } from '../components/SkillsDisplay';
import { analyzeCvText, analyzeCvAgainstJobDescription } from '../services/geminiService';
import * as cvStoreService from '../services/cvStoreService';
import type { StoredCV } from '../types';
import { PlusCircle, FileText, Trash2, X, BrainCircuit, Bot, Sparkles, Search } from 'lucide-react';
import { MatchResultDisplay } from '../components/MatchResultDisplay';

interface DashboardPageProps {
  user: string;
  onLogout: () => void;
}

const DashboardPage: React.FC<DashboardPageProps> = ({ user, onLogout }) => {
  const [cvs, setCvs] = useState<StoredCV[]>([]);
  const [selectedCv, setSelectedCv] = useState<StoredCV | null>(null);
  const [view, setView] = useState<'list' | 'upload' | 'analyzing' | 'matching'>('list');
  const [error, setError] = useState<string | null>(null);
  const [jobDescription, setJobDescription] = useState('');
  const [isMatchActive, setIsMatchActive] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const allCvs = cvStoreService.getAllCvs(user);
    setCvs(allCvs);
    if (allCvs.length > 0) {
      setSelectedCv(allCvs[0]);
      setView('list');
    } else {
      setView('upload');
    }
  }, [user]);

  const filteredCvs = useMemo(() => {
    if (!searchTerm) {
      return cvs;
    }
    return cvs.filter(cv => 
      cv.skillData?.some(cat => 
        cat.skills.some(skill => 
          skill.toLowerCase().includes(searchTerm.toLowerCase())
        )
      )
    );
  }, [cvs, searchTerm]);

  const handleFileSelect = useCallback(async (file: File) => {
    setView('analyzing');
    setError(null);
    const reader = new FileReader();
    reader.onload = async (event) => {
      const text = event.target?.result as string;
      if (!text) {
        setError('File is empty or could not be read.');
        setView('upload');
        return;
      }
      try {
        const skills = await analyzeCvText(text);
        let newCv: StoredCV = {
          id: `${file.name}-${new Date().toISOString()}`,
          fileName: file.name,
          cvText: text,
          skillData: skills,
          analyzedDate: new Date().toLocaleDateString(),
        };
        cvStoreService.addCv(user, newCv);
        
        let updatedCvs = cvStoreService.getAllCvs(user);
        
        if (isMatchActive && jobDescription) {
            const matchResult = await analyzeCvAgainstJobDescription(newCv.cvText, jobDescription);
            const cvToUpdate = updatedCvs.find(cv => cv.id === newCv.id);
            if(cvToUpdate) {
                cvToUpdate.matchResult = matchResult;
                cvStoreService.updateCv(user, cvToUpdate);
                updatedCvs = cvStoreService.getAllCvs(user);
            }
            updatedCvs.sort((a, b) => (b.matchResult?.score ?? 0) - (a.matchResult?.score ?? 0));
            newCv = updatedCvs.find(cv => cv.id === newCv.id) || newCv;
        }

        setCvs(updatedCvs);
        setSelectedCv(newCv);
        setView('list');
      } catch (err) {
        console.error(err);
        setError('Failed to analyze CV. Please try again.');
        setView('upload');
      }
    };
    reader.onerror = () => {
      setError('Failed to read the file.');
      setView('upload');
    };
    reader.readAsText(file);
  }, [user, isMatchActive, jobDescription]);
  
  const handleDeleteCv = (e: React.MouseEvent, cvId: string) => {
    e.stopPropagation();
    cvStoreService.deleteCv(user, cvId);
    const updatedCvs = cvStoreService.getAllCvs(user);
    setCvs(updatedCvs);
    if(selectedCv?.id === cvId){
        const newSelected = updatedCvs.length > 0 ? updatedCvs[0] : null;
        setSelectedCv(newSelected);
        if (!newSelected) setView('upload');
    }
  }

  const handleMatchAnalysis = async () => {
    if (!jobDescription.trim()) {
        setError("Please enter a job description.");
        return;
    }
    setView('matching');
    setError(null);
    setIsMatchActive(true);

    const allCvs = cvStoreService.getAllCvs(user);

    const updatedCvs = await Promise.all(allCvs.map(async (cv) => {
        try {
            const matchResult = await analyzeCvAgainstJobDescription(cv.cvText, jobDescription);
            return { ...cv, matchResult };
        } catch (err) {
            console.error(`Failed to analyze ${cv.fileName}`, err);
            return { ...cv, matchResult: null };
        }
    }));

    updatedCvs.sort((a, b) => (b.matchResult?.score ?? 0) - (a.matchResult?.score ?? 0));
    
    // Persist the match results
    updatedCvs.forEach(cv => cvStoreService.updateCv(user, cv));

    setCvs(updatedCvs);
    setSelectedCv(updatedCvs.length > 0 ? updatedCvs[0] : null);
    setView('list');
  };

  const clearMatchAnalysis = () => {
    setIsMatchActive(false);
    setJobDescription('');
    const originalCvs = cvs.map(({ matchResult, ...rest }) => rest);
    originalCvs.forEach(cv => cvStoreService.updateCv(user, cv));

    setCvs(originalCvs);
    if(selectedCv) {
        const resetSelectedCv = originalCvs.find(cv => cv.id === selectedCv.id) || null;
        setSelectedCv(resetSelectedCv);
    }
  };

  const getScoreBadge = (score: number) => {
    if (score >= 80) return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
    if (score >= 60) return 'bg-sky-500/20 text-sky-400 border-sky-500/30';
    if (score >= 40) return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
    return 'bg-red-500/20 text-red-400 border-red-500/30';
  }

  const renderContent = () => {
    switch (view) {
      case 'analyzing':
      case 'matching':
        return (
          <div className="text-center p-8 flex flex-col items-center justify-center h-full">
            <div className="inline-block w-12 h-12 border-4 border-slate-600 border-t-sky-400 rounded-full animate-spin"></div>
            <p className="mt-4 text-slate-400 text-lg">
                {view === 'analyzing' ? 'Gemini is analyzing the CV...' : 'Gemini is matching CVs to the job description...'}
            </p>
            <p className="text-slate-500">
                {view === 'analyzing' ? 'This might take a moment.' : 'This may take some time depending on the number of candidates.'}
            </p>
          </div>
        );
      case 'upload':
        return (
          <div className="p-4 md:p-8">
            <h2 className="text-xl font-semibold text-slate-200 mb-4">Upload New CV</h2>
            <FileUpload onFileSelect={handleFileSelect} isLoading={false} />
            {error && (
                <div className="mt-4 p-3 bg-red-900/50 border border-red-700 text-red-300 rounded-lg text-sm text-center">
                    <p>{error}</p>
                </div>
            )}
          </div>
        );
      case 'list':
      default:
        if (!selectedCv) {
          return (
            <div className="flex flex-col items-center justify-center h-full text-center p-8">
              <BrainCircuit className="w-24 h-24 text-slate-700 mb-4" />
              <h2 className="text-2xl font-bold text-slate-400">No CV Selected</h2>
              <p className="text-slate-500 mt-2">Select a CV from the list or upload a new one to begin.</p>
            </div>
          )
        }
        return (
          <div className="p-4 md:p-6 lg:p-8">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold text-slate-100 truncate" title={selectedCv.fileName}>{selectedCv.fileName}</h2>
                <span className="text-sm text-slate-500 flex-shrink-0 ml-4">Analyzed: {selectedCv.analyzedDate}</span>
            </div>
            <div className="h-px bg-slate-700 mb-6"></div>
            
            {isMatchActive && selectedCv.matchResult && <MatchResultDisplay data={selectedCv.matchResult} />}
            
            <div className={isMatchActive && selectedCv.matchResult ? 'mt-8' : ''}>
                {isMatchActive && selectedCv.matchResult && <h3 className="text-lg font-semibold text-slate-300 mb-4">Original Skill Analysis</h3>}
                {selectedCv.skillData ? (
                <SkillsDisplay data={selectedCv.skillData} />
                ) : (
                    <div className="text-center p-8 bg-slate-800 rounded-lg border border-slate-700">
                        <p className="text-slate-400">Could not extract skills for this CV.</p>
                    </div>
                )}
            </div>
          </div>
        );
    }
  };

  return (
    <div className="flex flex-col h-screen">
      <Header user={user} onLogout={onLogout} />
      <div className="flex-grow flex overflow-hidden">
        <aside className="w-1/3 max-w-sm flex-shrink-0 bg-slate-900/70 border-r border-slate-800 flex flex-col">
          <div className="p-4 border-b border-slate-800 flex justify-between items-center">
            <h2 className="text-lg font-semibold text-slate-200">Candidates</h2>
            <button 
                onClick={() => { setView('upload'); setSelectedCv(null); }}
                className="flex items-center gap-2 px-3 py-1.5 bg-sky-600/20 hover:bg-sky-600/40 rounded-md text-sky-300 font-semibold text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-sky-500"
                aria-label="Upload New CV"
            >
              <PlusCircle className="w-4 h-4" />
              <span>New</span>
            </button>
          </div>

          <div className="p-4 border-b border-slate-800">
             <h2 className="text-lg font-semibold text-slate-200 mb-3 flex items-center gap-2">
                <Bot className="w-5 h-5 text-sky-400" />
                Job Match Analysis
             </h2>
             <textarea 
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste job description here..."
                rows={5}
                className="w-full text-sm p-2 bg-slate-900 border border-slate-700 rounded-md text-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 transition"
                disabled={view === 'matching'}
             />
             <div className="flex items-center gap-2 mt-3">
                <button
                    onClick={handleMatchAnalysis}
                    disabled={!jobDescription || view === 'matching' || cvs.length === 0}
                    className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-sky-600 hover:bg-sky-500 disabled:bg-sky-800 disabled:text-slate-400 disabled:cursor-not-allowed rounded-md text-white font-semibold text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-sky-500"
                >
                   <Sparkles className="w-4 h-4" />
                   <span>{view === 'matching' ? 'Matching...' : 'Match CVs'}</span>
                </button>
                {isMatchActive && (
                    <button onClick={clearMatchAnalysis} className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-md" aria-label="Clear Match">
                        <X className="w-5 h-5" />
                    </button>
                )}
             </div>
          </div>
          
          <div className="p-4 border-b border-slate-800">
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                <input
                    type="text"
                    placeholder="Search by skill..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-md pl-10 pr-4 py-2 text-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
            </div>
          </div>


          <div className="flex-grow overflow-y-auto">
            {filteredCvs.length > 0 ? (
                <ul>
                {filteredCvs.map(cv => (
                    <li key={cv.id}>
                    <button 
                        onClick={() => {setSelectedCv(cv); setView('list');}}
                        className={`w-full text-left p-4 flex justify-between items-center gap-2 border-b border-slate-800 transition-colors ${selectedCv?.id === cv.id ? 'bg-sky-900/50' : 'hover:bg-slate-800/50'}`}
                    >
                        <div className="flex items-start gap-3 flex-grow min-w-0">
                            <FileText className={`w-5 h-5 mt-1 flex-shrink-0 ${selectedCv?.id === cv.id ? 'text-sky-400' : 'text-slate-500'}`} />
                            <div className="flex-grow min-w-0">
                                <p className={`font-semibold truncate ${selectedCv?.id === cv.id ? 'text-white' : 'text-slate-300'}`}>{cv.fileName}</p>
                                <p className="text-xs text-slate-500">Analyzed: {cv.analyzedDate}</p>
                            </div>
                        </div>
                        {isMatchActive && cv.matchResult && (
                            <div className={`ml-2 px-2.5 py-1 text-sm font-bold rounded-full border flex-shrink-0 ${getScoreBadge(cv.matchResult.score)}`}>
                                {cv.matchResult.score}
                            </div>
                        )}
                        <button onClick={(e) => handleDeleteCv(e, cv.id)} className="p-1 rounded-md text-slate-500 hover:text-red-400 hover:bg-slate-700/50 flex-shrink-0" aria-label={`Delete ${cv.fileName}`}>
                            <Trash2 className="w-4 h-4" />
                        </button>
                    </button>
                    </li>
                ))}
                </ul>
            ) : view !== 'analyzing' && view !== 'matching' && (
                <div className="text-center p-8 text-slate-500">
                    <p>{searchTerm ? 'No candidates match your search.' : 'No CVs uploaded yet.'}</p>
                    <p className="text-sm mt-1">{searchTerm ? 'Try a different skill.' : 'Click "New" to start.'}</p>
                </div>
            )}
          </div>
        </aside>
        <main className="flex-grow bg-slate-800/50 overflow-y-auto">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

export default DashboardPage;