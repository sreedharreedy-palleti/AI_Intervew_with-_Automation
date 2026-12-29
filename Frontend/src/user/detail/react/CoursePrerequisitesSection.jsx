import React from 'react';
import { Link } from 'react-router-dom';
import Card from "../../../components/common/react/Card";
import Badge from "../../../components/common/react/Badge";
import Button from "../../../components/common/react/Button";
import { User, Clock, Award, Users, Calendar, CheckCircle, Sparkles } from 'lucide-react';
import { formatDate } from "../../../utils/formatters";
import "../css/CoursePrerequisitesSection.css";

const CoursePrerequisitesSection = ({ course, onOpenEnroll }) => {
  return (
    <Card
      className="course-prerequisites-section-s1" 
    >
      <h3 className="course-prerequisites-section-s2" >
        Track Overview
      </h3>

      <div className="course-prerequisites-section-s3" >
        <div className="course-prerequisites-section-s4" >
          <span className="course-prerequisites-section-s5" >
            <User size={15} /> Instructor
          </span>
          <span className="course-prerequisites-section-s6" >{course.instructor}</span>
        </div>

        <div className="course-prerequisites-section-s4" >
          <span className="course-prerequisites-section-s5" >
            <Clock size={15} /> Duration
          </span>
          <span className="course-prerequisites-section-s6" >{course.duration_weeks} Weeks</span>
        </div>

        <div className="course-prerequisites-section-s4" >
          <span className="course-prerequisites-section-s5" >
            <Award size={15} /> Proficiency
          </span>
          <Badge variant="primary">{course.level}</Badge>
        </div>

        <div className="course-prerequisites-section-s4" >
          <span className="course-prerequisites-section-s5" >
            <Users size={15} /> Enrolled
          </span>
          <span className="course-prerequisites-section-s6" >{course.enrolled_count} Candidates</span>
        </div>

        <div className="course-prerequisites-section-s4" >
          <span className="course-prerequisites-section-s5" >
            <Calendar size={15} /> Published
          </span>
          <span className="course-prerequisites-section-s7" >{formatDate(course.created_at)}</span>
        </div>
      </div>

      {course.is_enrolled ? (
        <div className="course-prerequisites-section-s8" >
          <div
            className="course-prerequisites-section-s9" 
          >
            <CheckCircle size={16} />
            <span>Application Submitted</span>
          </div>

          <Link to="/my-enrollments" className="btn btn-outline btn-block">
            View My Applications
          </Link>
        </div>
      ) : (
        <Button
          variant="primary"
          block
          size="lg"
          onClick={onOpenEnroll}
          icon={<Sparkles size={18} />}
        >
          Apply & Evaluate Resume
        </Button>
      )}
    </Card>
  );
};

export default CoursePrerequisitesSection;
