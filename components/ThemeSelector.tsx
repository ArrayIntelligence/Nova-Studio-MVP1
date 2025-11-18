import React, { useState, useContext, useRef, useEffect } from 'react';
import { ThemeContext, themes } from '../contexts/ThemeContext';
import ChevronDownIcon from './icons/ChevronDownIcon';
import { Theme } from '../types';

const ThemeSelector: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const context = useContext(ThemeContext);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!context) return null;

  const { theme, setTheme } = context;

  const handleSelect = (selectedTheme: Theme) => {
    setTheme(selectedTheme);
    setIsOpen(false);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center justify-between w-44 px-3 py-2 text-sm font-medium rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-black/50 focus:ring-white/30 transition-all duration-200 ${theme.colors.cardBg} ${theme.colors.text} ${theme.colors.border} border hover:border-gray-500/50`}
      >
        <span className="flex items-center">
          <span className="flex items-center mr-2">
            {theme.samples.map((color, index) => (
              <span
                key={index}
                className="w-4 h-4 rounded-full border-2 border-white/20"
                style={{ backgroundColor: color, marginLeft: index > 0 ? '-0.5rem' : '0' }}
              ></span>
            ))}
          </span>
          {theme.name}
        </span>
        <ChevronDownIcon className={`w-5 h-5 transition-transform ${isOpen ? 'transform rotate-180' : ''}`} />
      </button>
      {isOpen && (
        <div className={`absolute right-0 w-44 mt-2 origin-top-right rounded-lg shadow-2xl ring-1 ring-black ring-opacity-20 z-10 ${theme.colors.cardBg} ${theme.colors.border} border overflow-hidden`}>
          <div className="py-1" role="menu" aria-orientation="vertical">
            {themes.map((item) => (
              <button
                key={item.key}
                onClick={() => handleSelect(item)}
                className={`flex items-center w-full px-3 py-2 text-sm text-left transition-colors duration-150 hover:bg-white/10 ${theme.colors.text}`}
                role="menuitem"
              >
                <span className="flex items-center mr-3">
                  {item.samples.map((color, index) => (
                    <span
                      key={index}
                      className="w-4 h-4 rounded-full border-2 border-white/20"
                      style={{ backgroundColor: color, marginLeft: index > 0 ? '-0.5rem' : '0' }}
                    ></span>
                  ))}
                </span>
                {item.name}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ThemeSelector;