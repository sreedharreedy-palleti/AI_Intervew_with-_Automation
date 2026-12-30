import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { courseApi } from "../../../api/courseApi";
import { useAuth } from "../../../hooks/useAuth";
import { useToast } from "../../../hooks/useToast";
import Card from "../../../components/common/react/Card";
import Badge from "../../../components/common/react/Badge";
import Button from "../../../components/common/react/Button";
import AdminSkeleton from "../../../components/common/react/AdminSkeleton";
import CourseEnrollModal from "../../enrollment/react/CourseEnrollModal";
import {
  ArrowLeft,
  User,
  Clock,
  Calendar,
  Users,
  Sparkles,
  CheckCircle,
  FileCheck,
  BrainCircuit,
  Award,
} from 'lucide-react';
import { formatDate } from "../../../utils/formatters";
import "../css/CourseDetail.css";

const CourseDetail = () => {
  const { courseId } = useParams();
  const [course, setCourse] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEnrollModalOpen, setIsEnrollModalOpen] = useState(false);

  const { isAuthenticated } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const fetchCourse = async () => {
    setIsLoading(true);
    try {
      const data = await courseApi.getCourseDetail(courseId);
      setCourse(data);
    } catch (err) {
      toast.error(err.message || 'Failed to load course details');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCourse();
  }, [courseId]);

  if (isLoading) {
    return (
      <div className="page-wrapper">
        <div className="app-container">
          <AdminSkeleton variant="detail" showHeader={true} metricsCount={0} showFilterBar={false} rows={4} />
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="page-wrapper app-container course-detail-s1">
        <h2>Course Not Found</h2>
        <p className="course-detail-s2" >
          The requested course could not be located or has been archived.
        </p>
        <Link to="/courses" className="btn btn-primary">
          Back to Courses Catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="page-wrapper">
      <div className="app-container">
        {/* Back Navigation */}
        <Link
          to="/courses"
          className="course-detail-s3" 
          onMouseEnter={(e) => (e.target.style.color = '#fff')}
          onMouseLeave={(e) => (e.target.style.color = 'var(--text-muted)')}
        >
          <ArrowLeft size={16} />
          <span>Back to All Courses</span>
        </Link>

        {/* Main Header Card */}
        <div className="course-detail-s4" >
          <div>
            <div className="course-detail-s5" >
              <Badge variant="primary">{course.level}</Badge>
              {course.is_enrolled && (
                <Badge variant="success">
                  <CheckCircle size={13} />
                  <span>Enrolled</span>
                </Badge>
              )}
            </div>

            <h1
              className="course-detail-s6" 
            >
              {course.title}
            </h1>

            <p
              className="course-detail-s7" 
            >
              {course.description}
            </p>

            {/* AI Screening Process Card */}
            <Card elevated className="course-detail-s8" >
              <div className="course-detail-s5" >
                <BrainCircuit size={22} color="#a5b4fc" />
                <h3 className="course-detail-s9" >AI ATS Screening Workflow</h3>
              </div>
              <p className="course-detail-s10" >
                When applying, your uploaded PDF/Word resume is parsed into raw text and analyzed by
                our Gemini AI ATS matching engine.
              </p>

              <div className="course-detail-s11" >
                <div className="course-detail-s12" >
                  <div className="course-detail-s13" >
                    70%+
                  </div>
                  <div className="course-detail-s14" >
                    Minimum ATS match threshold required to qualify
                  </div>
                </div>

                <div className="course-detail-s12" >
                  <div className="course-detail-s15" >
                    Instant
                  </div>
                  <div className="course-detail-s14" >
                    Real-time skill gaps & strengths feedback
                  </div>
                </div>

                <div className="course-detail-s12" >
                  <div className="course-detail-s16" >
                    AI Interview
                  </div>
                  <div className="course-detail-s14" >
                    Automatic link dispatch for shortlisted candidates
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* Right Action Sidebar Card */}
          <div>
            <Card
              className="course-detail-s17" 
            >
              <h3 className="course-detail-s18" >
                Track Overview
              </h3>

              <div className="course-detail-s19" >
                <div className="course-detail-s20" >
                  <span className="course-detail-s21" >
                    <User size={15} /> Instructor
                  </span>
                  <span className="course-detail-s22" >{course.instructor}</span>
                </div>

                <div className="course-detail-s20" >
                  <span className="course-detail-s21" >
                    <Clock size={15} /> Duration
                  </span>
                  <span className="course-detail-s22" >{course.duration_weeks} Weeks</span>
                </div>

                <div className="course-detail-s20" >
                  <span className="course-detail-s21" >
                    <Award size={15} /> Proficiency
                  </span>
                  <Badge variant="primary">{course.level}</Badge>
                </div>

                <div className="course-detail-s20" >
                  <span className="course-detail-s21" >
                    <Users size={15} /> Enrolled
                  </span>
                  <span className="course-detail-s22" >{course.enrolled_count} Candidates</span>
                </div>

                <div className="course-detail-s20" >
                  <span className="course-detail-s21" >
                    <Calendar size={15} /> Published
                  </span>
                  <span className="course-detail-s23" >{formatDate(course.created_at)}</span>
                </div>
              </div>

              {course.is_enrolled ? (
                <div className="course-detail-s24" >
                  <div
                    className="course-detail-s25" 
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
                  onClick={() => setIsEnrollModalOpen(true)}
                  icon={<Sparkles size={18} />}
                >
                  Apply & Evaluate Resume
                </Button>
              )}
            </Card>
          </div>
        </div>

        {/* AI ATS Enrollment Modal */}
        <CourseEnrollModal
          isOpen={isEnrollModalOpen}
          onClose={() => setIsEnrollModalOpen(false)}
          course={course}
          onEnrollSuccess={() => {
            fetchCourse();
          }}
        />
      </div>
    </div>
  );
};

export default CourseDetail;
