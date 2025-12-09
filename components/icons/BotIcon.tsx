
import React from 'react';

const BotIcon: React.FC<{ className?: string }> = ({ className }) => (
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
        <path d="M12 2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2 2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z"/>
        <path d="M12 8v6"/>
        <path d="M19 11v6a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-6"/>
        <path d="M21 15h-2"/>
        <path d="M5 15H3"/>
        <path d="M8 19v2"/>
        <path d="M16 19v2"/>
    </svg>
);

export default BotIcon;
