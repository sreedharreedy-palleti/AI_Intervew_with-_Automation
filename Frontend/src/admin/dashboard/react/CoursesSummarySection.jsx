import React from 'react';
import { Link } from 'react-router-dom';
import Badge from "../../../components/common/react/Badge";
import { ArrowRight } from 'lucide-react';
import "../css/CoursesSummarySection.css";

const CoursesSummarySection = ({ courses = [] }) => {
  if (courses.length === 0) {
    return (
      <p className="courses-summary-section-s1" >
        No courses found in database.
      </p>
    );
  }

  return (
    <div className="courses-summary-section-s2" >
      <table className="courses-summary-section-s3" >
        <thead>
          <tr className="courses-summary-section-s4" >
            <th className="courses-summary-section-s5" >Course Title</th>
            <th className="courses-summary-section-s5" >Instructor</th>
            <th className="courses-summary-section-s5" >Duration</th>
            <th className="courses-summary-section-s5" >Level</th>
            <th className="courses-summary-section-s5" >Enrolled Applicants</th>
            <th className="courses-summary-section-s6" >Actions</th>
          </tr>
        </thead>
        <tbody>
          {courses.map((course) => (
            <tr key={course.id} className="courses-summary-section-s7" >
              <td className="courses-summary-section-s8" >{course.title}</td>
              <td className="courses-summary-section-s9" >{course.instructor}</td>
              <td className="courses-summary-section-s9" >{course.duration_weeks} wks</td>
              <td className="courses-summary-section-s10" >
                <Badge variant="primary">{course.level}</Badge>
              </td>
              <td className="courses-summary-section-s10" >
                <Badge variant="success">{course.enrolled_count} candidates</Badge>
              </td>
              <td className="courses-summary-section-s11" >
                <Link
                  to={`/admin/courses/${course.id}/roster`}
                  className="btn btn-secondary btn-sm courses-summary-section-s12"
                 
                >
                  <span>View Roster</span>
                  <ArrowRight size={13} />
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default CoursesSummarySection;
