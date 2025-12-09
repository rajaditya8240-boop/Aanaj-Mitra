
import React from 'react';

const FertilizerIcon: React.FC<{ className?: string }> = ({ className }) => (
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
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="M8 10c0-2.2 1.8-4 4-4s4 1.8 4 4" />
        <path d="M12 10v4" />
        <path d="M12 14l-2 2" />
        <path d="M12 14l2 2" />
    </svg>
);

export default FertilizerIcon;
