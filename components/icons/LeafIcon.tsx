
import React from 'react';

const LeafIcon: React.FC<{ className?: string }> = ({ className }) => (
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
    <path d="M11 20A7 7 0 0 1 4 13V7a2 2 0 0 1 2-2h4l2 3h6a2 2 0 0 1 2 2v4a7 7 0 0 1-7 7h-1" />
    <path d="M11 20v-8" />
  </svg>
);

export default LeafIcon;
