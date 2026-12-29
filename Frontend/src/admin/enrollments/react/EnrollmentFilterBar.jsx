import React from 'react';
import Card from "../../../components/common/react/Card";
import { Search } from 'lucide-react';
import "../css/EnrollmentFilterBar.css";

const EnrollmentFilterBar = ({
  searchQuery,
  setSearchQuery,
  selectedCourseFilter,
  setSelectedCourseFilter,
  courses = [],
  statusFilter,
  setStatusFilter,
  totalEnrollments,
  totalShortlisted,
  totalRejected,
  totalRescheduled = 0,
}) => {
  return (
    <Card className="enrollment-filter-bar-s1" >
      <div
        className="enrollment-filter-bar-s2" 
      >
        {/* Search Box */}
        <div
          className="enrollment-filter-bar-s3" 
        >
          <Search size={16} color="var(--text-muted)" />
          <input
            type="text"
            placeholder="Search candidate name, email, college, course..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="enrollment-filter-bar-s4" 
          />
        </div>

        {/* Filter by Course Select */}
        <div className="enrollment-filter-bar-s5" >
          <span className="enrollment-filter-bar-s6" >Course:</span>
          <select
            value={selectedCourseFilter}
            onChange={(e) => setSelectedCourseFilter(e.target.value)}
            className="enrollment-filter-bar-s7" 
          >
            <option value="ALL">All Courses ({courses.length})</option>
            {courses.map((course) => (
              <option key={course.id} value={course.id}>
                {course.title} ({course.enrolled_count || 0})
              </option>
            ))}
          </select>
        </div>

        {/* Status Dropdown */}
        <div className="enrollment-filter-bar-s5">
          <span className="enrollment-filter-bar-s6">Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="enrollment-filter-bar-s7"
          >
            <option value="ALL">All ({totalEnrollments})</option>
            <option value="SHORTLISTED">Shortlisted ({totalShortlisted})</option>
            <option value="NOT_SHORTLISTED">Not Shortlisted ({totalRejected})</option>
            <option value="RESCHEDULE">Reschedule Candidate ({totalRescheduled})</option>
          </select>
        </div>
      </div>
    </Card>
  );
};

export default EnrollmentFilterBar;
