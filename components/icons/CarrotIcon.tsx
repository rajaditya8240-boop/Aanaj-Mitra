
import React from 'react';

const CarrotIcon: React.FC<{ className?: string }> = ({ className }) => (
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
        <path d="M2.27 21.7s9.87-3.5 12.73-6.36a4.5 4.5 0 0 0-6.36-6.37C5.77 11.84 2.27 21.7 2.27 21.7z" />
        <path d="M8.6 13.8a2 2 0 0 0 .5.6 2 2 0 0 0 .6.5" />
        <path d="M11 11.5a2 2 0 0 0 .6.5 2 2 0 0 0 .5.6" />
        <path d="M19.3 5.3a2 2 0 0 0-3.3-2.3" />
        <path d="m19.6 8.6-2.3-3.3" />
        <path d="m16.8 5.6 1.7 1.7" />
    </svg>
);

export default CarrotIcon;
