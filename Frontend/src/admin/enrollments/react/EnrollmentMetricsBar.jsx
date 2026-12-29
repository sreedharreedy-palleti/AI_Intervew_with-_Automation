import React from 'react';
import Card from "../../../components/common/react/Card";
import { Users, CheckCircle, XCircle, Clock } from 'lucide-react';
import "../css/EnrollmentMetricsBar.css";

const EnrollmentMetricsBar = ({
  totalEnrollments,
  coursesCount,
  totalShortlisted,
  totalRejected,
  totalPending,
}) => {
  return (
    <div
      className="enrollment-metrics-bar-s1" 
    >
      <Card className="enrollment-metrics-bar-s2" >
        <div className="enrollment-metrics-bar-s3" >
          <span>Total Enrolled</span>
          <Users size={16} color="var(--primary)" />
        </div>
        <div className="enrollment-metrics-bar-s4" >
          {totalEnrollments}
        </div>
        <div className="enrollment-metrics-bar-s5" >
          Across {coursesCount} active courses
        </div>
      </Card>

      <Card className="enrollment-metrics-bar-s6" >
        <div className="enrollment-metrics-bar-s3" >
          <span>Shortlisted</span>
          <CheckCircle size={16} color="#10b981" />
        </div>
        <div className="enrollment-metrics-bar-s7" >
          {totalShortlisted}
        </div>
        <div className="enrollment-metrics-bar-s8" >
          ATS Match ≥ 70% ({totalEnrollments > 0 ? Math.round((totalShortlisted / totalEnrollments) * 100) : 0}% qualified)
        </div>
      </Card>

      <Card className="enrollment-metrics-bar-s9" >
        <div className="enrollment-metrics-bar-s3" >
          <span>Not Shortlisted</span>
          <XCircle size={16} color="#f43f5e" />
        </div>
        <div className="enrollment-metrics-bar-s10" >
          {totalRejected}
        </div>
        <div className="enrollment-metrics-bar-s11" >
          ATS Match &lt; 70% (Below threshold)
        </div>
      </Card>

      {totalPending > 0 && (
        <Card className="enrollment-metrics-bar-s12" >
          <div className="enrollment-metrics-bar-s3" >
            <span>Under Review</span>
            <Clock size={16} color="#f59e0b" />
          </div>
          <div className="enrollment-metrics-bar-s13" >
            {totalPending}
          </div>
          <div className="enrollment-metrics-bar-s14" >
            Pending evaluation
          </div>
        </Card>
      )}
    </div>
  );
};

export default EnrollmentMetricsBar;
