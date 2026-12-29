import React from 'react';
import { Loader2 } from 'lucide-react';
import "../css/Loader.css";

const Loader = ({ fullScreen = false, size = 28, text = 'Loading...' }) => {
  const content = (
    <div
      className="loader-s1" 
    >
      <Loader2 size={size} className="spin text-primary" color="#6366f1" />
      {text && (
        <p className="loader-s2" >
          {text}
        </p>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div
        className="loader-s3" 
      >
        {content}
      </div>
    );
  }

  return content;
};

export default Loader;
