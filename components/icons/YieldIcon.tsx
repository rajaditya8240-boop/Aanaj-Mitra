
import React from 'react';

const YieldIcon: React.FC<{ className?: string }> = ({ className }) => (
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
        <path d="M6 20h12" />
        <path d="M12 20v-9" />
        <path d="M12 11c0-2.21-1.79-4-4-4s-4 1.79-4 4 0 2.21 1.79 4 4 4c1.33 0 2.52-.65 3.25-1.64" />
        <path d="M12 11c0-2.21 1.79-4 4-4s4 1.79 4 4 0 2.21-1.79 4 4 4c-1.33 0-2.52-.65-3.25-1.64" />
        <path d="M12 2v2" />
        <path d="M4.93 4.93l1.41 1.41" />
        <path d="M17.66 4.93l1.41 1.41" />
    </svg>
);

export default YieldIcon;
