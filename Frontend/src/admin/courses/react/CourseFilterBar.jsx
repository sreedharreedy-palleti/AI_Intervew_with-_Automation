import React from 'react';
import Button from "../../../components/common/react/Button";
import { Plus } from 'lucide-react';
import "../css/CourseFilterBar.css";

const CourseFilterBar = ({ onOpenCreate }) => {
  return (
    <div
      className="course-filter-bar-s1" 
    >
      <div>
        <h2 className="course-filter-bar-s2" >Course Tracks Management</h2>
        <p className="course-filter-bar-s3" >
          Publish new technical curricula, view student applicant rosters, and inspect ATS resumes.
        </p>
      </div>

      <Button
        variant="primary"
        onClick={onOpenCreate}
        icon={<Plus size={16} />}
      >
        Create New Course
      </Button>
    </div>
  );
};

export default CourseFilterBar;
