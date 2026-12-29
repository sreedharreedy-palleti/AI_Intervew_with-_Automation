import React from 'react';
import { Link } from 'react-router-dom';
import Card from "../../../components/common/react/Card";
import Badge from "../../../components/common/react/Badge";
import Button from "../../../components/common/react/Button";
import { CheckCircle, User, Clock, ArrowRight, Sparkles } from 'lucide-react';
import "../css/CourseCard.css";

const CourseCard = ({ course, onOpenEnroll }) => {
  const getLevelVariant = (level) => {
    const l = level?.toLowerCase();
    if (l === 'beginner') return 'success';
    if (l === 'intermediate') return 'warning';
    if (l === 'advanced') return 'danger';
    return 'primary';
  };

  return (
    <Card
      key={course.id}
      hoverable
      className="course-card-s1" 
    >
      <div>
        <div
          className="course-card-s2" 
        >
          <Badge variant={getLevelVariant(course.level)}>{course.level}</Badge>
          {course.is_enrolled ? (
            <Badge variant="success">
              <CheckCircle size={12} />
              <span>Enrolled</span>
            </Badge>
          ) : (
            <span className="course-card-s3" >
              Open Enrollment
            </span>
          )}
        </div>

        <h3 className="course-card-s4" >
          {course.title}
        </h3>

        <p
          className="course-card-s5" 
        >
          {course.description}
        </p>
      </div>

      <div>
        <div
          className="course-card-s6" 
        >
          <div className="course-card-s7" >
            <User size={14} color="var(--primary)" />
            <span>{course.instructor}</span>
          </div>

          <div className="course-card-s7" >
            <Clock size={14} color="#06b6d4" />
            <span>{course.duration_weeks} Weeks</span>
          </div>
        </div>

        <div className="course-card-s8" >
          <Link
            to={`/courses/${course.id}`}
            className="btn btn-secondary btn-sm course-card-s9"
           
          >
            <span>Overview</span>
            <ArrowRight size={14} />
          </Link>

          {course.is_enrolled ? (
            <Link
              to="/my-enrollments"
              className="btn btn-primary btn-sm course-card-s10"
             
            >
              <span>View Status</span>
            </Link>
          ) : (
            <Button
              variant="primary"
              size="sm"
              icon={<Sparkles size={14} />}
              onClick={() => onOpenEnroll(course)}
              className="course-card-s11" 
            >
              Apply (ATS)
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
};

export default CourseCard;
