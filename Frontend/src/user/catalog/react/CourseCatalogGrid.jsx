import React from 'react';
import { BookOpen } from 'lucide-react';
import CourseCard from './CourseCard';
import "../css/CourseCatalogGrid.css";

const CourseCatalogGrid = ({
  courses,
  filteredCourses,
  onOpenEnroll,
  onResetFilter,
}) => {
  if (filteredCourses.length === 0) {
    return (
      <div
        className="glass-panel course-catalog-grid-s1"
       
      >
        <BookOpen size={48} color="var(--text-muted)" className="course-catalog-grid-s2"  />
        <h3 className="course-catalog-grid-s3" >No matching courses</h3>
        <p className="course-catalog-grid-s4" >
          We couldn't find any courses matching your criteria. Try adjusting your search term or level filter.
        </p>
        <button
          onClick={onResetFilter}
          className="btn btn-secondary btn-sm"
        >
          Reset Filters
        </button>
      </div>
    );
  }

  return (
    <div className="grid-cards">
      {filteredCourses.map((course) => (
        <CourseCard
          key={course.id}
          course={course}
          onOpenEnroll={onOpenEnroll}
        />
      ))}
    </div>
  );
};

export default CourseCatalogGrid;
