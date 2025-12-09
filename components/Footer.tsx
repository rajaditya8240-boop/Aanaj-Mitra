import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-green-800 text-white mt-8">
      <div className="container mx-auto py-6 px-4 text-center">
        <p>&copy; {new Date().getFullYear()} Aanaj Mitra. All rights reserved.</p>
        <p className="text-sm text-green-200 mt-1">Empowering Farmers with Technology</p>
      </div>
    </footer>
  );
};

export default Footer;