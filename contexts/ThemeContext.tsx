import React, { createContext, useState, useMemo, ReactNode, useEffect } from 'react';
import { Theme, ThemeContextType } from '../types';

export const themes: Theme[] = [
  {
    name: 'Nebula',
    key: 'black-purple',
    colors: {
      bg: 'bg-gray-900',
      text: 'text-gray-200',
      primary: 'bg-purple-600 hover:bg-purple-700',
      primaryText: 'text-white',
      accent: 'text-purple-400',
      cardBg: 'bg-gray-800/50 backdrop-blur-sm',
      border: 'border-gray-700',
      inputBg: 'bg-gray-900/70',
      inputText: 'text-white',
      mutedText: 'text-gray-400',
    },
    samples: ['#111827', '#8B5CF6'],
  },
  {
    name: 'Forest',
    key: 'black-green',
    colors: {
      bg: 'bg-gray-900',
      text: 'text-gray-200',
      primary: 'bg-green-600 hover:bg-green-700',
      primaryText: 'text-white',
      accent: 'text-green-400',
      cardBg: 'bg-gray-800/50 backdrop-blur-sm',
      border: 'border-gray-700',
      inputBg: 'bg-gray-900/70',
      inputText: 'text-white',
      mutedText: 'text-gray-400',
    },
    samples: ['#111827', '#10B981'],
  },
   {
    name: 'Starlight',
    key: 'dark-mode',
    colors: {
      bg: 'bg-black',
      text: 'text-gray-200',
      primary: 'bg-blue-600 hover:bg-blue-700',
      primaryText: 'text-white',
      accent: 'text-blue-400',
      cardBg: 'bg-gray-900/50 backdrop-blur-sm',
      border: 'border-gray-700/50',
      inputBg: 'bg-black/70',
      inputText: 'text-white',
      mutedText: 'text-gray-400',
    },
    samples: ['#000000', '#2563EB'],
  },
  {
    name: 'Daybreak',
    key: 'white-purple',
    colors: {
      bg: 'bg-gray-50',
      text: 'text-gray-800',
      primary: 'bg-purple-600 hover:bg-purple-700',
      primaryText: 'text-white',
      accent: 'text-purple-600',
      cardBg: 'bg-white/50 backdrop-blur-sm',
      border: 'border-gray-200',
      inputBg: 'bg-white',
      inputText: 'text-black',
      mutedText: 'text-gray-500',
    },
    samples: ['#F9FAFB', '#8B5CF6'],
  },
];


export const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<Theme>(themes[2]); // Default to Starlight

  useEffect(() => {
    // Apply background to the html element for full-page effect
    const html = document.documentElement;
    html.className = theme.colors.bg;
  }, [theme]);

  const value = useMemo(() => ({ theme, setTheme }), [theme]);

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};