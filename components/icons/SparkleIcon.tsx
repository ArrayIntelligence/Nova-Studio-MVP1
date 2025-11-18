import React from 'react';

export const IconGradient: React.FC<{ id: string }> = ({ id }) => (
    <svg width="0" height="0" style={{ position: 'absolute' }}>
      <defs>
        <linearGradient id={id} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style={{ stopColor: 'currentColor', stopOpacity: 1 }} />
          <stop offset="100%" style={{ stopColor: 'currentColor', stopOpacity: 0.5 }} />
        </linearGradient>
      </defs>
    </svg>
);

// Fix: Updated component props to accept all valid SVG props, including 'style'.
const SparkleIcon: React.FC<React.SVGProps<SVGSVGElement>> = ({ className = "w-6 h-6", ...rest }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...rest}
  >
    <path d="M12 2L9.5 9.5 2 12l7.5 2.5L12 22l2.5-7.5L22 12l-7.5-2.5z" />
    <path d="M22 2L20 7" />
    <path d="M2 22L4 17" />
    <path d="M7 4L2 2" />
    <path d="M17 20L22 22" />
  </svg>
);

export default SparkleIcon;