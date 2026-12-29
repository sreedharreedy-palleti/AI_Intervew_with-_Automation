import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { adminApi } from "../../../api/adminApi";
import { useToast } from "../../../hooks/useToast";
import Card from "../../../components/common/react/Card";
import Badge from "../../../components/common/react/Badge";
import Loader from "../../../components/common/react/Loader";
import {
  CourseEnrollmentBarChart,
  AtsHistogramChart,
  ApplicationStatusDonutChart,
  CurriculumLevelChart,
  IntegrityGaugeChart,
} from "../../dashboard/react/DashboardGraphs";
import {
  BookOpen,
  Users,
  CheckCircle,
  XCircle,
  Clock,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Award,
  Search,
  FileText,
  ExternalLink,
  GraduationCap,
  RefreshCw,
  TrendingUp,
  BarChart3,
  PieChart,
  ShieldAlert,
  Activity,
  UserCheck,
  Calendar,
  Layers,
  Download,
  Laptop,
  FileBarChart,
} from 'lucide-react';
import { formatDate } from "../../../utils/formatters";
import "../css/AdminDashboard.css";

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('OVERVIEW'); // 'OVERVIEW' | 'ROSTERS' | 'ACTIVITY' | 'APP_DOWNLOADS'
  const [appDownloads, setAppDownloads] = useState([]);
  const [appDownloadsLoading, setAppDownloadsLoading] = useState(false);
  const [downloadSearchQuery, setDownloadSearchQuery] = useState('');

  const toast = useToast();
  const navigate = useNavigate();

  const fetchLiveAnalytics = useCallback(async (showRefreshing = false) => {
    if (showRefreshing) setIsRefreshing(true);
    try {
      const analytics = await adminApi.getDashboardAnalytics();
      setData(analytics);
      if (analytics?.app_downloads) {
        setAppDownloads(analytics.app_downloads);
      }
      setLastUpdated(new Date());
    } catch (err) {
      console.error('Failed to load dashboard analytics:', err);
      toast.error(err.message || 'Failed to fetch live platform analytics');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [toast]);

  const fetchAppDownloads = useCallback(async () => {
    setAppDownloadsLoading(true);
    try {
      const res = await adminApi.getAppDownloads();
      if (res?.downloads) {
        setAppDownloads(res.downloads);
      }
    } catch (err) {
      console.error('Failed to load desktop app downloads:', err);
      toast.error('Failed to load app downloads list');
    } finally {
      setAppDownloadsLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchLiveAnalytics();
  }, [fetchLiveAnalytics]);

  useEffect(() => {
    if (activeTab === 'APP_DOWNLOADS' && appDownloads.length === 0) {
      fetchAppDownloads();
    }
  }, [activeTab, appDownloads.length, fetchAppDownloads]);

  if (isLoading) {
    return <Loader text="Connecting to MongoDB live analytics and calculating visual telemetry..." />;
  }

  const summary = data?.summary || {
    total_users: 0,
    candidate_users: 0,
    admin_users: 0,
    verified_users: 0,
    total_courses: 0,
    total_enrollments: 0,
    total_shortlisted: 0,
    total_rejected: 0,
    total_pending: 0,
    shortlist_rate: 0,
    avg_ats_score: 0,
    total_assignments: 0,
    completed_assignments: 0,
    in_progress_assignments: 0,
    violation_lockouts: 0,
    total_proctor_frames: 0,
    total_app_downloads: 0,
    unique_app_downloads: 0,
  };

  const coursesBreakdown = data?.courses_breakdown || [];
  const atsDistribution = data?.ats_distribution || {
    tier_90_100: 0,
    tier_80_89: 0,
    tier_70_79: 0,
    tier_50_69: 0,
    tier_below_50: 0,
  };
  const courseLevels = data?.course_levels || {};
  const recentApplicants = data?.recent_applicants || [];

  // Filter recent applicants by search
  const filteredApplicants = recentApplicants.filter((app) => {
    const q = searchQuery.toLowerCase();
    return (
      (app.name || '').toLowerCase().includes(q) ||
      (app.email || '').toLowerCase().includes(q) ||
      (app.course_title || '').toLowerCase().includes(q) ||
      (app.college || '').toLowerCase().includes(q)
    );
  });

  // Filter app downloads by search
  const filteredDownloads = appDownloads.filter((dl) => {
    const q = downloadSearchQuery.toLowerCase();
    return (
      (dl.name || '').toLowerCase().includes(q) ||
      (dl.email || '').toLowerCase().includes(q) ||
      (dl.course_title || '').toLowerCase().includes(q) ||
      (dl.ip_address || '').toLowerCase().includes(q)
    );
  });

  // Calculate highest enrollment course for relative percentage bar scaling
  const maxEnrollments = Math.max(...coursesBreakdown.map((c) => c.enrolled_count), 1);
  const totalAtsEvaluations = Object.values(atsDistribution).reduce((a, b) => a + b, 0) || 1;

  return (
    <div className="animate-fade-in admin-dashboard-s1">
      

      {/* TOP TIER: 7 LIVE KPI METRIC CARDS (CLICKABLE REDIRECTS) */}
      <div
        className="admin-dashboard-s2" 
      >
        {/* Metric 1: Total Users -> /admin/users */}
        <Card
          elevated
          className="metric-card-link admin-dashboard-s3"
         
          onClick={() => navigate('/admin/users')}
          title="Click to view and manage candidate & admin accounts"
        >
          <div className="admin-dashboard-s4"  />
          <div className="admin-dashboard-s5" >
            <span className="admin-dashboard-s6" >Total Registered Users</span>
            <div className="admin-dashboard-s7" >
              <Users size={18} />
            </div>
          </div>
          <div className="admin-dashboard-s8" >
            {summary.total_users}
          </div>
          <div className="admin-dashboard-s9" >
            <span>Candidates: <strong className="admin-dashboard-s10" >{summary.candidate_users}</strong></span>
            <span>Admins: <strong className="admin-dashboard-s11" >{summary.admin_users}</strong></span>
          </div>
        </Card>

        {/* Metric 2: Total Active Courses -> /admin/courses */}
        <Card
          elevated
          className="metric-card-link admin-dashboard-s3"
         
          onClick={() => navigate('/admin/courses')}
          title="Click to view and manage courses & curricula"
        >
          <div className="admin-dashboard-s12"  />
          <div className="admin-dashboard-s5" >
            <span className="admin-dashboard-s6" >Total Active Courses</span>
            <div className="admin-dashboard-s13" >
              <BookOpen size={18} />
            </div>
          </div>
          <div className="admin-dashboard-s8" >
            {summary.total_courses}
          </div>
          <div className="admin-dashboard-s14" >
            Active curricula in public catalog
          </div>
        </Card>

        {/* Metric 3: Total Registered Course Enrollments -> /admin/enrollments */}
        <Card
          elevated
          className="metric-card-link admin-dashboard-s3"
         
          onClick={() => navigate('/admin/enrollments')}
          title="Click to view all candidate applications & enrollments"
        >
          <div className="admin-dashboard-s15"  />
          <div className="admin-dashboard-s5" >
            <span className="admin-dashboard-s6" >Total Registrations</span>
            <div className="admin-dashboard-s16" >
              <GraduationCap size={18} />
            </div>
          </div>
          <div className="admin-dashboard-s8" >
            {summary.total_enrollments}
          </div>
          <div className="admin-dashboard-s17" >
            Course applications received
          </div>
        </Card>

        {/* Metric 4: AI Shortlisted Candidates -> /admin/enrollments?status=SHORTLISTED */}
        <Card
          elevated
          className="metric-card-link admin-dashboard-s18"
         
          onClick={() => navigate('/admin/enrollments?status=SHORTLISTED')}
          title="Click to view shortlisted candidates (ATS ≥ 70)"
        >
          <div className="admin-dashboard-s5" >
            <span className="admin-dashboard-s6" >Shortlisted Candidates</span>
            <div className="admin-dashboard-s19" >
              <CheckCircle size={18} />
            </div>
          </div>
          <div className="admin-dashboard-s20" >
            {summary.total_shortlisted}
          </div>
          <div className="admin-dashboard-s21" >
            {summary.shortlist_rate}% qualification rate (ATS ≥ 70)
          </div>
        </Card>

        {/* Metric 5: Average ATS Match Score -> /admin/enrollments */}
        <Card
          elevated
          className="metric-card-link admin-dashboard-s22"
         
          onClick={() => navigate('/admin/enrollments')}
          title="Click to view candidate ATS score rankings & evaluations"
        >
          <div className="admin-dashboard-s5" >
            <span className="admin-dashboard-s6" >Average ATS Score</span>
            <div className="admin-dashboard-s23" >
              <Award size={18} />
            </div>
          </div>
          <div className="admin-dashboard-s24" >
            {summary.avg_ats_score}%
          </div>
          <div className="admin-dashboard-s25" >
            Gemini AI automated resume benchmark
          </div>
        </Card>

        {/* Metric 6: Proctoring & Integrity Telemetry -> /admin/enrollments */}
        <Card
          elevated
          className="metric-card-link admin-dashboard-s26"
         
          onClick={() => navigate('/admin/enrollments')}
          title="Click to view scheduled assessments & exam integrity results"
        >
          <div className="admin-dashboard-s5" >
            <span className="admin-dashboard-s6" >Proctoring Telemetry</span>
            <div className="admin-dashboard-s27" >
              <ShieldAlert size={18} />
            </div>
          </div>
          <div className="admin-dashboard-s28" >
            {summary.total_assignments}
          </div>
          <div className="admin-dashboard-s29" >
            <strong className="admin-dashboard-s30" >{summary.violation_lockouts}</strong> integrity violations flagged
          </div>
        </Card>

        {/* Metric 7: Windows Desktop App Downloads -> /admin/app-downloads */}
        <Card
          elevated
          className="metric-card-link admin-dashboard-s31"
         
          onClick={() => navigate('/admin/app-downloads')}
          title="Click to view full candidate list who downloaded the Windows desktop application (.exe)"
        >
          <div className="admin-dashboard-s5" >
            <span className="admin-dashboard-s6" >Windows App Downloads</span>
            <div className="admin-dashboard-s32" >
              <Download size={18} />
            </div>
          </div>
          <div className="admin-dashboard-s33" >
            {summary.total_app_downloads || 0}
          </div>
          <div className="admin-dashboard-s29" >
            <strong className="admin-dashboard-s34" >{summary.unique_app_downloads || 0}</strong> unique candidate{summary.unique_app_downloads === 1 ? '' : 's'} downloaded
          </div>
        </Card>

        {/* Metric 8: AI Evaluation Reports -> /admin/reports */}
        <Card
          elevated
          className="metric-card-link admin-dashboard-s35"
         
          onClick={() => navigate('/admin/reports')}
          title="Click to view AI Assignment & Interview performance reports with Excel export"
        >
          <div className="admin-dashboard-s5" >
            <span className="admin-dashboard-s6" >AI Evaluation Reports</span>
            <div className="admin-dashboard-s36" >
              <FileBarChart size={18} />
            </div>
          </div>
          <div className="admin-dashboard-s37" >
            Reports
          </div>
          <div className="admin-dashboard-s29" >
            Assignment & Interview Results · Excel Export
          </div>
        </Card>
      </div>

      {/* MIDDLE TIER: VISUAL DATA CHARTS & COMPARISONS */}
      <div
        className="admin-dashboard-s38" 
      >
        <CourseEnrollmentBarChart
          courses={coursesBreakdown}
          totalEnrollments={summary.total_enrollments}
        />
        <AtsHistogramChart
          atsDistribution={atsDistribution}
          totalEvaluations={totalAtsEvaluations}
          avgAtsScore={summary.avg_ats_score}
        />
      </div>

      {/* THIRD TIER: PLATFORM RATIOS & ASSESSMENT TELEMETRY */}
      <div
        className="admin-dashboard-s39" 
      >
        <ApplicationStatusDonutChart summary={summary} />
        <CurriculumLevelChart courseLevels={courseLevels} />
        <IntegrityGaugeChart summary={summary} />
      </div>

      {/* MAIN DATA TABLES & ROSTERS SECTION */}
      <Card elevated id="dashboard-tables-section">
        <div
          className="admin-dashboard-s40" 
        >
          {/* Tab Selection */}
          <div className="admin-dashboard-s41" >
            <button
              onClick={() => setActiveTab('OVERVIEW')}
              className="admin-dashboard-s42" style={{ background: activeTab === 'OVERVIEW' ? 'var(--primary)' : 'rgba(255, 255, 255, 0.05)', color: activeTab === 'OVERVIEW' ? '#fff' : 'var(--text-secondary)' }}
            >
              <BarChart3 size={15} />
              <span>Live Courses Roster Summary ({coursesBreakdown.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('ACTIVITY')}
              className="admin-dashboard-s42" style={{ background: activeTab === 'ACTIVITY' ? 'var(--primary)' : 'rgba(255, 255, 255, 0.05)', color: activeTab === 'ACTIVITY' ? '#fff' : 'var(--text-secondary)' }}
            >
              <Activity size={15} />
              <span>Recent Registered Candidates ({recentApplicants.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('APP_DOWNLOADS')}
              className="admin-dashboard-s42" style={{ background: activeTab === 'APP_DOWNLOADS' ? 'var(--primary)' : 'rgba(255, 255, 255, 0.05)', color: activeTab === 'APP_DOWNLOADS' ? '#fff' : 'var(--text-secondary)' }}
            >
              <Download size={15} />
              <span>Windows App Downloads ({appDownloads.length || summary.total_app_downloads || 0})</span>
            </button>
          </div>

          <div className="admin-dashboard-s43" >
            <Link
              to="/admin/enrollments"
              className="admin-dashboard-s44" 
            >
              <span>Manage Candidates & Schedule Exams</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>

        {activeTab === 'OVERVIEW' ? (
          /* Courses Breakdown Table */
          <div>
            {coursesBreakdown.length === 0 ? (
              <p className="admin-dashboard-s45" >
                No active courses configured in database.
              </p>
            ) : (
              <div className="admin-dashboard-s46" >
                <table className="admin-dashboard-s47" >
                  <thead>
                    <tr className="admin-dashboard-s48" >
                      <th className="admin-dashboard-s49" >Course Track Title</th>
                      <th className="admin-dashboard-s49" >Instructor</th>
                      <th className="admin-dashboard-s49" >Level</th>
                      <th className="admin-dashboard-s49" >Registered Candidates</th>
                      <th className="admin-dashboard-s49" >Shortlisted (ATS ≥ 70)</th>
                      <th className="admin-dashboard-s49" >Avg ATS Match</th>
                      <th className="admin-dashboard-s50" >Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {coursesBreakdown.map((course) => {
                      const shortlistPct =
                        course.enrolled_count > 0
                          ? Math.round((course.shortlisted_count / course.enrolled_count) * 100)
                          : 0;

                      return (
                        <tr key={course.id} className="admin-dashboard-s51" >
                          <td className="admin-dashboard-s52" >
                            {course.title}
                          </td>
                          <td className="admin-dashboard-s53" >
                            {course.instructor}
                          </td>
                          <td className="admin-dashboard-s54" >
                            <Badge variant={course.level === 'Advanced' ? 'warning' : 'primary'}>
                              {course.level}
                            </Badge>
                          </td>
                          <td className="admin-dashboard-s54" >
                            <div className="admin-dashboard-s55" >
                              <strong className="admin-dashboard-s56" >{course.enrolled_count}</strong>
                              <span className="admin-dashboard-s57" >
                                ({course.percentage_of_total}% of platform)
                              </span>
                            </div>
                          </td>
                          <td className="admin-dashboard-s54" >
                            <span className="admin-dashboard-s58" >
                              {course.shortlisted_count}
                            </span>
                            <span className="admin-dashboard-s59" >
                              ({shortlistPct}%)
                            </span>
                          </td>
                          <td className="admin-dashboard-s54" >
                            <Badge variant="warning">{course.avg_ats_score}%</Badge>
                          </td>
                          <td className="admin-dashboard-s60" >
                            <Link
                              to={`/admin/courses/${course.id}/roster`}
                              className="btn btn-secondary btn-sm admin-dashboard-s61"
                             
                            >
                              <span>View Roster</span>
                              <ArrowRight size={13} />
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ) : (
          /* Recent Candidate Activity Stream */
          <div>
            <div
              className="admin-dashboard-s62" 
            >
              <Search size={15} color="var(--text-muted)" />
              <input
                type="text"
                placeholder="Search candidates by name, email, or course..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="admin-dashboard-s63" 
              />
            </div>

            {filteredApplicants.length === 0 ? (
              <p className="admin-dashboard-s45" >
                No candidate registrations matching your filter.
              </p>
            ) : (
              <div className="admin-dashboard-s46" >
                <table className="admin-dashboard-s47" >
                  <thead>
                    <tr className="admin-dashboard-s48" >
                      <th className="admin-dashboard-s49" >Candidate</th>
                      <th className="admin-dashboard-s49" >Course Track</th>
                      <th className="admin-dashboard-s49" >ATS Match</th>
                      <th className="admin-dashboard-s49" >Status</th>
                      <th className="admin-dashboard-s49" >Exam Status</th>
                      <th className="admin-dashboard-s49" >Enrolled At</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredApplicants.map((app, idx) => {
                      const isShort = app.application_status === 'shortlisted' || (app.ats_score && app.ats_score >= 70);

                      return (
                        <tr key={idx} className="admin-dashboard-s51" >
                          <td className="admin-dashboard-s54" >
                            <div className="admin-dashboard-s64" >{app.name}</div>
                            <div className="admin-dashboard-s65" >{app.email}</div>
                          </td>
                          <td className="admin-dashboard-s53" >
                            {app.course_title}
                          </td>
                          <td className="admin-dashboard-s54" >
                            {app.ats_score != null ? (
                              <Badge variant={app.ats_score >= 70 ? 'success' : 'danger'}>
                                {app.ats_score}% ATS
                              </Badge>
                            ) : (
                              <span className="admin-dashboard-s66" >Pending</span>
                            )}
                          </td>
                          <td className="admin-dashboard-s54" >
                            <Badge variant={isShort ? 'success' : 'danger'}>
                              {isShort ? 'Shortlisted' : 'Not Shortlisted'}
                            </Badge>
                          </td>
                          <td className="admin-dashboard-s54" >
                            {app.interview_status === 'completed' ? (
                              <Badge variant="success" className="admin-dashboard-s67" >
                                ★ Interview: {app.interview_verdict || 'Passed'} ({Math.round(app.interview_score || 0)}%)
                              </Badge>
                            ) : app.interview_status === 'in_progress' ? (
                              <Badge variant="primary">
                                AI Interview Live
                              </Badge>
                            ) : app.assignment_status === 'submitted' ? (
                              (app.assignment_score ?? 0) >= 50 ? (
                                <Badge variant="success">
                                  ★ AI Interview Qualified ({Math.round(app.assignment_score ?? 0)}%)
                                </Badge>
                              ) : (
                                <Badge variant="warning">
                                  Score: {Math.round(app.assignment_score ?? 0)}% (&lt;50%)
                                </Badge>
                              )
                            ) : app.assignment_scheduled ? (
                              <Badge variant="primary">
                                <Clock size={11} className="admin-dashboard-s68"  /> Scheduled
                              </Badge>
                            ) : (
                              <span className="admin-dashboard-s69" >Unscheduled</span>
                            )}
                          </td>
                          <td className="admin-dashboard-s70" >
                            {formatDate(app.enrolled_at)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === 'APP_DOWNLOADS' && (
          <div>
            <div
              className="admin-dashboard-s71" 
            >
              <div className="admin-dashboard-s72" >
                <Search
                  size={16}
                  className="admin-dashboard-s73" 
                />
                <input
                  type="text"
                  placeholder="Search by candidate name, email, course, or IP..."
                  value={downloadSearchQuery}
                  onChange={(e) => setDownloadSearchQuery(e.target.value)}
                  className="admin-dashboard-s74" 
                />
              </div>

              <div className="admin-dashboard-s75" >
                <span className="admin-dashboard-s76" >
                  Total Downloads: <strong className="admin-dashboard-s34" >{appDownloads.length}</strong> (Unique Candidates: <strong className="admin-dashboard-s77" >{summary.unique_app_downloads || 0}</strong>)
                </span>
                <Link
                  to="/admin/app-downloads"
                  className="admin-dashboard-s78" 
                >
                  <ExternalLink size={13} />
                  <span>Full Screen Page</span>
                </Link>
                <button
                  onClick={fetchAppDownloads}
                  disabled={appDownloadsLoading}
                  className="admin-dashboard-s79" 
                >
                  <RefreshCw size={13} className={appDownloadsLoading ? 'animate-spin' : ''} />
                  <span>Refresh List</span>
                </button>
              </div>
            </div>

            {filteredDownloads.length === 0 ? (
              <div className="admin-dashboard-s80" >
                <Download size={44} className="admin-dashboard-s81"  />
                <h4 className="admin-dashboard-s82" >
                  No Windows Application Downloads Recorded
                </h4>
                <p className="admin-dashboard-s83" >
                  When shortlisted candidates download <strong>AIAssignmentSetup.exe</strong> from their invitation email or portal, their details, timestamp, and client telemetry will appear here in real time.
                </p>
              </div>
            ) : (
              <div className="admin-dashboard-s46" >
                <table className="admin-dashboard-s47" >
                  <thead>
                    <tr className="admin-dashboard-s48" >
                      <th className="admin-dashboard-s49" >Candidate</th>
                      <th className="admin-dashboard-s49" >Target Course / Track</th>
                      <th className="admin-dashboard-s49" >Download Time</th>
                      <th className="admin-dashboard-s49" >Client IP</th>
                      <th className="admin-dashboard-s49" >Platform</th>
                      <th className="admin-dashboard-s50" >Application Installer</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredDownloads.map((dl) => (
                      <tr key={dl.id} className="admin-dashboard-s51" >
                        <td className="admin-dashboard-s54" >
                          <div className="admin-dashboard-s84" >
                            <div
                              className="admin-dashboard-s85" 
                            >
                              {(dl.name || dl.email || 'U')[0].toUpperCase()}
                            </div>
                            <div>
                              <div className="admin-dashboard-s86" >
                                {dl.name || 'Anonymous User'}
                              </div>
                              <div className="admin-dashboard-s87" >
                                {dl.email}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="admin-dashboard-s54" >
                          <span className="admin-dashboard-s88" >
                            {dl.course_title || 'General Assessment'}
                          </span>
                        </td>
                        <td className="admin-dashboard-s89" >
                          <div className="admin-dashboard-s90" >
                            <Clock size={13} color="#94a3b8" />
                            <span>{new Date(dl.downloaded_at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</span>
                          </div>
                        </td>
                        <td className="admin-dashboard-s54" >
                          <span className="admin-dashboard-s91" >
                            {dl.ip_address || 'unknown'}
                          </span>
                        </td>
                        <td className="admin-dashboard-s92"  title={dl.user_agent}>
                          <div className="admin-dashboard-s90" >
                            <Laptop size={13} color="#38bdf8" />
                            <span>{dl.user_agent?.includes('Windows') ? 'Windows Desktop' : (dl.user_agent ? dl.user_agent.slice(0, 25) + '...' : 'Windows Client')}</span>
                          </div>
                        </td>
                        <td className="admin-dashboard-s60" >
                          <Badge variant="success">
                            <CheckCircle size={11} className="admin-dashboard-s93"  />
                            AIAssignmentSetup.exe
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </Card>
    </div>
  );
};

export default AdminDashboard;
