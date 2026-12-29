import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowLeft } from 'lucide-react';
import "../css/NotFound.css";

const NotFound = () => {
  return (
    <div
      className="not-found-s1" 
    >
      <div
        className="not-found-s2" 
      >
        404
      </div>

      <h2 className="not-found-s3" >
        Page Not Located
      </h2>

      <p className="not-found-s4" >
        The page you are looking for doesn't exist, has been moved, or requires specific
        privileges.
      </p>

      <Link to="/courses" className="btn btn-primary not-found-s5">
        <ArrowLeft size={16} />
        <span>Return to Courses Catalog</span>
      </Link>
    </div>
  );
};

export default NotFound;
