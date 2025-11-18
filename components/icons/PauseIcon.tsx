import React from 'react';

const PauseIcon: React.FC<{ className?: string }> = ({ className = "w-5 h-5" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M9 4h-2v16h2V4zm8 0h-2v16h2V4z" />
  </svg>
);

export default PauseIcon;
