
import React from 'react';

const SeedIcon: React.FC<{ className?: string }> = ({ className }) => (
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
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" strokeOpacity="0" /> 
        <path d="M7 17.5c1-1 3.5-2.5 5-2.5s4 1.5 5 2.5" />
        <path d="M12 15V8" />
        <path d="M12 8c-1.5 0-3 1-3 3" />
        <path d="M12 8c1.5 0 3 1 3 3" />
        <path d="M12 21v-6" />
        <circle cx="12" cy="19" r="1" fill="currentColor" />
        <path d="M5.03 9.47a.75.75 0 0 1 .15-1.02c1.92-1.54 4.19-1.92 6.82-1.92s4.9.38 6.82 1.92a.75.75 0 0 1-.94 1.17C16.32 8.35 14.38 8.03 12 8.03s-4.32.32-5.88 1.59a.75.75 0 0 1-1.09-.15Z" opacity="0.5"/>
    </svg>
);

export default SeedIcon;
