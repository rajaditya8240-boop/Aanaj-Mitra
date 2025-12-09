
import React from 'react';

const CarbonIcon: React.FC<{ className?: string }> = ({ className }) => (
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
        <path d="M14.5 2v5.5a2.5 2.5 0 0 0 5 0V4" />
        <path d="M8.5 2v9.5a2.5 2.5 0 0 0 5 0V6" />
        <path d="M12 18v4" />
        <path d="M12 18a6 6 0 1 1-6-6v3.3a3.7 3.7 0 0 0 3.7 3.7h2.3Z" />
    </svg>
);

export default CarbonIcon;
