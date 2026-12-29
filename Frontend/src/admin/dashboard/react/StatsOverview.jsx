import React from 'react';
import Card from "../../../components/common/react/Card";
import { BookOpen, Users, CheckCircle, XCircle } from 'lucide-react';
import "../css/StatsOverview.css";

const StatsOverview = ({
  totalCourses,
  totalEnrollments,
  totalShortlisted,
  totalRejected,
}) => {
  return (
    <div className="grid-metrics">
      <Card elevated>
        <div className="stats-overview-s1" >
          <span className="stats-overview-s2" >Total Courses</span>
          <div className="stats-overview-s3" >
            <BookOpen size={18} />
          </div>
        </div>
        <div className="stats-overview-s4" >
          {totalCourses}
        </div>
        <div className="stats-overview-s5" >
          Active curricula in catalog
        </div>
      </Card>

      <Card elevated>
        <div className="stats-overview-s1" >
          <span className="stats-overview-s2" >Total Enrolled Applicants</span>
          <div className="stats-overview-s6" >
            <Users size={18} />
          </div>
        </div>
        <div className="stats-overview-s4" >
          {totalEnrollments}
        </div>
        <div className="stats-overview-s7" >
          Course enrollments received
        </div>
      </Card>

      <Card elevated className="stats-overview-s8" >
        <div className="stats-overview-s1" >
          <span className="stats-overview-s2" >Shortlisted Candidates</span>
          <div className="stats-overview-s9" >
            <CheckCircle size={18} />
          </div>
        </div>
        <div className="stats-overview-s10" >
          {totalShortlisted}
        </div>
        <div className="stats-overview-s11" >
          ATS Match ≥ 70% ({totalEnrollments > 0 ? Math.round((totalShortlisted / totalEnrollments) * 100) : 0}% qualified)
        </div>
      </Card>

      <Card elevated className="stats-overview-s12" >
        <div className="stats-overview-s1" >
          <span className="stats-overview-s2" >Not Shortlisted</span>
          <div className="stats-overview-s13" >
            <XCircle size={18} />
          </div>
        </div>
        <div className="stats-overview-s14" >
          {totalRejected}
        </div>
        <div className="stats-overview-s15" >
          ATS Match &lt; 70% threshold
        </div>
      </Card>
    </div>
  );
};

export default StatsOverview;
