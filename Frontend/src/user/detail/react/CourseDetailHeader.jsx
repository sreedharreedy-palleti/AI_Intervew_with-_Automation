import React from 'react';
import Badge from "../../../components/common/react/Badge";
import { CheckCircle } from 'lucide-react';
import "../css/CourseDetailHeader.css";

const CourseDetailHeader = ({ course }) => {
  return (
    <div>
      <div className="course-detail-header-s1" >
        <Badge variant="primary">{course.level}</Badge>
        {course.is_enrolled && (
          <Badge variant="success">
            <CheckCircle size={13} />
            <span>Enrolled</span>
          </Badge>
        )}
      </div>

      <h1
        className="course-detail-header-s2" 
      >
        {course.title}
      </h1>

      <p
        className="course-detail-header-s3" 
      >
        {course.description}
      </p>
    </div>
  );
};

export default CourseDetailHeader;
