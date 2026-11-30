import React from 'react';
import BlurText from '../design/BlurText.jsx';

const FindRoleHeading = ({ className = '' }) => {
  return (
    <div className={`w-full flex justify-center px-4 mt-8 ${className}`}>
      <div className="max-w-7xl w-full">
        <BlurText
          text="Find your perfect role"
          delay={80}
          animateBy="words"
          direction="top"
          className="w-full justify-center text-4xl md:text-5xl lg:text-6xl font-extrabold text-center"
        />
      </div>
    </div>
  );
};

export default FindRoleHeading;
