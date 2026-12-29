import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { adminApi } from "../../../api/adminApi";
import { useToast } from "../../../hooks/useToast";
import Card from "../../../components/common/react/Card";
import Badge from "../../../components/common/react/Badge";
import AdminSkeleton from "../../../components/common/react/AdminSkeleton";
import {
  ArrowLeft,
  User,
  Mail,
  CheckCircle,
  XCircle,
  BookOpen,
  Calendar,
  Clock,
  Shield,
} from 'lucide-react';
import { formatDate } from "../../../utils/formatters";
import "../css/AdminUserDetail.css";

const AdminUserDetail = () => {
  const { userId } = useParams();
  const [userData, setUserData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const toast = useToast();

  const fetchUserDetail = async () => {
    setIsLoading(true);
    try {
      const data = await adminApi.getUserDetail(userId);
      setUserData(data);
    } catch (err) {
      toast.error(err.message || 'Failed to fetch candidate profile');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUserDetail();
  }, [userId]);

  if (isLoading) {
    return <AdminSkeleton variant="detail" showHeader={false} metricsCount={0} showFilterBar={false} rows={4} />;
  }

  if (!userData) {
    return (
      <div className="admin-user-detail-s1" >
        <h3>Candidate Not Found</h3>
        <Link to="/admin/users" className="btn btn-primary admin-user-detail-s2">
          Back to Candidates
        </Link>
      </div>
    );
  }

  const { name, email, role, is_verified, total_enrolled_courses, enrolled_courses = [] } = userData;

  return (
    <div className="animate-fade-in">
      <Link
        to="/admin/users"
        className="admin-user-detail-s3" 
      >
        <ArrowLeft size={16} />
        <span>Back to Candidate Directory</span>
      </Link>

      {/* Profile Overview Card */}
      <Card elevated className="admin-user-detail-s4" >
        <div className="admin-user-detail-s5" >
          <div className="admin-user-detail-s6" >
            <div
              className="admin-user-detail-s7" 
            >
              {name ? name[0].toUpperCase() : 'U'}
            </div>
            <div>
              <div className="admin-user-detail-s8" >
                <h2 className="admin-user-detail-s9" >{name}</h2>
                <Badge variant={role === 'admin' ? 'warning' : 'primary'}>
                  {role === 'admin' ? 'Administrator' : 'Candidate'}
                </Badge>
              </div>
              <div className="admin-user-detail-s10" >
                <Mail size={15} />
                <span>{email}</span>
              </div>
            </div>
          </div>

          <div className="admin-user-detail-s11" >
            <div className="admin-user-detail-s12" >
              <div className="admin-user-detail-s13" >Verification Status</div>
              <div className="admin-user-detail-s14" >
                {is_verified ? (
                  <Badge variant="success">
                    <CheckCircle size={13} />
                    <span>Email Verified</span>
                  </Badge>
                ) : (
                  <Badge variant="danger">
                    <XCircle size={13} />
                    <span>Unverified</span>
                  </Badge>
                )}
              </div>
            </div>

            <div className="admin-user-detail-s15" >
              <div className="admin-user-detail-s13" >Enrolled Tracks</div>
              <div className="admin-user-detail-s16" >
                {total_enrolled_courses}
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Enrolled Courses Table */}
      <Card>
        <h3 className="admin-user-detail-s17" >
          Enrolled Tracks & Curricula
        </h3>

        {enrolled_courses.length === 0 ? (
          <div className="admin-user-detail-s18" >
            <BookOpen size={40} color="var(--text-muted)" className="admin-user-detail-s19"  />
            <p className="admin-user-detail-s20" >
              This candidate has not enrolled in any courses yet.
            </p>
          </div>
        ) : (
          <div className="admin-user-detail-s21" >
            <table className="admin-user-detail-s22" >
              <thead>
                <tr className="admin-user-detail-s23" >
                  <th className="admin-user-detail-s24" >Course Title</th>
                  <th className="admin-user-detail-s24" >Instructor</th>
                  <th className="admin-user-detail-s24" >Duration</th>
                  <th className="admin-user-detail-s24" >Level</th>
                  <th className="admin-user-detail-s24" >Enrollment Date</th>
                </tr>
              </thead>
              <tbody>
                {enrolled_courses.map((c) => (
                  <tr key={c.course_id} className="admin-user-detail-s25" >
                    <td className="admin-user-detail-s26" >{c.title}</td>
                    <td className="admin-user-detail-s27" >{c.instructor}</td>
                    <td className="admin-user-detail-s27" >{c.duration_weeks} wks</td>
                    <td className="admin-user-detail-s28" >
                      <Badge variant="primary">{c.level}</Badge>
                    </td>
                    <td className="admin-user-detail-s27" >
                      {formatDate(c.enrolled_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
};

export default AdminUserDetail;
