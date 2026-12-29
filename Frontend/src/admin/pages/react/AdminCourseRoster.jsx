import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { adminApi } from "../../../api/adminApi";
import { useToast } from "../../../hooks/useToast";
import Card from "../../../components/common/react/Card";
import Badge from "../../../components/common/react/Badge";
import Button from "../../../components/common/react/Button";
import Modal from "../../../components/common/react/Modal";
import Input from "../../../components/common/react/Input";
import AdminSkeleton from "../../../components/common/react/AdminSkeleton";
import {
  ArrowLeft,
  Users,
  GraduationCap,
  Calendar,
  FileText,
  ExternalLink,
  CheckCircle,
  XCircle,
  Clock,
  Search,
  Filter,
  Sparkles,
  Award,
  Trash2,
  Edit2,
  Mail,
  Send,
} from 'lucide-react';
import { formatDate, getResumeUrl } from "../../../utils/formatters";
import { API_BASE_URL } from "../../../utils/constants";
import "../css/AdminCourseRoster.css";

const AdminCourseRoster = () => {
  const { courseId } = useParams();
  const [rosterData, setRosterData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [actionLoadingId, setActionLoadingId] = useState(null);

  // Edit Candidate Modal State (Full CRUD to Database)
  const [editingStudent, setEditingStudent] = useState(null);
  const [editFormData, setEditFormData] = useState({
    name: '',
    email: '',
    college: '',
    year: '2025',
    ats_score: 75,
    application_status: 'shortlisted',
    unique_code: '',
  });
  const [editLoading, setEditLoading] = useState(false);

  const openEditModal = (student) => {
    setEditingStudent(student);
    setEditFormData({
      name: student.name || '',
      email: student.email || '',
      college: student.college || '',
      year: student.year || '2025',
      ats_score: student.ats_score != null ? student.ats_score : (student.application_status === 'shortlisted' ? 75 : 50),
      application_status: student.application_status || 'shortlisted',
      unique_code: student.unique_code || '',
    });
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editingStudent) return;

    setEditLoading(true);
    try {
      await adminApi.updateEnrollmentStatus(
        courseId,
        editingStudent.user_id,
        {
          name: editFormData.name,
          email: editFormData.email,
          college: editFormData.college,
          year: editFormData.year,
          ats_score: Number(editFormData.ats_score),
          application_status: editFormData.application_status,
          unique_code: editFormData.unique_code,
        }
      );
      toast.success(`Candidate "${editFormData.name}" updated in database successfully!`);
      setEditingStudent(null);
      await fetchRoster();
    } catch (err) {
      toast.error(err.message || 'Failed to update candidate');
    } finally {
      setEditLoading(false);
    }
  };

  // Schedule Modal State
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [scheduleTarget, setScheduleTarget] = useState(null);
  const [scheduleFormData, setScheduleFormData] = useState({
    assignment_datetime: '',
    duration_minutes: 60,
    assignment_policy: `1. Time Limit: The technical simulation must be completed within 60 minutes.\n2. Browser Requirement: Must be opened and completed exclusively in Google Chrome browser.\n3. Proctoring: Ensure active webcam, microphone, and full-screen browser mode.\n4. Zero Tolerance: Tab switching and external code assistance are strictly prohibited.\n5. Submission: Answers must be submitted before the countdown timer expires.`,
    send_email: true,
  });
  const [scheduleLoading, setScheduleLoading] = useState(false);

  const toast = useToast();

  const fetchRoster = async () => {
    setIsLoading(true);
    try {
      const data = await adminApi.getCourseEnrolledUsers(courseId);
      setRosterData(data);
    } catch (err) {
      toast.error(err.message || 'Failed to fetch enrolled students roster');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteEnrollment = async (userId, candidateName) => {
    if (!window.confirm(`Are you sure you want to remove "${candidateName}" from this course roster?`)) {
      return;
    }

    setActionLoadingId(userId);
    try {
      await adminApi.deleteEnrollment(courseId, userId);
      toast.success(`Enrollment for ${candidateName} removed successfully.`);
      const data = await adminApi.getCourseEnrolledUsers(courseId);
      setRosterData(data);
    } catch (err) {
      toast.error(err.message || 'Failed to delete enrollment');
    } finally {
      setActionLoadingId(null);
    }
  };

  const getTomorrowDefaultDateTime = () => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    d.setHours(10, 0, 0, 0);
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  const openScheduleModalSingle = (student) => {
    setScheduleTarget(student);
    setScheduleFormData({
      assignment_datetime: student.assignment_datetime || getTomorrowDefaultDateTime(),
      duration_minutes: student.duration_minutes || 60,
      assignment_policy:
        student.assignment_policy ||
        `1. Time Limit: The technical simulation must be completed within 60 minutes.\n2. Browser Requirement: Must be opened and completed exclusively in Google Chrome browser.\n3. Proctoring: Ensure active webcam, microphone, and full-screen browser mode.\n4. Zero Tolerance: Tab switching and external code assistance are strictly prohibited.\n5. Submission: Answers must be submitted before the countdown timer expires.`,
      send_email: true,
    });
    setIsScheduleModalOpen(true);
  };

  const openScheduleModalBroadcast = () => {
    setScheduleTarget(null);
    setScheduleFormData({
      assignment_datetime: getTomorrowDefaultDateTime(),
      duration_minutes: 60,
      assignment_policy: `1. Time Limit: The technical simulation must be completed within 60 minutes.\n2. Browser Requirement: Must be opened and completed exclusively in Google Chrome browser.\n3. Proctoring: Ensure active webcam, microphone, and full-screen browser mode.\n4. Zero Tolerance: Tab switching and external code assistance are strictly prohibited.\n5. Submission: Answers must be submitted before the countdown timer expires.`,
      send_email: true,
    });
    setIsScheduleModalOpen(true);
  };

  const handleScheduleSubmit = async (e) => {
    e.preventDefault();
    if (!scheduleFormData.assignment_datetime) {
      toast.error('Please specify the assignment date and time');
      return;
    }

    setScheduleLoading(true);
    const submissionPayload = {
      ...scheduleFormData,
      duration_minutes: Number(scheduleFormData.duration_minutes) || 60,
    };
    try {
      if (scheduleTarget) {
        await adminApi.scheduleCandidateAssignment(
          courseId,
          scheduleTarget.user_id,
          submissionPayload
        );
        toast.success(
          scheduleFormData.send_email
            ? `Assignment scheduled & Gmail sent to ${scheduleTarget.name}!`
            : `Assignment scheduled successfully for ${scheduleTarget.name}!`
        );
      } else {
        const res = await adminApi.broadcastCourseAssignment(courseId, submissionPayload);
        toast.success(
          scheduleFormData.send_email
            ? `Assignment scheduled & Gmails sent to ${res.candidates_count || 0} candidate(s)!`
            : `Assignment scheduled for ${res.candidates_count || 0} candidate(s)!`
        );
      }
      setIsScheduleModalOpen(false);
      fetchRoster();
    } catch (err) {
      toast.error(err.message || 'Failed to schedule assignment');
    } finally {
      setScheduleLoading(false);
    }
  };



  const [sendingEmailUserId, setSendingEmailUserId] = useState(null);

  const handleSendAssignmentEmail = async (student) => {
    const uid = student.user_id || student.email;
    setSendingEmailUserId(uid);
    const gmailTab = window.open('about:blank', '_blank');
    try {
      const draft = await adminApi.getCandidateEmailDraft(courseId, student.user_id);
      if (draft?.gmail_compose_url && gmailTab) {
        gmailTab.location.href = draft.gmail_compose_url;
        toast.success(`Opened Gmail draft with passcode ${draft.unique_code} for ${student.name}!`);
      } else {
        if (gmailTab) gmailTab.close();
        toast.error('Could not generate Gmail draft from backend.');
      }
    } catch (err) {
      if (gmailTab) gmailTab.close();
      toast.error(err.message || 'Failed to load email draft from backend');
    } finally {
      setSendingEmailUserId(null);
    }
  };

  useEffect(() => {
    fetchRoster();
  }, [courseId]);

  if (isLoading) {
    return <AdminSkeleton variant="table" metricsCount={3} rows={6} />;
  }

  if (!rosterData) {
    return (
      <div className="admin-course-roster-s1" >
        <h3>Course Roster Not Found</h3>
        <Link to="/admin/courses" className="btn btn-primary admin-course-roster-s2">
          Back to Courses
        </Link>
      </div>
    );
  }

  const { course_title, total_enrolled_count = 0, enrolled_users = [] } = rosterData;

  const isShortlisted = (student) =>
    student.application_status === 'shortlisted' || (student.ats_score != null && student.ats_score >= 70);

  const isRejected = (student) =>
    student.application_status === 'rejected' || (student.ats_score != null && student.ats_score < 70);

  const isReschedulable = (student) => isShortlisted(student) && Boolean(student.assignment_datetime);

  const shortlistedCount = enrolled_users.filter(isShortlisted).length;
  const rejectedCount = enrolled_users.filter(isRejected).length;
  const rescheduledCount = enrolled_users.filter(isReschedulable).length;
  const pendingCount = Math.max(0, enrolled_users.length - shortlistedCount - rejectedCount);

  // Filter logic
  const filteredUsers = enrolled_users.filter((student) => {
    const matchesSearch =
      (student.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (student.email || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (student.college || '').toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (statusFilter === 'SHORTLISTED') return isShortlisted(student);
    if (statusFilter === 'NOT_SHORTLISTED') return isRejected(student);
    if (statusFilter === 'RESCHEDULE') return isReschedulable(student);
    if (statusFilter === 'PENDING') return !isShortlisted(student) && !isRejected(student);

    return true;
  });

  return (
    <div className="animate-fade-in">
      {/* Navigation & Header */}
      <Link
        to="/admin/courses"
        className="admin-course-roster-s3" 
      >
        <ArrowLeft size={16} />
        <span>Back to Courses List</span>
      </Link>

      <div
        className="admin-course-roster-s4" 
      >
        <div>
          <div className="admin-course-roster-s5" >
            <h2 className="admin-course-roster-s6" >{course_title}</h2>
            <Badge variant="primary">{total_enrolled_count} Total Enrolled</Badge>
          </div>
          <p className="admin-course-roster-s7" >
            Candidate profiles, ATS scores, and shortlisting status for this course.
          </p>
        </div>

        {shortlistedCount > 0 && (
          <Button
            variant="secondary"
            size="sm"
            icon={<Calendar size={14} />}
            onClick={openScheduleModalBroadcast}
            className="admin-course-roster-s8" 
          >
            Schedule Course Assignment ({shortlistedCount})
          </Button>
        )}
      </div>

      {/* Summary KPI Cards */}
      <div
        className="admin-course-roster-s9" 
      >
        <Card className="admin-course-roster-s10" >
          <div className="admin-course-roster-s11" >
            <span>Total Enrolled</span>
            <Users size={16} color="var(--primary)" />
          </div>
          <div className="admin-course-roster-s12" >
            {total_enrolled_count}
          </div>
          <div className="admin-course-roster-s13" >
            All candidate applications
          </div>
        </Card>

        <Card className="admin-course-roster-s14" >
          <div className="admin-course-roster-s11" >
            <span>Shortlisted</span>
            <CheckCircle size={16} color="#10b981" />
          </div>
          <div className="admin-course-roster-s15" >
            {shortlistedCount}
          </div>
          <div className="admin-course-roster-s16" >
            ATS Match ≥ 70% (Qualified)
          </div>
        </Card>

        <Card className="admin-course-roster-s17" >
          <div className="admin-course-roster-s11" >
            <span>Not Shortlisted</span>
            <XCircle size={16} color="#f43f5e" />
          </div>
          <div className="admin-course-roster-s18" >
            {rejectedCount}
          </div>
          <div className="admin-course-roster-s19" >
            ATS Match &lt; 70% (Below threshold)
          </div>
        </Card>

        {pendingCount > 0 && (
          <Card className="admin-course-roster-s20" >
            <div className="admin-course-roster-s11" >
              <span>Under Review</span>
              <Clock size={16} color="#f59e0b" />
            </div>
            <div className="admin-course-roster-s21" >
              {pendingCount}
            </div>
            <div className="admin-course-roster-s22" >
              Pending ATS evaluation
            </div>
          </Card>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div
        className="glass-panel admin-course-roster-s23"
       
      >
        <div className="admin-course-roster-s24" >
          <Search size={16} color="var(--text-muted)" />
          <input
            type="text"
            placeholder="Search by candidate name, email, college..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="admin-course-roster-s25" 
          />
        </div>

        <div className="admin-course-roster-status-wrap">
          <span className="admin-course-roster-status-label">Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="admin-course-roster-status-select"
          >
            <option value="ALL">All ({total_enrolled_count})</option>
            <option value="SHORTLISTED">Shortlisted ({shortlistedCount})</option>
            <option value="NOT_SHORTLISTED">Not Shortlisted ({rejectedCount})</option>
            <option value="RESCHEDULE">Reschedule Candidate ({rescheduledCount})</option>
          </select>
        </div>
      </div>

      {/* Roster Table */}
      <Card>
        {filteredUsers.length === 0 ? (
          <div className="admin-course-roster-s28" >
            <Users size={48} color="var(--text-muted)" className="admin-course-roster-s29"  />
            <h3 className="admin-course-roster-s30" >No Candidates Found</h3>
            <p className="admin-course-roster-s7" >
              {searchQuery || statusFilter !== 'ALL'
                ? 'No enrolled candidates match the current filter or search criteria.'
                : 'Candidates who apply and submit their resumes from the catalog will appear here.'}
            </p>
          </div>
        ) : (
          <div className="admin-course-roster-s31" >
            <table className="admin-course-roster-s32" >
              <thead>
                <tr className="admin-course-roster-s33" >
                  <th className="admin-course-roster-s34" >Candidate</th>
                  <th className="admin-course-roster-s34" >College & Year</th>
                  <th className="admin-course-roster-s34" >ATS Match</th>
                  <th className="admin-course-roster-s34" >Shortlist Status</th>
                  <th className="admin-course-roster-s34" >Enrolled On</th>
                  <th className="admin-course-roster-s34" >Resume File</th>
                  <th className="admin-course-roster-s35" >Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((student, idx) => {
                  const shortlisted = isShortlisted(student);
                  const rejected = isRejected(student);
                  const isBusy = actionLoadingId === (student.user_id || student.email);

                  return (
                    <tr key={student.user_id || idx} className="admin-course-roster-s36" >
                      {/* Candidate Name & Email */}
                      <td className="admin-course-roster-s34" >
                        <div className="admin-course-roster-s37" >
                          {student.name}
                        </div>
                        <div className="admin-course-roster-s38" >
                          {student.email}
                        </div>
                      </td>

                      {/* College & Year */}
                      <td className="admin-course-roster-s39" >
                        <div className="admin-course-roster-s40" >
                          <GraduationCap size={15} color="#818cf8" />
                          <span>{student.college || 'N/A'}</span>
                        </div>
                        {student.year && (
                          <div className="admin-course-roster-s41" >
                            Graduation: {student.year}
                          </div>
                        )}
                      </td>

                      {/* ATS Score */}
                      <td className="admin-course-roster-s34" >
                        {student.ats_score != null ? (
                          <div>
                            <div className="admin-course-roster-s42" >
                              <span
                                className="admin-course-roster-s43" style={{ color: student.ats_score >= 70 ? '#10b981' : '#f43f5e' }}
                              >
                                {student.ats_score}%
                              </span>
                              <span className="admin-course-roster-s44" >
                                {student.ats_score >= 70 ? 'Pass' : 'Low'}
                              </span>
                            </div>
                            <div
                              className="admin-course-roster-s45" 
                            >
                              <div
                                className="admin-course-roster-s46" style={{ width: `${Math.min(100, student.ats_score)}%`, background: student.ats_score >= 70 ? '#10b981' : '#f43f5e' }}
                              />
                            </div>
                          </div>
                        ) : (
                          <span className="admin-course-roster-s47" >Pending</span>
                        )}
                      </td>

                      {/* Shortlist Status */}
                      <td className="admin-course-roster-s34" >
                        {shortlisted ? (
                          <div>
                            <div
                              className="admin-course-roster-s48" 
                            >
                              <CheckCircle size={14} color="#10b981" />
                              <span>Shortlisted</span>
                            </div>

                            {student.interview_status === 'completed' ? (
                              <div className="admin-course-roster-s49" >
                                <Badge variant="success" className="admin-course-roster-s50" >
                                  ★ Interview: {student.interview_verdict || 'Completed'} ({Math.round(student.interview_score || 0)}%)
                                </Badge>
                              </div>
                            ) : student.assignment_status === 'submitted' ? (
                              <div className="admin-course-roster-s49" >
                                {(student.assignment_score ?? 0) >= 50 ? (
                                  <Badge variant="success" className="admin-course-roster-s50" >
                                    ★ AI Interview Qualified ({Math.round(student.assignment_score ?? 0)}%)
                                  </Badge>
                                ) : (
                                  <Badge variant="warning" className="admin-course-roster-s50" >
                                    Score: {Math.round(student.assignment_score ?? 0)}% (&lt;50%)
                                  </Badge>
                                )}
                              </div>
                            ) : student.assignment_datetime ? (
                              <>
                                <div
                                  className="admin-course-roster-s51" 
                                >
                                  <Calendar size={11} color="#38bdf8" />
                                  <span>{student.assignment_datetime.replace('T', ' ')} ({student.duration_minutes || 60}m)</span>
                                  {student.assignment_email_sent_at && (
                                    <span
                                      title="Gmail notification sent"
                                      className="admin-course-roster-s52" 
                                    >
                                      <Mail size={11} />
                                    </span>
                                  )}
                                </div>
                                {student.unique_code && (
                                  <div className="admin-course-roster-s53" >
                                    <span>Passcode:</span>
                                    <code className="admin-course-roster-s54" >{student.unique_code}</code>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const link = `${window.location.origin}/assignment/${student.assignment_token}`;
                                        navigator.clipboard.writeText(`Candidate: ${student.name}\nExam Link: ${link}\nExam Passcode: ${student.unique_code}\nRegistered Email: ${student.email}`);
                                        toast.success(`Copied Exam Link & Passcode for ${student.name}!`);
                                      }}
                                      className="admin-course-roster-s55" 
                                      title="Copy Exam Link & Passcode"
                                    >
                                      📋 Copy
                                    </button>
                                  </div>
                                )}
                              </>
                            ) : (
                              <div
                                className="admin-course-roster-s56" 
                              >
                                <Clock size={11} color="#f59e0b" />
                                <span>Schedule Pending</span>
                              </div>
                            )}
                          </div>
                        ) : rejected ? (
                          <div
                            className="admin-course-roster-s57" 
                          >
                            <XCircle size={14} color="#f43f5e" />
                            <span>Not Shortlisted</span>
                          </div>
                        ) : (
                          <div
                            className="admin-course-roster-s58" 
                          >
                            <Clock size={14} color="#f59e0b" />
                            <span>Under Review</span>
                          </div>
                        )}
                      </td>

                      {/* Enrolled At Date */}
                      <td className="admin-course-roster-s59" >
                        {formatDate(student.enrolled_at)}
                      </td>

                      {/* Resume Document Link */}
                      <td className="admin-course-roster-s34" >
                        {student.resume_path ? (
                          <a
                            href={getResumeUrl(student.resume_path)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-secondary btn-sm admin-course-roster-s60"
                           
                          >
                            <FileText size={14} />
                            <span>Resume</span>
                            <ExternalLink size={12} />
                          </a>
                        ) : (
                          <span className="admin-course-roster-s47" >No file</span>
                        )}
                      </td>

                      {/* Action buttons (Schedule & Delete) */}
                      <td className="admin-course-roster-s61" >
                        <div className="admin-course-roster-s62" >
                          {/* 1) Schedule / Reschedule */}
                          {shortlisted && (
                            <button
                              onClick={() => openScheduleModalSingle(student)}
                              className="btn btn-secondary btn-sm admin-course-roster-s63"
                              style={{ background: student.assignment_datetime ? 'rgba(56, 189, 248, 0.15)' : 'rgba(56, 189, 248, 0.08)' }}
                              title="Schedule Assignment Date & Time + Send Gmail"
                            >
                              <Calendar size={13} />
                              <span>{student.assignment_datetime ? 'Reschedule' : 'Schedule'}</span>
                            </button>
                          )}

                          {/* 1.5) Send Assignment Email Automatically */}
                          {shortlisted && student.assignment_token && (
                            <button
                              type="button"
                              disabled={sendingEmailUserId === (student.user_id || student.email)}
                              onClick={() => handleSendAssignmentEmail(student)}
                              title="Send official assignment invitation email automatically to candidate"
                              className="btn btn-secondary btn-sm admin-course-roster-s64"
                             
                            >
                              <Send size={12} />
                              <span>{sendingEmailUserId === (student.user_id || student.email) ? 'Sending...' : 'Send Email'}</span>
                            </button>
                          )}

                          {/* 2) Edit */}
                          <button
                            onClick={() => openEditModal(student)}
                            className="btn btn-secondary btn-sm admin-course-roster-s65"
                           
                            title="Edit candidate details in database"
                          >
                            <Edit2 size={13} />
                            <span>Edit</span>
                          </button>

                          {/* 3) Delete */}
                          <button
                            onClick={() => handleDeleteEnrollment(student.user_id, student.name)}
                            disabled={isBusy}
                            className="btn btn-secondary btn-sm admin-course-roster-s66"
                           
                            title="Delete enrollment"
                          >
                            <Trash2 size={13} />
                            <span>Delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Schedule Assignment Modal */}
      {isScheduleModalOpen && (
        <Modal
          isOpen={isScheduleModalOpen}
          onClose={() => setIsScheduleModalOpen(false)}
          title={
            scheduleTarget
              ? `Schedule Assignment: ${scheduleTarget.name}`
              : `Schedule Assignment for Shortlisted Candidates (${shortlistedCount})`
          }
          maxWidth="640px"
        >
          <form onSubmit={handleScheduleSubmit}>
            <div
              className="admin-course-roster-s67" 
            >
              {scheduleTarget ? (
                <div>
                  <div className="admin-course-roster-s68" >
                    Candidate: {scheduleTarget.name} ({scheduleTarget.email})
                  </div>
                  <div className="admin-course-roster-s69" >
                    Course Track: <strong className="admin-course-roster-s70" >{course_title}</strong>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="admin-course-roster-s68" >
                    Broadcast to All Shortlisted Candidates ({shortlistedCount})
                  </div>
                  <div className="admin-course-roster-s69" >
                    An official Gmail will be dispatched to each shortlisted student with the scheduled date, time, policy rules, and test link.
                  </div>
                </div>
              )}
            </div>

            <div className="admin-course-roster-s71" >
              <div>
                <label className="admin-course-roster-s72" >
                  Assignment Date & Time *
                </label>
                <input
                  type="datetime-local"
                  required
                  value={scheduleFormData.assignment_datetime}
                  onChange={(e) =>
                    setScheduleFormData({ ...scheduleFormData, assignment_datetime: e.target.value })
                  }
                  className="admin-course-roster-s73" 
                />
              </div>

              <div>
                <label className="admin-course-roster-s72" >
                  Duration (Minutes)
                </label>
                <input
                  type="number"
                  min="15"
                  max="360"
                  required
                  placeholder="60"
                  value={scheduleFormData.duration_minutes ?? ''}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === '') {
                      setScheduleFormData({ ...scheduleFormData, duration_minutes: '' });
                    } else {
                      const parsed = parseInt(val, 10);
                      setScheduleFormData({
                        ...scheduleFormData,
                        duration_minutes: isNaN(parsed) ? '' : parsed,
                      });
                    }
                  }}
                  onBlur={(e) => {
                    const parsed = parseInt(e.target.value, 10);
                    if (isNaN(parsed) || parsed < 1) {
                      setScheduleFormData({ ...scheduleFormData, duration_minutes: 60 });
                    }
                  }}
                  className="admin-course-roster-s74" 
                />
              </div>
            </div>

            <div className="admin-course-roster-s75" >
              <label className="admin-course-roster-s72" >
                Assignment Policy & Proctoring Guidelines *
              </label>
              <textarea
                rows={5}
                required
                value={scheduleFormData.assignment_policy}
                onChange={(e) =>
                  setScheduleFormData({ ...scheduleFormData, assignment_policy: e.target.value })
                }
                className="admin-course-roster-s76" 
              />
              <p className="admin-course-roster-s77" >
                Included in the email and candidate portal before launching the assessment simulation.
              </p>
            </div>

            <div
              className="admin-course-roster-s78" 
            >
              <input
                type="checkbox"
                id="rosterSendGmailCheck"
                checked={scheduleFormData.send_email}
                onChange={(e) =>
                  setScheduleFormData({ ...scheduleFormData, send_email: e.target.checked })
                }
                className="admin-course-roster-s79" 
              />
              <label htmlFor="rosterSendGmailCheck" className="admin-course-roster-s80" >
                <strong className="admin-course-roster-s81" >Dispatch Gmail Notification Automatically</strong>
                <p className="admin-course-roster-s82" >
                  Sends an official email with scheduled date & time, policy guidelines, and test link.
                </p>
              </label>
            </div>

            <div className="admin-course-roster-s83" >
              <Button type="button" variant="secondary" onClick={() => setIsScheduleModalOpen(false)}>
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                isLoading={scheduleLoading}
                icon={<Send size={15} />}
              >
                {scheduleFormData.send_email ? 'Schedule & Send Gmail' : 'Save Schedule'}
              </Button>
            </div>
          </form>
        </Modal>
      )}
      {/* Edit Candidate Modal (Full CRUD to Database) */}
      {editingStudent && (
        <Modal
          isOpen={!!editingStudent}
          onClose={() => setEditingStudent(null)}
          title={`Edit Candidate: ${editingStudent.name}`}
        >
          <form onSubmit={handleEditSubmit} className="admin-course-roster-s84" >
            <p className="admin-course-roster-s85" >
              Course: <strong className="admin-course-roster-s70" >{rosterData?.course_title}</strong>
            </p>

            <div className="admin-course-roster-s86" >
              <Input
                id="editName"
                label="Candidate Full Name *"
                value={editFormData.name}
                onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                required
              />
              <Input
                id="editEmail"
                type="email"
                label="Email Address *"
                value={editFormData.email}
                onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                required
              />
            </div>

            <div className="admin-course-roster-s86" >
              <Input
                id="editCollege"
                label="College / Institute"
                value={editFormData.college}
                onChange={(e) => setEditFormData({ ...editFormData, college: e.target.value })}
                placeholder="e.g. Stanford University"
              />
              <Input
                id="editYear"
                label="Graduation Year"
                value={editFormData.year}
                onChange={(e) => setEditFormData({ ...editFormData, year: e.target.value })}
                placeholder="e.g. 2025"
              />
            </div>

            <div className="admin-course-roster-s86" >
              <div>
                <label className="admin-course-roster-s72" >
                  Application Status *
                </label>
                <select
                  value={editFormData.application_status}
                  onChange={(e) => setEditFormData({ ...editFormData, application_status: e.target.value })}
                  className="admin-course-roster-s74" 
                >
                  <option value="shortlisted">Shortlisted (Passed threshold)</option>
                  <option value="rejected">Not Shortlisted (Rejected)</option>
                  <option value="pending">Under Review / Pending</option>
                </select>
              </div>

              <Input
                id="editAtsScore"
                type="number"
                label="ATS Match Score (%) *"
                value={editFormData.ats_score}
                onChange={(e) => setEditFormData({ ...editFormData, ats_score: e.target.value })}
                min="0"
                max="100"
                required
              />
            </div>

            <Input
              id="editUniqueCode"
              label="Unique Exam Code"
              value={editFormData.unique_code}
              onChange={(e) => setEditFormData({ ...editFormData, unique_code: e.target.value })}
              placeholder="e.g. 482910"
            />

            <div className="admin-course-roster-s87" >
              <Button type="button" variant="secondary" onClick={() => setEditingStudent(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" isLoading={editLoading}>
                Save Changes to Database
              </Button>
            </div>
          </form>
        </Modal>
      )}

    </div>
  );
};

export default AdminCourseRoster;
