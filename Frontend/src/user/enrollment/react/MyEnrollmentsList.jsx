import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Sparkles } from 'lucide-react';
import EnrollmentStatusCard from './EnrollmentStatusCard';
import "../css/MyEnrollmentsList.css";

const MyEnrollmentsList = ({ enrolledCourses = [] }) => {
  if (enrolledCourses.length === 0) {
    return (
      <div
        className="glass-panel my-enrollments-list-s1"
       
      >
        <BookOpen size={48} color="var(--text-muted)" className="my-enrollments-list-s2"  />
        <h3 className="my-enrollments-list-s3" >
          No Active Applications Yet
        </h3>
        <p className="my-enrollments-list-s4" >
          You haven't enrolled in any tracks yet. Browse the catalog, upload your resume, and let
          AI screen your qualifications.
        </p>
        <Link to="/courses" className="btn btn-primary">
          <Sparkles size={16} />
          <span>Explore Courses Catalog</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="grid-cards">
      {enrolledCourses.map((course) => (
        <EnrollmentStatusCard key={course.id} course={course} />
      ))}
    </div>
  );
};

export default MyEnrollmentsList;
