import React, { useContext } from 'react';
import { useLocation } from 'react-router-dom';
import ThemeSelector from './ThemeSelector';
import SparkleIcon, { IconGradient } from './icons/SparkleIcon';
import { ThemeContext } from '../contexts/ThemeContext';
import InteractiveGuideBar from './InteractiveGuideBar';
import { InteractiveGuideContext } from '../contexts/InteractiveGuideContext';

const Header: React.FC = () => {
  const themeContext = useContext(ThemeContext);
  const guideContext = useContext(InteractiveGuideContext);
  const location = useLocation();

  if (!themeContext || !guideContext) return null;
  const { theme } = themeContext;
  const { openGuide } = guideContext;
  
  const isDashboard = location.pathname === '/dashboard';

  return (
    <>
      <header className={`sticky top-0 z-50 p-4 border-b ${theme.colors.border} bg-clip-padding backdrop-filter backdrop-blur-xl bg-opacity-60`}>
        <IconGradient id="sparkle-gradient" />
        <div className="container mx-auto grid grid-cols-3 items-center">
          <div className="flex justify-start">
              <div className="flex items-center space-x-3">
                <SparkleIcon className={`w-8 h-8 ${theme.colors.accent}`} style={{ stroke: `url(#sparkle-gradient)`}} />
                <h1 className={`text-2xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-br from-white to-gray-400`}>
                  Nova Studio
                </h1>
              </div>
          </div>
          <div className="flex justify-center">
             <button
                onClick={openGuide}
                disabled={!isDashboard}
                title={!isDashboard ? "Navigate to the Dashboard to use the guide" : "Open Interactive Guide"}
                className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${theme.colors.text} bg-black/20 border ${theme.colors.border} hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-black/50 focus:ring-white/30 ${!isDashboard ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              Interactive Guide
            </button>
          </div>
          <div className="flex justify-end">
            <ThemeSelector />
          </div>
        </div>
      </header>
      <InteractiveGuideBar />
    </>
  );
};

export default Header;
