import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { courseApi } from "../../../api/courseApi";
import { useAuth } from "../../../hooks/useAuth";
import { useToast } from "../../../hooks/useToast";
import AdminSkeleton from "../../../components/common/react/AdminSkeleton";
import { Sparkles, BrainCircuit } from 'lucide-react';
import MyEnrollmentsList from "../../enrollment/react/MyEnrollmentsList";
import "../css/MyEnrollments.css";

const DEMO_EMAILS = ['23091a32j4@rgmcet.edu.in'];

const MyEnrollments = () => {
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const { user } = useAuth();
  const toast = useToast();

  const isDemoAccount =
    Boolean(user?.email && DEMO_EMAILS.includes(user.email.trim().toLowerCase()));

  const fetchEnrolledCourses = async () => {
    setIsLoading(true);
    try {
      const data = await courseApi.getCourses();
      const myCourses = (data || []).filter((c) => c.is_enrolled);
      setEnrolledCourses(myCourses);
    } catch (err) {
      toast.error(err.message || 'Failed to fetch enrollments');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchEnrolledCourses();
  }, []);

  return (
    <div className="page-wrapper">
      <div className="app-container">
        {/* Page Header */}
        <div className="my-enrollments-s1" >
          <div
            className="my-enrollments-s2" 
          >
            <Sparkles size={16} />
            <span>Candidate Learning Dashboard</span>
          </div>
          <h1 className="my-enrollments-s3" >My Course Applications</h1>
          <p className="my-enrollments-s4" >
            Courses and tracks you have submitted candidate resumes for.
          </p>
        </div>

        {/* Free AI Interview Demo Experiment Banner for Authorized Test Accounts */}
        {isDemoAccount && (
          <div
            className="my-enrollments-s5" 
          >
            <div className="my-enrollments-s6" >
              <div
                className="my-enrollments-s7" 
              >
                <BrainCircuit size={26} />
              </div>
              <div>
                <div className="my-enrollments-s8" >
                  <span>Unlimited Free Trial Active</span>
                  <span
                    className="my-enrollments-s9" 
                  >
                    UNLIMITED TRIAL
                  </span>
                </div>
                <div className="my-enrollments-s10" >
                  Account <strong>{user?.email}</strong> is granted unlimited free retries and test sessions for AI Interviews and Coding Assessments. Normal candidate accounts are strictly restricted to 1 attempt.
                </div>
              </div>
            </div>

            <Link
              to="/interview/start"
              className="btn btn-primary my-enrollments-s11"
             
            >
              <Sparkles size={16} />
              <span>Launch Live AI Interview</span>
            </Link>
          </div>
        )}

        {/* Content list */}
        {isLoading ? (
          <AdminSkeleton variant="table" showHeader={false} metricsCount={0} showFilterBar={false} rows={4} />
        ) : (
          <MyEnrollmentsList enrolledCourses={enrolledCourses} />
        )}
      </div>
    </div>
  );
};

export default MyEnrollments;
