import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { adminApi } from "../../../api/adminApi";
import { useToast } from "../../../hooks/useToast";
import Card from "../../../components/common/react/Card";
import Badge from "../../../components/common/react/Badge";
import Button from "../../../components/common/react/Button";
import Input from "../../../components/common/react/Input";
import Modal from "../../../components/common/react/Modal";
import Loader from "../../../components/common/react/Loader";
import {
  Users,
  CheckCircle,
  XCircle,
  Clock,
  BookOpen,
  Search,
  Filter,
  FileText,
  ExternalLink,
  GraduationCap,
  Plus,
  Trash2,
  Edit2,
  RefreshCw,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  UserPlus,
  Calendar,
  Mail,
  Send,
  AlertCircle,
  Download,
} from 'lucide-react';
import { formatDate, getResumeUrl } from "../../../utils/formatters";
import { API_BASE_URL } from "../../../utils/constants";
import "../css/AdminEnrollments.css";

const AdminEnrollments = () => {
  const [searchParams] = useSearchParams();
  const initialStatus = (searchParams.get('status') || 'ALL').toUpperCase();

  const [courses, setCourses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState(
    ['ALL', 'SHORTLISTED', 'NOT_SHORTLISTED'].includes(initialStatus) ? initialStatus : 'ALL'
  );
  const [selectedCourseFilter, setSelectedCourseFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [actionLoadingId, setActionLoadingId] = useState(null);

  // Manual Enroll Modal State
  const [isEnrollModalOpen, setIsEnrollModalOpen] = useState(false);
  const [enrollFormData, setEnrollFormData] = useState({
    course_id: '',
    name: '',
    email: '',
    college: '',
    year: '2025',
    ats_score: 80,
    application_status: 'shortlisted',
  });
  const [enrollLoading, setEnrollLoading] = useState(false);

  // Edit Candidate Modal State (Full CRUD)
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

  // Schedule Assignment Modal State
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [scheduleTarget, setScheduleTarget] = useState(null); // null = broadcast
  const [scheduleTargetCourseId, setScheduleTargetCourseId] = useState('');
  const [scheduleFormData, setScheduleFormData] = useState({
    assignment_datetime: '',
    duration_minutes: 60,
    assignment_policy: `1. Time Limit: The technical simulation must be completed within 60 minutes.\n2. Browser Requirement: Must be opened and completed exclusively in Google Chrome browser.\n3. Proctoring: Ensure active webcam, microphone, and full-screen browser mode.\n4. Zero Tolerance: Tab switching and external code assistance are strictly prohibited.\n5. Submission: Answers must be submitted before the countdown timer expires.`,
    send_email: true,
  });
  const [scheduleLoading, setScheduleLoading] = useState(false);

  const toast = useToast();

  const fetchEnrollments = async () => {
    setIsLoading(true);
    try {
      const data = await adminApi.listCourses();
      setCourses(data || []);
      if (data && data.length > 0 && !enrollFormData.course_id) {
        setEnrollFormData((prev) => ({ ...prev, course_id: data[0].id }));
      }
    } catch (err) {
      toast.error(err.message || 'Failed to load course enrollments');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchEnrollments();
  }, []);

  useEffect(() => {
    const qStatus = (searchParams.get('status') || '').toUpperCase();
    if (['ALL', 'SHORTLISTED', 'NOT_SHORTLISTED', 'RESCHEDULE'].includes(qStatus)) {
      setStatusFilter(qStatus);
    }
  }, [searchParams]);

  // Aggregate all enrolled candidates across all courses
  const allApplicants = courses.flatMap((course) =>
    (course.enrolled_students || []).map((student) => ({
      ...student,
      course_id: course.id,
      course_title: course.title,
    }))
  );

  const isShortlisted = (s) =>
    s.application_status === 'shortlisted' || (s.ats_score != null && s.ats_score >= 70);

  const isRejected = (s) =>
    s.application_status === 'rejected' || (s.ats_score != null && s.ats_score < 70);

  const isReschedulable = (s) => isShortlisted(s) && Boolean(s.assignment_datetime);

  const totalEnrollments = allApplicants.length;
  const totalShortlisted = allApplicants.filter(isShortlisted).length;
  const totalRejected = allApplicants.filter(isRejected).length;
  const totalRescheduled = allApplicants.filter(isReschedulable).length;
  const totalPending = Math.max(0, totalEnrollments - totalShortlisted - totalRejected);


  // Delete Enrollment
  const handleDeleteEnrollment = async (courseId, userId, candidateName) => {
    if (!window.confirm(`Are you sure you want to remove "${candidateName}" from this course enrollment?`)) {
      return;
    }

    const actionKey = `del-${courseId}-${userId}`;
    setActionLoadingId(actionKey);
    try {
      await adminApi.deleteEnrollment(courseId, userId);
      toast.success(`Enrollment for ${candidateName} deleted successfully.`);
      const updated = await adminApi.listCourses();
      setCourses(updated || []);
    } catch (err) {
      toast.error(err.message || 'Failed to remove enrollment');
    } finally {
      setActionLoadingId(null);
    }
  };

  // Submit Manual Enrollment
  const handleManualEnrollSubmit = async (e) => {
    e.preventDefault();
    if (!enrollFormData.course_id) {
      toast.error('Please select a course');
      return;
    }

    setEnrollLoading(true);
    try {
      await adminApi.manualEnrollCandidate(enrollFormData.course_id, {
        name: enrollFormData.name,
        email: enrollFormData.email,
        college: enrollFormData.college,
        year: enrollFormData.year,
        ats_score: Number(enrollFormData.ats_score),
        application_status: enrollFormData.application_status,
      });

      toast.success(`Candidate ${enrollFormData.name} enrolled successfully!`);
      setIsEnrollModalOpen(false);
      setEnrollFormData({
        course_id: courses[0]?.id || '',
        name: '',
        email: '',
        college: '',
        year: '2025',
        ats_score: 80,
        application_status: 'shortlisted',
      });
      const updated = await adminApi.listCourses();
      setCourses(updated || []);
    } catch (err) {
      toast.error(err.message || 'Failed to enroll candidate');
    } finally {
      setEnrollLoading(false);
    }
  };

  // Submit Full Candidate Edit (UPDATE CRUD to Database)
  const handleEditStatusSubmit = async (e, proceedToSchedule = false) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!editingStudent) return;

    setEditLoading(true);
    try {
      await adminApi.updateEnrollmentStatus(
        editingStudent.course_id,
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
      toast.success(`Step 1 Completed: Candidate "${editFormData.name}" updated!`);
      const targetStudent = { ...editingStudent, ...editFormData };
      setEditingStudent(null);
      const updated = await adminApi.listCourses();
      setCourses(updated || []);

      if (proceedToSchedule) {
        openScheduleModalSingle(targetStudent);
      }
    } catch (err) {
      toast.error(err.message || 'Failed to update candidate');
    } finally {
      setEditLoading(false);
    }
  };

  const openEditModal = (student) => {
    setEditingStudent(student);
    setEditFormData({
      name: student.name || '',
      email: student.email || '',
      college: student.college || '',
      year: student.year || '2025',
      ats_score: student.ats_score != null ? student.ats_score : (isShortlisted(student) ? 75 : 50),
      application_status: isShortlisted(student) ? 'shortlisted' : isRejected(student) ? 'rejected' : 'pending',
      unique_code: student.unique_code || '',
    });
  };

  const getTomorrowDefaultDateTime = () => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    d.setHours(10, 0, 0, 0);
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  const parseDateTimeParts = (val) => {
    const str = (val || getTomorrowDefaultDateTime()).trim();
    const [datePart, timePartRaw] = str.split('T');
    const timePart = (timePartRaw || '10:00').slice(0, 5);
    const [hStr, mStr] = timePart.split(':');
    let h24 = parseInt(hStr, 10);
    if (isNaN(h24)) h24 = 10;
    const ampm = h24 >= 12 ? 'PM' : 'AM';
    let h12 = h24 % 12;
    if (h12 === 0) h12 = 12;
    const minute = String(parseInt(mStr, 10) || 0).padStart(2, '0');
    return {
      date: datePart || getTomorrowDefaultDateTime().split('T')[0],
      hour12: String(h12).padStart(2, '0'),
      minute,
      ampm,
    };
  };

  const buildDateTimeString = ({ date, hour12, minute, ampm }) => {
    let h24 = parseInt(hour12, 10) || 12;
    if (ampm === 'AM') {
      if (h24 === 12) h24 = 0;
    } else {
      if (h24 !== 12) h24 += 12;
    }
    const pad = (n) => String(n).padStart(2, '0');
    return `${date}T${pad(h24)}:${pad(parseInt(minute, 10) || 0)}`;
  };

  const formatScheduleAmPm = (val) => {
    if (!val) return '';
    try {
      const parts = parseDateTimeParts(val);
      return `${parts.date} ${parts.hour12}:${parts.minute} ${parts.ampm}`;
    } catch {
      return String(val).replace('T', ' ');
    }
  };

  const openScheduleModalSingle = (student) => {
    setScheduleTarget(student);
    setScheduleTargetCourseId(student.course_id);
    setScheduleFormData({
      assignment_datetime: student.assignment_datetime || getTomorrowDefaultDateTime(),
      duration_minutes: student.duration_minutes || 60,
      assignment_policy:
        student.assignment_policy ||
        `1. Time Limit: The technical simulation must be completed within 60 minutes.\n2. Proctoring: Ensure active webcam, microphone, and full-screen browser mode.\n3. Zero Tolerance: Tab switching and external code assistance are strictly prohibited.\n4. Submission: Answers must be submitted before the countdown timer expires.`,
      send_email: true,
    });
    setIsScheduleModalOpen(true);
  };

  const openScheduleModalBroadcast = (courseId = null) => {
    setScheduleTarget(null);
    const targetCId = courseId || (selectedCourseFilter !== 'ALL' ? selectedCourseFilter : courses[0]?.id || '');
    setScheduleTargetCourseId(targetCId);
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
        // Single candidate scheduling
        const singleRes = await adminApi.scheduleCandidateAssignment(
          scheduleTarget.course_id,
          scheduleTarget.user_id,
          submissionPayload
        );
        if (scheduleFormData.send_email) {
          if (singleRes?.email_dispatched) {
            toast.success(`Assignment scheduled & email delivered to ${scheduleTarget.name}!`);
          } else {
            toast.warning(`Assignment scheduled for ${scheduleTarget.name}, but email delivery failed. Check Render email API keys.`);
          }
        } else {
          toast.success(`Assignment scheduled successfully for ${scheduleTarget.name}!`);
        }
      } else {
        // Bulk course broadcast scheduling
        if (!scheduleTargetCourseId) {
          toast.error('Please select a course for batch scheduling');
          return;
        }
        const res = await adminApi.broadcastCourseAssignment(
          scheduleTargetCourseId,
          submissionPayload
        );
        toast.success(
          scheduleFormData.send_email
            ? `Assignment scheduled & Gmail sent to ${res.candidates_count || 0} candidate(s)!`
            : `Assignment scheduled for ${res.candidates_count || 0} candidate(s)!`
        );
      }
      setIsScheduleModalOpen(false);
      const updated = await adminApi.listCourses();
      setCourses(updated || []);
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
      const draft = await adminApi.getCandidateEmailDraft(student.course_id, student.user_id);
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

  // Filter candidates
  const filteredApplicants = allApplicants.filter((student) => {
    const matchesSearch =
      (student.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (student.email || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (student.course_title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (student.college || '').toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (selectedCourseFilter !== 'ALL' && student.course_id !== selectedCourseFilter) {
      return false;
    }

    if (statusFilter === 'SHORTLISTED') return isShortlisted(student);
    if (statusFilter === 'NOT_SHORTLISTED') return isRejected(student);
    if (statusFilter === 'RESCHEDULE') return isReschedulable(student);
    if (statusFilter === 'PENDING') return !isShortlisted(student) && !isRejected(student);

    return true;
  });

  if (isLoading) {
    return <Loader text="Loading all course enrollments and shortlisting data..." />;
  }

  return (
    <div className="animate-fade-in">
      {/* Page Header */}
      <div
        className="admin-enrollments-s1" 
      >
        <div>
          <h2 className="admin-enrollments-s2" >
            Course Enrollments & Shortlist Management
          </h2>
          <p className="admin-enrollments-s3" >
            Manage student course registrations, update shortlist statuses, and control admission rosters.
          </p>
        </div>

        <div className="admin-enrollments-s4" >
          <Button
            variant="secondary"
            size="sm"
            icon={<Calendar size={14} />}
            onClick={() => openScheduleModalBroadcast()}
            className="admin-enrollments-s5" 
          >
            Schedule Batch Assignment
          </Button>

          <Button
            variant="primary"
            size="sm"
            icon={<UserPlus size={15} />}
            onClick={() => setIsEnrollModalOpen(true)}
          >
            Manual Enroll Student
          </Button>

          <Button
            variant="secondary"
            size="sm"
            icon={<RefreshCw size={14} />}
            onClick={fetchEnrollments}
          >
            Refresh
          </Button>
        </div>
      </div>

      {/* KPI Stats Row */}
      <div
        className="admin-enrollments-s6" 
      >
        <Card className="admin-enrollments-s7" >
          <div className="admin-enrollments-s8" >
            <span>Total Enrolled</span>
            <Users size={16} color="var(--primary)" />
          </div>
          <div className="admin-enrollments-s9" >
            {totalEnrollments}
          </div>
          <div className="admin-enrollments-s10" >
            Across {courses.length} active courses
          </div>
        </Card>

        <Card className="admin-enrollments-s11" >
          <div className="admin-enrollments-s8" >
            <span>Shortlisted</span>
            <CheckCircle size={16} color="#10b981" />
          </div>
          <div className="admin-enrollments-s12" >
            {totalShortlisted}
          </div>
          <div className="admin-enrollments-s13" >
            ATS Match ≥ 70% ({totalEnrollments > 0 ? Math.round((totalShortlisted / totalEnrollments) * 100) : 0}% qualified)
          </div>
        </Card>

        <Card className="admin-enrollments-s14" >
          <div className="admin-enrollments-s8" >
            <span>Not Shortlisted</span>
            <XCircle size={16} color="#f43f5e" />
          </div>
          <div className="admin-enrollments-s15" >
            {totalRejected}
          </div>
          <div className="admin-enrollments-s16" >
            ATS Match &lt; 70% (Below threshold)
          </div>
        </Card>

        {totalPending > 0 && (
          <Card className="admin-enrollments-s17" >
            <div className="admin-enrollments-s8" >
              <span>Under Review</span>
              <Clock size={16} color="#f59e0b" />
            </div>
            <div className="admin-enrollments-s18" >
              {totalPending}
            </div>
            <div className="admin-enrollments-s19" >
              Pending evaluation
            </div>
          </Card>
        )}
      </div>

      {/* Filter and Search Bar */}
      <Card className="admin-enrollments-s20" >
        <div
          className="admin-enrollments-s21" 
        >
          {/* Search Box */}
          <div
            className="admin-enrollments-s22" 
          >
            <Search size={16} color="var(--text-muted)" />
            <input
              type="text"
              placeholder="Search candidate name, email, college, course..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="admin-enrollments-s23" 
            />
          </div>

          {/* Filter by Course Select */}
          <div className="admin-enrollments-s24" >
            <span className="admin-enrollments-s25" >Course:</span>
            <select
              value={selectedCourseFilter}
              onChange={(e) => setSelectedCourseFilter(e.target.value)}
              className="admin-enrollments-s26" 
            >
              <option value="ALL">All Courses ({courses.length})</option>
              {courses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.title} ({course.enrolled_count || 0})
                </option>
              ))}
            </select>
          </div>

          {/* Status Dropdown */}
          <div className="admin-enrollments-s24">
            <span className="admin-enrollments-s25">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="admin-enrollments-s26"
            >
              <option value="ALL">All ({totalEnrollments})</option>
              <option value="SHORTLISTED">Shortlisted ({totalShortlisted})</option>
              <option value="NOT_SHORTLISTED">Not Shortlisted ({totalRejected})</option>
              <option value="RESCHEDULE">Reschedule Candidate ({totalRescheduled})</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Enrollments Master Table with CRUD Actions */}
      <Card>
        {filteredApplicants.length === 0 ? (
          <div className="admin-enrollments-s29" >
            <Users size={48} color="var(--text-muted)" className="admin-enrollments-s30"  />
            <h3 className="admin-enrollments-s31" >No Enrollments Found</h3>
            <p className="admin-enrollments-s3" >
              {searchQuery || statusFilter !== 'ALL' || selectedCourseFilter !== 'ALL'
                ? 'Try adjusting your search criteria or filter options.'
                : 'No candidate course applications have been registered yet.'}
            </p>
          </div>
        ) : (
          <div className="admin-enrollments-s32" >
            <table className="admin-enrollments-s33" >
              <thead>
                <tr className="admin-enrollments-s34" >
                  <th className="admin-enrollments-s35" >Candidate</th>
                  <th className="admin-enrollments-s35" >Enrolled Course</th>
                  <th className="admin-enrollments-s35" >College / University</th>
                  <th className="admin-enrollments-s35" >ATS Match</th>
                  <th className="admin-enrollments-s35" >Shortlist Status</th>
                  <th className="admin-enrollments-s35" >Resume</th>
                  <th className="admin-enrollments-s36" >Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredApplicants.map((student, idx) => {
                  const shortlisted = isShortlisted(student);
                  const rejected = isRejected(student);
                  const actionKey = `${student.course_id}-${student.user_id}`;
                  const isRowLoading = actionLoadingId === actionKey || actionLoadingId === `del-${actionKey}`;

                  return (
                    <tr
                      key={`${student.course_id}-${student.user_id}-${idx}`}
                      className="admin-enrollments-s37" 
                    >
                      {/* Candidate Avatar & Details */}
                      <td className="admin-enrollments-s35" >
                        <div className="admin-enrollments-s38" >
                          <div
                            className="admin-enrollments-s39" 
                          >
                            {student.name ? student.name[0].toUpperCase() : 'U'}
                          </div>
                          <div>
                            <div className="admin-enrollments-s40" >
                              {student.name}
                            </div>
                            <div className="admin-enrollments-s41" >
                              {student.email}
                            </div>
                            {student.app_downloaded && (
                              <div
                                className="admin-enrollments-s42" 
                                title="Candidate downloaded AIAssignmentSetup.exe"
                              >
                                <Download size={11} color="#10b981" />
                                <span>Desktop App Downloaded</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Course */}
                      <td className="admin-enrollments-s35" >
                        <Link
                          to={`/admin/courses/${student.course_id}/roster`}
                          className="admin-enrollments-s43" 
                        >
                          {student.course_title}
                        </Link>
                      </td>

                      {/* College & Year */}
                      <td className="admin-enrollments-s44" >
                        <div className="admin-enrollments-s45" >
                          <GraduationCap size={15} color="#818cf8" />
                          <span>{student.college || 'N/A'}</span>
                        </div>
                        {student.year && (
                          <div className="admin-enrollments-s46" >
                            Graduation: {student.year}
                          </div>
                        )}
                      </td>

                      {/* ATS Score */}
                      <td className="admin-enrollments-s35" >
                        {student.ats_score != null ? (
                          <div>
                            <div className="admin-enrollments-s47" >
                              <span
                                className="admin-enrollments-s48" style={{ color: student.ats_score >= 70 ? '#10b981' : '#f43f5e' }}
                              >
                                {student.ats_score}%
                              </span>
                              <span className="admin-enrollments-s49" >
                                {student.ats_score >= 70 ? 'Pass' : 'Low'}
                              </span>
                            </div>
                            <div
                              className="admin-enrollments-s50" 
                            >
                              <div
                                className="admin-enrollments-s51" style={{ width: `${Math.min(100, student.ats_score)}%`, background: student.ats_score >= 70 ? '#10b981' : '#f43f5e' }}
                              />
                            </div>
                          </div>
                        ) : (
                          <span className="admin-enrollments-s52" >Pending</span>
                        )}
                      </td>

                      {/* Shortlist Status */}
                      <td className="admin-enrollments-s35" >
                        {shortlisted ? (
                          <div>
                            <div
                              className="admin-enrollments-s53" 
                            >
                              <CheckCircle size={13} color="#10b981" />
                              <span>Shortlisted</span>
                            </div>

                            {student.interview_status === 'completed' ? (
                              <div className="admin-enrollments-s54" >
                                <Badge variant="success" className="admin-enrollments-s55" >
                                  ★ Interview: {student.interview_verdict || 'Completed'} ({Math.round(student.interview_score || 0)}%)
                                </Badge>
                              </div>
                            ) : student.assignment_status === 'submitted' ? (
                              <div className="admin-enrollments-s54" >
                                {(student.assignment_score ?? 0) >= 50 ? (
                                  <Badge variant="success" className="admin-enrollments-s55" >
                                    ★ AI Interview Qualified ({Math.round(student.assignment_score ?? 0)}%)
                                  </Badge>
                                ) : (
                                  <Badge variant="warning" className="admin-enrollments-s55" >
                                    Score: {Math.round(student.assignment_score ?? 0)}% (&lt;50%)
                                  </Badge>
                                )}
                              </div>
                            ) : student.assignment_datetime ? (
                              <>
                                <div
                                  className="admin-enrollments-s56" 
                                >
                                  <Calendar size={11} color="#38bdf8" />
                                  <span>{formatScheduleAmPm(student.assignment_datetime)} ({student.duration_minutes || 60}m)</span>
                                  {student.assignment_email_sent_at && (
                                    <span
                                      title="Gmail notification sent"
                                      className="admin-enrollments-s57" 
                                    >
                                      <Mail size={11} />
                                    </span>
                                  )}
                                </div>
                                {student.unique_code && (
                                  <div className="admin-enrollments-s58" >
                                    <span>Passcode:</span>
                                    <code className="admin-enrollments-s59" >{student.unique_code}</code>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const link = `${window.location.origin}/assignment/${student.assignment_token}`;
                                        navigator.clipboard.writeText(`Candidate: ${student.name}\nExam Link: ${link}\nExam Passcode: ${student.unique_code}\nRegistered Email: ${student.email}`);
                                        toast.success(`Copied Exam Link & Passcode for ${student.name}!`);
                                      }}
                                      className="admin-enrollments-s60" 
                                      title="Copy Exam Link & Passcode"
                                    >
                                      📋 Copy
                                    </button>
                                  </div>
                                )}
                              </>
                            ) : (
                              <div
                                className="admin-enrollments-s61" 
                              >
                                <Clock size={11} color="#f59e0b" />
                                <span>Schedule Pending</span>
                              </div>
                            )}
                          </div>
                        ) : rejected ? (
                          <div
                            className="admin-enrollments-s62" 
                          >
                            <XCircle size={13} color="#f43f5e" />
                            <span>Not Shortlisted</span>
                          </div>
                        ) : (
                          <div
                            className="admin-enrollments-s63" 
                          >
                            <Clock size={13} color="#f59e0b" />
                            <span>Under Review</span>
                          </div>
                        )}
                      </td>

                      {/* Resume Document Link */}
                      <td className="admin-enrollments-s35" >
                        {student.resume_path ? (
                          <a
                            href={getResumeUrl(student.resume_path)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-secondary btn-sm admin-enrollments-s64"
                           
                          >
                            <FileText size={13} />
                            <span>View</span>
                            <ExternalLink size={11} />
                          </a>
                        ) : (
                          <span className="admin-enrollments-s65" >No file</span>
                        )}
                      </td>

                      {/* Action Buttons Stacked Downwise (1. Schedule, 2. Edit, 3. Delete) */}
                      <td className="admin-enrollments-s66" >
                        <div className="admin-enrollments-s67" >
                          {/* 1) Schedule / Reschedule */}
                          {shortlisted && (
                            <button
                              type="button"
                              onClick={() => openScheduleModalSingle(student)}
                              title="Schedule Assignment Date & Time + Send Gmail"
                              className="btn btn-secondary btn-sm admin-enrollments-s68"
                              style={{ background: student.assignment_datetime ? 'rgba(56, 189, 248, 0.15)' : 'rgba(56, 189, 248, 0.08)' }}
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
                              className="btn btn-secondary btn-sm admin-enrollments-s69"
                             
                            >
                              <Send size={12} />
                              <span>{sendingEmailUserId === (student.user_id || student.email) ? 'Sending...' : 'Send Email'}</span>
                            </button>
                          )}

                          {/* 2) Edit */}
                          <button
                            type="button"
                            onClick={() => openEditModal(student)}
                            title="Edit Status & Score"
                            className="btn btn-secondary btn-sm admin-enrollments-s70"
                           
                          >
                            <Edit2 size={13} />
                            <span>Edit</span>
                          </button>

                          {/* 3) Delete */}
                          <button
                            type="button"
                            onClick={() => handleDeleteEnrollment(student.course_id, student.user_id, student.name)}
                            disabled={isRowLoading}
                            title="Delete / Remove Enrollment"
                            className="btn btn-secondary btn-sm admin-enrollments-s71"
                           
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

      {/* MODAL 1: Manual Candidate Enrollment (CREATE CRUD) */}
      {isEnrollModalOpen && (
        <Modal
          isOpen={isEnrollModalOpen}
          onClose={() => setIsEnrollModalOpen(false)}
          title="Manual Candidate Course Enrollment"
        >
          <form onSubmit={handleManualEnrollSubmit}>
            <div className="admin-enrollments-s72" >
              <label className="admin-enrollments-s73" >
                Select Course *
              </label>
              <select
                value={enrollFormData.course_id}
                onChange={(e) => setEnrollFormData({ ...enrollFormData, course_id: e.target.value })}
                required
                className="admin-enrollments-s74" 
              >
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>

            <Input
              id="name"
              label="Candidate Full Name *"
              placeholder="e.g. Jane Doe"
              value={enrollFormData.name}
              onChange={(e) => setEnrollFormData({ ...enrollFormData, name: e.target.value })}
              required
            />

            <Input
              id="email"
              type="email"
              label="Candidate Email *"
              placeholder="candidate@example.com"
              value={enrollFormData.email}
              onChange={(e) => setEnrollFormData({ ...enrollFormData, email: e.target.value })}
              required
            />

            <div className="admin-enrollments-s75" >
              <Input
                id="college"
                label="College / University"
                placeholder="e.g. Stanford University"
                value={enrollFormData.college}
                onChange={(e) => setEnrollFormData({ ...enrollFormData, college: e.target.value })}
              />

              <Input
                id="year"
                label="Graduation Year"
                placeholder="2025"
                value={enrollFormData.year}
                onChange={(e) => setEnrollFormData({ ...enrollFormData, year: e.target.value })}
              />
            </div>

            <div className="admin-enrollments-s75" >
              <Input
                id="ats_score"
                type="number"
                label="ATS Match Score (0 - 100)"
                value={enrollFormData.ats_score}
                onChange={(e) => setEnrollFormData({ ...enrollFormData, ats_score: e.target.value })}
                min="0"
                max="100"
              />

              <div className="admin-enrollments-s72" >
                <label className="admin-enrollments-s73" >
                  Shortlist Status *
                </label>
                <select
                  value={enrollFormData.application_status}
                  onChange={(e) => setEnrollFormData({ ...enrollFormData, application_status: e.target.value })}
                  className="admin-enrollments-s74" 
                >
                  <option value="shortlisted">Shortlisted (Qualified)</option>
                  <option value="rejected">Not Shortlisted (Rejected)</option>
                  <option value="pending">Under Review (Pending)</option>
                </select>
              </div>
            </div>

            <div className="admin-enrollments-s76" >
              <Button type="button" variant="secondary" onClick={() => setIsEnrollModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" isLoading={enrollLoading}>
                Enroll Candidate
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* MODAL 2: Step 1 of 2 - Edit Candidate Details & Status */}
      {editingStudent && (
        <Modal
          isOpen={!!editingStudent}
          onClose={() => setEditingStudent(null)}
          title={`Step 1 of 2: Verify & Edit Candidate: ${editingStudent.name}`}
        >
          <form onSubmit={(e) => handleEditStatusSubmit(e, false)} className="admin-enrollments-s77" >
            {/* Step Stepper Header */}
            <div className="admin-enrollments-s78" >
              <div className="admin-enrollments-s79" >
                <span className="admin-enrollments-s80" >1</span>
                <span>Step 1: Candidate Verification & Status</span>
              </div>
              <div className="admin-enrollments-s81" >
                Next ➜ Step 2: Schedule Assignment
              </div>
            </div>

            <p className="admin-enrollments-s82" >
              Course: <strong className="admin-enrollments-s83" >{editingStudent.course_title}</strong>
            </p>

            <div className="admin-enrollments-s84" >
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

            <div className="admin-enrollments-s84" >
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

            <div className="admin-enrollments-s84" >
              <div>
                <label className="admin-enrollments-s85" >
                  Application Status *
                </label>
                <select
                  value={editFormData.application_status}
                  onChange={(e) => setEditFormData({ ...editFormData, application_status: e.target.value })}
                  className="admin-enrollments-s74" 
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

            <div className="admin-enrollments-s86" >
              <Button type="button" variant="secondary" onClick={() => setEditingStudent(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="secondary" isLoading={editLoading}>
                Save Step 1 Only
              </Button>
              {editFormData.application_status === 'shortlisted' && (
                <Button
                  type="button"
                  variant="primary"
                  isLoading={editLoading}
                  onClick={(e) => handleEditStatusSubmit(e, true)}
                  className="admin-enrollments-s87" 
                >
                  Save & Next: Schedule (Step 2) ➜
                </Button>
              )}
            </div>
          </form>
        </Modal>
      )}

      {/* MODAL 3: Schedule Technical Assignment & Send Email */}
      {isScheduleModalOpen && (
        <Modal
          isOpen={isScheduleModalOpen}
          onClose={() => setIsScheduleModalOpen(false)}
          title={
            scheduleTarget
              ? `Schedule Assignment: ${scheduleTarget.name}`
              : 'Schedule Assignment (All Shortlisted)'
          }
          maxWidth="560px"
        >
          <form onSubmit={handleScheduleSubmit} className="admin-enrollments-s88" >
            {/* Compact Target Summary Banner */}
            <div
              className="admin-enrollments-s89" 
            >
              {scheduleTarget ? (
                <>
                  <div className="admin-enrollments-s90" >
                    {scheduleTarget.name} <span className="admin-enrollments-s91" >({scheduleTarget.email})</span>
                  </div>
                  <div className="admin-enrollments-s92" >
                    Track: <strong>{scheduleTarget.course_title}</strong>
                  </div>
                </>
              ) : (
                <>
                  <div className="admin-enrollments-s90" >
                    Broadcast to Shortlisted Candidates
                  </div>
                  <div className="admin-enrollments-s93" >
                    Sends scheduled date, time, policy rules, and exam link to all shortlisted candidates.
                  </div>
                </>
              )}
            </div>

            {/* Course select if batch */}
            {!scheduleTarget && (
              <div>
                <label className="admin-enrollments-s94" >
                  Select Course Cohort *
                </label>
                <select
                  value={scheduleTargetCourseId}
                  onChange={(e) => setScheduleTargetCourseId(e.target.value)}
                  required
                  className="admin-enrollments-s95" 
                >
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title} ({c.enrolled_count || 0} students)
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Date + Time (AM/PM) + Duration */}
            {(() => {
              const dtParts = parseDateTimeParts(scheduleFormData.assignment_datetime);
              const updateDtPart = (patch) => {
                const next = buildDateTimeString({ ...dtParts, ...patch });
                setScheduleFormData({ ...scheduleFormData, assignment_datetime: next });
              };
              const inputStyle = {
                width: '100%',
                padding: '0.55rem 0.65rem',
                background: 'var(--bg-surface-elevated)',
                border: '1px solid var(--border-medium)',
                borderRadius: 'var(--radius-md)',
                color: '#fff',
                fontSize: '0.86rem',
                boxSizing: 'border-box',
              };
              return (
                <div className="admin-enrollments-s96" >
                  <div>
                    <label className="admin-enrollments-s94" >
                      Date *
                    </label>
                    <input
                      type="date"
                      required
                      value={dtParts.date}
                      onChange={(e) => updateDtPart({ date: e.target.value })}
                      className="admin-enrollments-s97" style={{ ...inputStyle }}
                    />
                  </div>

                  <div>
                    <label className="admin-enrollments-s94" >
                      Time (AM / PM) *
                    </label>
                    <div className="admin-enrollments-s98" >
                      <select
                        value={dtParts.hour12}
                        onChange={(e) => updateDtPart({ hour12: e.target.value })}
                        style={inputStyle}
                        aria-label="Hour"
                      >
                        {['01','02','03','04','05','06','07','08','09','10','11','12'].map((h) => (
                          <option key={h} value={h}>{h}</option>
                        ))}
                      </select>
                      <select
                        value={dtParts.minute}
                        onChange={(e) => updateDtPart({ minute: e.target.value })}
                        style={inputStyle}
                        aria-label="Minute"
                      >
                        {Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0')).map((m) => (
                          <option key={m} value={m}>{m}</option>
                        ))}
                      </select>
                      <select
                        value={dtParts.ampm}
                        onChange={(e) => updateDtPart({ ampm: e.target.value })}
                        className="admin-enrollments-s99" style={{ ...inputStyle }}
                        aria-label="AM or PM"
                      >
                        <option value="AM">AM</option>
                        <option value="PM">PM</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="admin-enrollments-s94" >
                      Mins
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
                      style={inputStyle}
                    />
                  </div>
                </div>
              );
            })()}

            {/* Assignment Policy & Guidelines */}
            <div>
              <label className="admin-enrollments-s94" >
                Assignment Policy & Proctoring Guidelines *
              </label>
              <textarea
                rows={3}
                required
                value={scheduleFormData.assignment_policy}
                onChange={(e) =>
                  setScheduleFormData({ ...scheduleFormData, assignment_policy: e.target.value })
                }
                className="admin-enrollments-s100" 
              />
            </div>

            {/* Email Notification Checkbox */}
            <div
              className="admin-enrollments-s101" 
            >
              <input
                type="checkbox"
                id="sendGmailCheck"
                checked={scheduleFormData.send_email}
                onChange={(e) =>
                  setScheduleFormData({ ...scheduleFormData, send_email: e.target.checked })
                }
                className="admin-enrollments-s102" 
              />
              <label htmlFor="sendGmailCheck" className="admin-enrollments-s103" >
                <strong className="admin-enrollments-s104" >Send Assignment Email Automatically</strong>
                <span className="admin-enrollments-s105" >
                  Delivers scheduled date, time, passcode, and app download link to candidate(s).
                </span>
              </label>
            </div>

            {/* Actions */}
            <div className="admin-enrollments-s106" >
              <Button type="button" variant="secondary" onClick={() => setIsScheduleModalOpen(false)}>
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                isLoading={scheduleLoading}
                icon={<Send size={15} />}
              >
                {scheduleFormData.send_email ? 'Schedule & Send Email' : 'Save Schedule'}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default AdminEnrollments;
