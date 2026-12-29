import React from 'react';
import { Search, Sparkles } from 'lucide-react';
import "../css/CourseSearchFilter.css";

const CourseSearchFilter = ({
  searchQuery,
  setSearchQuery,
  handleSearchKeyDown,
}) => {
  return (
    <div>
      {/* Hero Section */}
      <div className="course-search-filter-s1" >
        <div
          className="course-search-filter-s2" 
        >
          <Sparkles size={16} />
          <span>AI-Powered Technical Assessment Platform</span>
        </div>

        <h1 className="course-search-filter-s3" >
          Explore Enterprise Training Programs
        </h1>
        <p className="course-search-filter-s4" >
          Select a curriculum, submit your resume, and qualify for AI-proctored technical coding
          simulations generated tailored to your experience.
        </p>
      </div>

      {/* Search and Filters Bar */}
      <div
        className="glass-panel course-search-filter-s5"
       
      >
        <div className="course-search-filter-s6" >
          <Search
            size={18}
            className="course-search-filter-s7" 
          />
          <input
            type="text"
            className="input-field course-search-filter-s8"
            placeholder="Search curricula by title, instructor, or technology..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={handleSearchKeyDown}
           
          />
        </div>
      </div>
    </div>
  );
};

export default CourseSearchFilter;
