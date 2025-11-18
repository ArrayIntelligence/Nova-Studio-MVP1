import React, { createContext, useState, ReactNode } from 'react';
import { TrendTask } from '../types';

interface TrendModuleState {
  task: TrendTask;
  setTask: (task: TrendTask) => void;
  prompt: string;
  setPrompt: (prompt: string) => void;
  imageFile: File | null;
  setImageFile: (file: File | null) => void;
  result: any | null;
  setResult: (result: any | null) => void;
  resultTitle: string;
  setResultTitle: (title: string) => void;
}

export const TrendModuleContext = createContext<TrendModuleState | undefined>(undefined);

export const TrendModuleProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [task, setTask] = useState<TrendTask>(TrendTask.DiscussEvents);
  const [prompt, setPrompt] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [result, setResult] = useState<any | null>(null);
  const [resultTitle, setResultTitle] = useState('');

  const value = {
    task,
    setTask,
    prompt,
    setPrompt,
    imageFile,
    setImageFile,
    result,
    setResult,
    resultTitle,
    setResultTitle,
  };

  return (
    <TrendModuleContext.Provider value={value}>
      {children}
    </TrendModuleContext.Provider>
  );
};
