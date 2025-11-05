
import React, { useState, useCallback } from 'react';
import { UploadCloud } from 'lucide-react';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  isLoading: boolean;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect, isLoading }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFileSelect(e.target.files[0]);
    }
  };

  const handleDragEnter = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFileSelect(e.dataTransfer.files[0]);
    }
  }, [onFileSelect]);

  const dropzoneClass = `flex flex-col items-center justify-center p-8 md:p-12 border-2 border-dashed rounded-lg cursor-pointer transition-colors duration-300 ${
    isDragging ? 'border-sky-400 bg-sky-900/20' : 'border-slate-600 hover:border-slate-500 hover:bg-slate-800/50'
  }`;

  return (
    <div className="w-full max-w-2xl mx-auto my-8">
      <label
        htmlFor="file-upload"
        className={dropzoneClass}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        <UploadCloud className={`w-16 h-16 mb-4 transition-colors ${isDragging ? 'text-sky-400' : 'text-slate-500'}`} />
        <h3 className="text-xl font-semibold text-slate-200">
          Drop your CV here
        </h3>
        <p className="text-slate-400 mt-1">or click to browse</p>
        <p className="text-xs text-slate-500 mt-4">
          Supports plain text files (.txt, .md)
        </p>
        <input
          id="file-upload"
          type="file"
          className="hidden"
          onChange={handleFileChange}
          accept=".txt,.md,text/plain"
          disabled={isLoading}
        />
      </label>
    </div>
  );
};
