import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { courseApi } from '../../../api/courseApi';
import { useAuth } from '../../../hooks/useAuth';
import { useToast } from '../../../hooks/useToast';
import AdminSkeleton from '../../../components/common/react/AdminSkeleton';
import Button from '../../../components/common/react/Button';
import {
  GraduationCap,
  Mail,
  BookOpen,
  Briefcase,
  Code2,
  Mic,
  Award,
  CheckCircle,
  Calendar,
} from 'lucide-react';
import '../css/UserProfile.css';

const UserProfile = () => {
  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useAuth();
  const toast = useToast();

  useEffect(() => {
    let cancelled = false;
    const loadProfile = async () => {
      setIsLoading(true);
      try {
        const data = await courseApi.getProfile();
        if (!cancelled) setProfile(data);
      } catch (err) {
        // Fallback: build profile from courses + current auth user if /profile is not yet deployed
        try {
          const courses = await courseApi.getCourses();
          const enrolled = (courses || []).filter((c) => c.is_enrolled);
          const scores = enrolled
            .map((c) => c.ats_score)
            .filter((s) => typeof s === 'number');
          const avgAts = scores.length
            ? Number((scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1))
            : 0;
          const bestAts = scores.length ? Math.max(...scores) : 0;
          const shortlisted = enrolled.filter((c) => c.application_status === 'shortlisted').length;
          const completedExams = enrolled.filter((c) => c.assignment_status === 'submitted').length;
          const completedInterviews = enrolled.filter((c) => c.interview_status === 'completed').length;

          if (!cancelled) {
            setProfile({
              name: user?.name || user?.email?.split('@')[0] || 'Candidate',
              email: user?.email || '',
              role: user?.role || 'user',
              college: 'Candidate Profile',
              year: '',
              joined_at: '',
              total_candidates: 1,
              avg_ats_score: avgAts,
              best_ats_score: bestAts,
              shortlisted_count: shortlisted,
              course_applications_count: enrolled.length,
              job_applications_count: 0,
              completed_exams: completedExams,
              total_exams: shortlisted,
              avg_exam_score: 0,
              completed_interviews: completedInterviews,
              total_interviews: 0,
              total_submissions: enrolled.length + completedExams + completedInterviews,
              active_days: enrolled.length > 0 ? 1 : 0,
              badges: shortlisted > 0 ? [{ id: 'shortlisted', label: 'ATS Shortlisted', tier: 'success' }] : [],
              top_skills: [],
              ats_history: enrolled.map((c) => ({
                title: c.title,
                ats_score: c.ats_score || 0,
                status: c.application_status || 'pending',
              })),
              assessment_graph: [
                ...enrolled
                  .filter((c) => c.assignment_status === 'submitted' || c.assignment_score != null)
                  .map((c) => ({
                    type: 'AI Assignment',
                    title: c.title,
                    score: c.assignment_score ?? 0,
                    date: '',
                  })),
                ...enrolled
                  .filter((c) => c.interview_status === 'completed' || c.interview_score != null)
                  .map((c) => ({
                    type: 'AI Interview',
                    title: c.title,
                    score: c.interview_score ?? 0,
                    date: '',
                  })),
              ],
              heatmap: [],
            });
          }
        } catch (fallbackErr) {
          if (!cancelled) toast.error(err.message || 'Failed to load candidate profile');
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };
    loadProfile();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getInitials = (name) => {
    const parts = (name || '').trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'U';
    if (parts.length === 1) return parts[0][0].toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  };

  if (isLoading) {
    return (
      <div className="page-wrapper profile-page">
        <div className="app-container">
          <AdminSkeleton variant="detail" showHeader={false} metricsCount={3} showFilterBar={false} rows={4} />
        </div>
      </div>
    );
  }

  if (!profile) return null;

  // Group 168-day heatmap into 24 columns of 7 days
  const weeks = [];
  const hm = profile.heatmap || [];
  for (let i = 0; i < hm.length; i += 7) {
    weeks.push(hm.slice(i, i + 7));
  }

  return (
    <div className="page-wrapper profile-page">
      <div className="app-container">
        <div className="profile-layout">
          {/* Left Profile Sidebar */}
          <aside className="profile-sidebar">
            <div className="profile-card">
              <div className="profile-identity">
                <div className="profile-avatar-lg">{getInitials(profile.name)}</div>
                <div>
                  <div className="profile-name">{profile.name}</div>
                  <div className="profile-email">{profile.email}</div>
                  <div className="profile-rank">
                    Best ATS: <strong>{profile.best_ats_score}%</strong>
                  </div>
                </div>
              </div>

              <div className="profile-meta-list">
                <div className="profile-meta-item">
                  <GraduationCap size={15} color="#38bdf8" />
                  <span>{profile.college}{profile.year ? ` (${profile.year})` : ''}</span>
                </div>
                <div className="profile-meta-item">
                  <Mail size={15} color="#a5b4fc" />
                  <span>{profile.email}</span>
                </div>
                {profile.joined_at && (
                  <div className="profile-meta-item">
                    <Calendar size={15} color="#34d399" />
                    <span>Joined {profile.joined_at}</span>
                  </div>
                )}
              </div>

              <div style={{ marginTop: '1rem' }}>
                <Link to="/my-enrollments">
                  <Button variant="secondary" fullWidth size="sm">
                    View My Applications
                  </Button>
                </Link>
              </div>
            </div>

            {/* Platform Stats */}
            <div className="profile-card">
              <div className="profile-section-title">Platform Stats</div>
              <div className="profile-stats-list">
                <div className="profile-stat-row">
                  <span><BookOpen size={14} color="#38bdf8" /> Courses Applied</span>
                  <span className="profile-stat-val">{profile.course_applications_count}</span>
                </div>
                <div className="profile-stat-row">
                  <span><Briefcase size={14} color="#a5b4fc" /> Jobs Applied</span>
                  <span className="profile-stat-val">{profile.job_applications_count}</span>
                </div>
                <div className="profile-stat-row">
                  <span><CheckCircle size={14} color="#34d399" /> ATS Shortlisted</span>
                  <span className="profile-stat-val">{profile.shortlisted_count}</span>
                </div>
                <div className="profile-stat-row">
                  <span><Code2 size={14} color="#fbbf24" /> Coding Exams Done</span>
                  <span className="profile-stat-val">{profile.completed_exams}</span>
                </div>
                <div className="profile-stat-row">
                  <span><Mic size={14} color="#c084fc" /> AI Interviews Done</span>
                  <span className="profile-stat-val">{profile.completed_interviews}</span>
                </div>
              </div>
            </div>

            {/* Top Resume Skills */}
            <div className="profile-card">
              <div className="profile-section-title">Resume Skills</div>
              {profile.top_skills && profile.top_skills.length > 0 ? (
                <div className="profile-skills-list">
                  {profile.top_skills.map((sk) => (
                    <div key={sk.name} className="profile-skill-row">
                      <span className="profile-skill-chip">{sk.name}</span>
                      <span className="profile-skill-count">{sk.count}× matched</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="profile-empty-note">Apply with your resume to see detected skills.</p>
              )}
            </div>
          </aside>

          {/* Right Main Analytics Column */}
          <main className="profile-main">
            {/* Top ATS & Score Trend Card */}
            <div className="profile-card">
              <div className="profile-rating-top">
                <div className="profile-kpi-group">
                  <div>
                    <div className="profile-kpi-label">Avg ATS Rating</div>
                    <div className="profile-kpi-val profile-kpi-val--accent">{profile.avg_ats_score}%</div>
                  </div>
                  <div>
                    <div className="profile-kpi-label">Best ATS Score</div>
                    <div className="profile-kpi-val">{profile.best_ats_score}%</div>
                  </div>
                  <div>
                    <div className="profile-kpi-label">Avg Coding Score</div>
                    <div className="profile-kpi-val">{profile.avg_exam_score}%</div>
                  </div>
                  <div>
                    <div className="profile-kpi-label">Platform Pool</div>
                    <div className="profile-kpi-val">{profile.total_candidates}</div>
                  </div>
                </div>
              </div>

              {profile.ats_history && profile.ats_history.length > 0 ? (
                <div className="profile-trend-bars">
                  {profile.ats_history.map((item, idx) => (
                    <div
                      key={idx}
                      className="profile-trend-bar"
                      style={{ height: `${Math.max(12, item.ats_score || 0)}%` }}
                      title={`${item.title}: ${item.ats_score}% (${item.status})`}
                    />
                  ))}
                </div>
              ) : (
                <p className="profile-empty-note">No ATS applications submitted yet.</p>
              )}
            </div>

            {/* Middle Row: Progress Ring + Badges */}
            <div className="profile-mid-grid">
              <div className="profile-card">
                <div className="profile-section-title">Applications &amp; Assessments</div>
                <div className="profile-ring-wrap">
                  <div className="profile-ring-circle">
                    <span className="profile-ring-num">{profile.total_submissions}</span>
                    <span className="profile-ring-sub">Completed</span>
                  </div>

                  <div className="profile-tier-list">
                    <div className="profile-tier-box">
                      <span className="profile-tier-label--emerald">Shortlisted</span>
                      <span className="profile-stat-val">{profile.shortlisted_count}</span>
                    </div>
                    <div className="profile-tier-box">
                      <span className="profile-tier-label--cyan">Coding Exams</span>
                      <span className="profile-stat-val">{profile.completed_exams}/{profile.total_exams}</span>
                    </div>
                    <div className="profile-tier-box">
                      <span className="profile-tier-label--indigo">AI Interviews</span>
                      <span className="profile-stat-val">{profile.completed_interviews}/{profile.total_interviews}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="profile-card">
                <div className="profile-section-title">Badges Earned ({profile.badges?.length || 0})</div>
                {profile.badges && profile.badges.length > 0 ? (
                  <div className="profile-badges-grid">
                    {profile.badges.map((b) => (
                      <div key={b.id} className="profile-badge-item">
                        <Award size={16} color="#fbbf24" />
                        <span>{b.label}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="profile-empty-note">Apply to courses or jobs to unlock badges.</p>
                )}
              </div>
            </div>

            {/* Bottom Performance Graph from Completed AI Assignments & AI Interviews */}
            <div className="profile-card">
              <div className="profile-heatmap-header">
                <div className="profile-section-title" style={{ marginBottom: 0 }}>
                  AI Assignment &amp; AI Interview Performance Graph
                </div>
                <div className="profile-graph-legend">
                  <span className="profile-legend-item">
                    <span className="profile-legend-dot profile-legend-dot--assignment" />
                    AI Assignment ({profile.completed_exams})
                  </span>
                  <span className="profile-legend-item">
                    <span className="profile-legend-dot profile-legend-dot--interview" />
                    AI Interview ({profile.completed_interviews})
                  </span>
                </div>
              </div>

              {profile.assessment_graph && profile.assessment_graph.length > 0 ? (
                <div className="profile-chart-bars">
                  {profile.assessment_graph.map((pt, idx) => {
                    const isInterview = pt.type === 'AI Interview';
                    const pct = Math.max(8, Math.min(100, Number(pt.score) || 0));
                    return (
                      <div key={idx} className="profile-chart-col" title={`${pt.type}: ${pt.title} (${pt.score}%)`}>
                        <span className="profile-chart-score">{pt.score}%</span>
                        <div className="profile-chart-track">
                          <div
                            className={`profile-chart-fill ${
                              isInterview ? 'profile-chart-fill--interview' : 'profile-chart-fill--assignment'
                            }`}
                            style={{ height: `${pct}%` }}
                          />
                        </div>
                        <span className="profile-chart-label">{pt.title}</span>
                        <span className="profile-chart-date">{pt.type}{pt.date ? ` • ${pt.date}` : ''}</span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="profile-empty-note">
                  Complete an AI Assignment or AI Interview to generate your performance graph.
                </p>
              )}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
