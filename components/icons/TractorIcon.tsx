
import React from 'react';

const TractorIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg 
        xmlns="http://www.w3.org/2000/svg" 
        className={className}
        viewBox="0 0 24 24" 
        fill="none" 
        stroke="currentColor" 
        strokeWidth="2" 
        strokeLinecap="round" 
        strokeLinejoin="round"
    >
        <path d="M3 17h18" />
        <path d="M7 17a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" />
        <path d="M17 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" />
        <path d="M7 11V7a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
        <path d="M13 9h4l2 3.5V13" />
        <path d="M6 14H4" />
    </svg>
);

export default TractorIcon;
