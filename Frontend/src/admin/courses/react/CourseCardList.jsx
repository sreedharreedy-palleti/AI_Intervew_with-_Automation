import React from 'react';
import { Link } from 'react-router-dom';
import Card from "../../../components/common/react/Card";
import Badge from "../../../components/common/react/Badge";
import Button from "../../../components/common/react/Button";
import { BookOpen, Plus, Users, ArrowRight, Edit2, Trash2 } from 'lucide-react';
import "../css/CourseCardList.css";

const CourseCardList = ({
  courses = [],
  onOpenCreate,
  onOpenEdit,
  handleDeleteCourse,
  isDeletingId,
}) => {
  if (courses.length === 0) {
    return (
      <div className="course-card-list-s1" >
        <BookOpen size={48} color="var(--text-muted)" className="course-card-list-s2"  />
        <h3 className="course-card-list-s3" >No Courses in Database</h3>
        <p className="course-card-list-s4" >
          Get started by creating your first course track for applicants.
        </p>
        <Button variant="primary" onClick={onOpenCreate}>
          <Plus size={15} />
          <span>Create Course Now</span>
        </Button>
      </div>
    );
  }

  return (
    <div className="course-card-list-s5" >
      <table className="course-card-list-s6" >
        <thead>
          <tr className="course-card-list-s7" >
            <th className="course-card-list-s8" >Course Title</th>
            <th className="course-card-list-s8" >Instructor</th>
            <th className="course-card-list-s8" >Duration</th>
            <th className="course-card-list-s8" >Level</th>
            <th className="course-card-list-s8" >Applicants</th>
            <th className="course-card-list-s9" >Actions</th>
          </tr>
        </thead>
        <tbody>
          {courses.map((course) => (
            <tr
              key={course.id}
              className="course-card-list-s10" 
            >
              <td className="course-card-list-s8" >
                <div className="course-card-list-s11" >{course.title}</div>
                <div
                  className="course-card-list-s12" 
                >
                  {course.description}
                </div>
              </td>

              <td className="course-card-list-s13" >
                {course.instructor}
              </td>

              <td className="course-card-list-s13" >
                {course.duration_weeks} Weeks
              </td>

              <td className="course-card-list-s8" >
                <Badge variant="primary">{course.level}</Badge>
              </td>

              <td className="course-card-list-s8" >
                <Badge variant="success">
                  <Users size={12} />
                  <span>{course.enrolled_count} Students</span>
                </Badge>
              </td>

              <td className="course-card-list-s9" >
                <div className="course-card-list-s14" >
                  <Link
                    to={`/admin/courses/${course.id}/roster`}
                    className="btn btn-secondary btn-sm course-card-list-s15"
                   
                  >
                    <span>Roster</span>
                    <ArrowRight size={13} />
                  </Link>

                  <button
                    onClick={() => onOpenEdit(course)}
                    className="btn btn-secondary btn-sm course-card-list-s16"
                   
                    title="Edit Course"
                  >
                    <Edit2 size={13} />
                  </button>

                  <button
                    onClick={() => handleDeleteCourse(course.id, course.title)}
                    disabled={isDeletingId === course.id}
                    className="btn btn-danger btn-sm"
                    title="Delete Course"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default CourseCardList;
