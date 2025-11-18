import React from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';
import DashboardPage from './pages/DashboardPage';
import DiscussionPage from './pages/DiscussionPage';
import { ThemeProvider } from './contexts/ThemeContext';
import { TrendModuleProvider } from './contexts/TrendModuleContext';
import { InteractiveGuideProvider } from './contexts/InteractiveGuideContext';

const App: React.FC = () => {
  return (
    <ThemeProvider>
      <TrendModuleProvider>
        <InteractiveGuideProvider>
          <HashRouter>
              <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/dashboard" element={<DashboardPage />} />
                  <Route path="/discuss" element={<DiscussionPage />} />
              </Routes>
          </HashRouter>
        </InteractiveGuideProvider>
      </TrendModuleProvider>
    </ThemeProvider>
  );
}

export default App;