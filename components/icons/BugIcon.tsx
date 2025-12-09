
import React from 'react';

const BugIcon: React.FC<{ className?: string }> = ({ className }) => (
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
        <path d="M12 20h-4a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v4"/>
        <path d="M12 20v-4"/>
        <path d="M16 12h4"/>
        <path d="M15 7.5c.7-1 1.8-1.5 3-1.5s2.3.5 3 1.5"/>
        <path d="m8 12 4-4 4 4"/>
        <path d="M5 16h.01"/>
        <path d="M9 16h.01"/>
    </svg>
);

export default BugIcon;
