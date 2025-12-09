
import React from 'react';

const SirenIcon: React.FC<{ className?: string }> = ({ className }) => (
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
        <path d="M12 9a2 2 0 0 0-2 2v2a2 2 0 0 0 4 0v-2a2 2 0 0 0-2-2Z"/>
        <path d="M12 2v4"/>
        <path d="m4.93 4.93 2.83 2.83"/>
        <path d="m16.24 7.76 2.83-2.83"/>
        <path d="M2 12h4"/>
        <path d="M18 12h4"/>
        <path d="m4.93 19.07 2.83-2.83"/>
        <path d="m16.24 16.24 2.83 2.83"/>
        <path d="M12 18v4"/>
    </svg>
);

export default SirenIcon;
