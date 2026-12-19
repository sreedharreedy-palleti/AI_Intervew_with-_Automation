import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import { CheckCircle, User, Clock, Sparkles, ArrowRight, Calendar, AlertTriangle, Download, RotateCcw } from 'lucide-react';
import { API_BASE_URL } from '../../utils/constants';
import { assignmentApi } from '../../ai_assignment/services/assignmentApi';
import { interviewApi } from '../../ai_interview/services/interviewApi';

const EnrollmentStatusCard = ({ course }) => {
  const { user } = useAuth();
  const [copiedCode, setCopiedCode] = useState(false);
  const [isResettingInterview, setIsResettingInterview] = useState(false);
  const [isResettingAssignment, setIsResettingAssignment] = useState(false);

  const isDemoUser =
    Boolean(course.is_demo_interview_access) ||
    user?.email?.trim().toLowerCase() === '23091a32j4@rgmcet.edu.in';

  const handleResetInterview = async () => {
    if (!window.confirm('Reset your AI Interview session for a fresh attempt (Unlimited Free Trial)?')) return;
    setIsResettingInterview(true);
    try {
      const token = course.interview_token || course.assignment_token || 'demo';
      await interviewApi.resetTrial(token);
      alert('AI Interview session reset! You can now start a fresh interview attempt.');
      window.location.reload();
    } catch (err) {
      alert(err.response?.data?.detail || err.message || 'Failed to reset interview.');
      setIsResettingInterview(false);
    }
  };

  const handleResetAssignment = async () => {
    if (!window.confirm('Reset your AI Coding Assignment for a fresh attempt (Unlimited Free Trial)?')) return;
    setIsResettingAssignment(true);
    try {
      const token = course.assignment_token || 'demo';
      await assignmentApi.resetTrial(token);
      alert('AI Coding Assignment reset! You can now start a fresh coding test attempt.');
      window.location.reload();
    } catch (err) {
      alert(err.response?.data?.detail || err.message || 'Failed to reset assignment.');
      setIsResettingAssignment(false);
    }
  };

  const hasSchedule = Boolean(course.assignment_datetime);
  const isSubmitted = course.assignment_status === 'submitted';
  const isTerminated = course.assignment_status === 'terminated_violation';

  let isFuture = false;
  let isDownloadActive = isDemoUser;
  let formattedSchedule = null;
  let unlockTimeFormatted = null;
  if (hasSchedule) {
    try {
      const schedDate = new Date(course.assignment_datetime);
      if (!isNaN(schedDate.getTime())) {
        const unlockDate = new Date(schedDate.getTime() - 30 * 60 * 1000);
        const now = new Date();
        isFuture = now < unlockDate;
        isDownloadActive = isDemoUser || now >= unlockDate;
        formattedSchedule = schedDate.toLocaleString([], {
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        });
        unlockTimeFormatted = unlockDate.toLocaleString([], {
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        });
      }
    } catch (e) {
      formattedSchedule = String(course.assignment_datetime);
    }
  }

  return (
    <Card
      key={course.id}
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        height: '100%',
      }}
    >
      <div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '0.85rem',
          }}
        >
          <Badge variant="success">
            <CheckCircle size={12} />
            <span>Application Active</span>
          </Badge>
          <Badge variant="primary">{course.level}</Badge>
        </div>

        <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.6rem' }}>
          {course.title}
        </h3>

        <p
          style={{
            fontSize: '0.88rem',
            color: 'var(--text-secondary)',
            lineHeight: 1.5,
            marginBottom: '1.25rem',
            display: '-webkit-box',
            WebkitLineClamp: 3,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {course.description}
        </p>
      </div>

      <div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '1.25rem',
            padding: '0.75rem 0',
            borderTop: '1px solid var(--border-subtle)',
            borderBottom: '1px solid var(--border-subtle)',
            marginBottom: '1.25rem',
            fontSize: '0.82rem',
            color: 'var(--text-muted)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <User size={14} color="var(--primary)" />
            <span>{course.instructor}</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <Clock size={14} color="#06b6d4" />
            <span>{course.duration_weeks} Weeks</span>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {isDemoUser ? (
            /* ========================================================
               1. UNLIMITED TRIAL FLOW (23091a32j4@rgmcet.edu.in)
               Both AI Coding Assignment & AI Interview have unlimited retakes,
               reset options, and direct launch access.
               ======================================================== */
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
              <div
                style={{
                  padding: '0.65rem 0.75rem',
                  background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.22) 0%, rgba(139, 92, 246, 0.22) 100%)',
                  border: '1px solid rgba(129, 140, 248, 0.55)',
                  borderRadius: 'var(--radius-md)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.3rem',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    color: '#c7d2fe',
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                  }}
                >
                  <Sparkles size={14} color="#a5b4fc" />
                  <span>★ Unlimited VIP Trial (23091a32j4@rgmcet.edu.in)</span>
                </div>
                <div style={{ fontSize: '0.72rem', color: '#94a3b8', textAlign: 'center' }}>
                  Unlimited Retries for both AI Coding Assignment & AI Voice Interview.
                </div>
              </div>

              {/* Passcode with Copy */}
              {course.unique_code && (
                <div
                  style={{
                    padding: '0.4rem 0.6rem',
                    background: 'rgba(30, 41, 59, 0.7)',
                    border: '1px solid rgba(99, 102, 241, 0.35)',
                    borderRadius: 'var(--radius-md)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: '0.78rem',
                  }}
                >
                  <span style={{ color: '#94a3b8' }}>Exam Passcode:</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <code style={{ color: '#38bdf8', fontWeight: 800, fontSize: '0.85rem' }}>
                      {course.unique_code}
                    </code>
                    <button
                      type="button"
                      onClick={() => {
                        if (course.unique_code) {
                          navigator.clipboard.writeText(course.unique_code);
                          setCopiedCode(true);
                          setTimeout(() => setCopiedCode(false), 2000);
                        }
                      }}
                      style={{
                        background: copiedCode ? 'rgba(16, 185, 129, 0.3)' : 'rgba(99, 102, 241, 0.25)',
                        border: 'none',
                        color: copiedCode ? '#34d399' : '#a5b4fc',
                        cursor: 'pointer',
                        fontSize: '0.7rem',
                        padding: '2px 8px',
                        borderRadius: '4px',
                        fontWeight: 600,
                        transition: 'all 0.2s',
                      }}
                    >
                      {copiedCode ? '✓ Copied' : 'Copy'}
                    </button>
                  </div>
                </div>
              )}

              {/* Action 1: AI Voice Interview */}
              <Link
                to={
                  course.interview_token
                    ? `/interview/${course.interview_token}`
                    : `/interview/start?assignment_token=${course.assignment_token || 'demo'}&course_id=${course.id}`
                }
                className="btn btn-primary btn-block btn-sm"
                style={{
                  textDecoration: 'none',
                  background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                  fontWeight: 700,
                  boxShadow: '0 4px 14px rgba(16, 185, 129, 0.35)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                }}
              >
                <Sparkles size={14} />
                <span>Start / Retake Stage 2: AI Interview (Unlimited)</span>
              </Link>

              {/* Action 2: AI Coding Assignment */}
              <Link
                to={`/assignment/${course.assignment_token || 'demo'}`}
                className="btn btn-secondary btn-block btn-sm"
                style={{
                  textDecoration: 'none',
                  borderColor: 'rgba(99, 102, 241, 0.4)',
                  color: '#a5b4fc',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                }}
              >
                <Sparkles size={14} color="#a5b4fc" />
                <span>Launch / Retake Coding Assignment (Unlimited)</span>
              </Link>

              {/* Reset Trial Controls */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', marginTop: '2px' }}>
                <button
                  type="button"
                  onClick={handleResetInterview}
                  disabled={isResettingInterview}
                  className="btn btn-secondary btn-sm"
                  style={{
                    fontSize: '0.74rem',
                    padding: '6px 4px',
                    color: '#f59e0b',
                    borderColor: 'rgba(245, 158, 11, 0.4)',
                    background: 'rgba(245, 158, 11, 0.08)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '4px',
                  }}
                  title="Clear previous interview answers and start completely fresh"
                >
                  <RotateCcw size={12} />
                  <span>{isResettingInterview ? 'Resetting...' : 'Reset Interview'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleResetAssignment}
                  disabled={isResettingAssignment}
                  className="btn btn-secondary btn-sm"
                  style={{
                    fontSize: '0.74rem',
                    padding: '6px 4px',
                    color: '#818cf8',
                    borderColor: 'rgba(129, 140, 248, 0.4)',
                    background: 'rgba(129, 140, 248, 0.08)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '4px',
                  }}
                  title="Clear prior assignment score & test run and regenerate fresh questions"
                >
                  <RotateCcw size={12} />
                  <span>{isResettingAssignment ? 'Resetting...' : 'Reset Coding'}</span>
                </button>
              </div>

              {course.assignment_score != null && (
                <div style={{ fontSize: '0.74rem', color: '#94a3b8', textAlign: 'center', marginTop: '2px' }}>
                  Latest Coding Score: <strong style={{ color: '#34d399' }}>{Math.round(course.assignment_score)}%</strong>
                </div>
              )}
            </div>
          ) : (
            /* ========================================================
               2. NORMAL FLOW FOR ALL OTHER CANDIDATES
               Strict 1-attempt limit, schedule checking, cutoff threshold.
               ======================================================== */
            course.assignment_token && (
              <>
                {isSubmitted ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                    {(course.assignment_score ?? 0) >= 50 ? (
                      <div
                        style={{
                          padding: '0.55rem 0.75rem',
                          background: 'rgba(16, 185, 129, 0.12)',
                          border: '1px solid rgba(16, 185, 129, 0.4)',
                          borderRadius: 'var(--radius-md)',
                          textAlign: 'center',
                          fontSize: '0.82rem',
                          color: '#6ee7b7',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '6px',
                          fontWeight: 700,
                        }}
                      >
                        <Sparkles size={14} color="#10b981" />
                        <span>Selected for Next AI Interview!</span>
                      </div>
                    ) : (
                      <div
                        style={{
                          padding: '0.5rem 0.75rem',
                          background: 'rgba(245, 158, 11, 0.1)',
                          border: '1px solid rgba(245, 158, 11, 0.3)',
                          borderRadius: 'var(--radius-md)',
                          textAlign: 'center',
                          fontSize: '0.78rem',
                          color: '#fbbf24',
                        }}
                      >
                        Score: {Math.round(course.assignment_score ?? 0)}% (Below 50% cutoff)
                      </div>
                    )}

                    {(course.assignment_score ?? 0) >= 50 ? (
                      <>
                        <Link
                          to={
                            course.interview_token
                              ? `/interview/${course.interview_token}`
                              : `/interview/start?assignment_token=${course.assignment_token}&course_id=${course.id}`
                          }
                          className="btn btn-primary btn-block btn-sm"
                          style={{
                            textDecoration: 'none',
                            background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                            fontWeight: 700,
                            boxShadow: '0 4px 14px rgba(16, 185, 129, 0.35)',
                          }}
                        >
                          <Sparkles size={14} />
                          <span>Start Stage 2: AI Interview (Camera & Mic Check)</span>
                        </Link>

                        <Link
                          to={`/assignment/${course.assignment_token}`}
                          className="btn btn-secondary btn-block btn-sm"
                          style={{ textDecoration: 'none' }}
                        >
                          <span>View Coding Score ({Math.round(course.assignment_score ?? 0)}%)</span>
                        </Link>
                      </>
                    ) : (
                      <Link
                        to={`/assignment/${course.assignment_token}`}
                        className="btn btn-secondary btn-block btn-sm"
                        style={{ textDecoration: 'none' }}
                      >
                        <span>View Assessment Result ({Math.round(course.assignment_score ?? 0)}%)</span>
                      </Link>
                    )}
                    <div style={{ fontSize: '0.72rem', color: '#94a3b8', textAlign: 'center', marginTop: '2px' }}>
                      Single Attempt Policy: 1/1 Completed
                    </div>
                  </div>
                ) : isTerminated ? (
                  <Link
                    to={`/assignment/${course.assignment_token}`}
                    className="btn btn-secondary btn-block btn-sm"
                    style={{ textDecoration: 'none', borderColor: '#ef4444', color: '#f87171' }}
                  >
                    <AlertTriangle size={14} />
                    <span>Assessment Locked (Security Breach)</span>
                  </Link>
                ) : !hasSchedule ? (
                  <div
                    style={{
                      padding: '0.55rem 0.75rem',
                      background: 'rgba(245, 158, 11, 0.08)',
                      border: '1px solid rgba(245, 158, 11, 0.3)',
                      borderRadius: 'var(--radius-md)',
                      textAlign: 'center',
                      fontSize: '0.78rem',
                      color: '#fcd34d',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                    }}
                  >
                    <Clock size={13} color="#f59e0b" />
                    <span>Interview: <strong>Pending Admin Schedule</strong></span>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                    {course.unique_code && (
                      <div
                        style={{
                          padding: '0.4rem 0.6rem',
                          background: 'rgba(30, 41, 59, 0.7)',
                          border: '1px solid rgba(99, 102, 241, 0.35)',
                          borderRadius: 'var(--radius-md)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          fontSize: '0.78rem',
                        }}
                      >
                        <span style={{ color: '#94a3b8' }}>Exam Passcode:</span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <code style={{ color: '#38bdf8', fontWeight: 800, fontSize: '0.85rem' }}>
                            {course.unique_code}
                          </code>
                          <button
                            type="button"
                            onClick={() => {
                              if (course.unique_code) {
                                navigator.clipboard.writeText(course.unique_code);
                                setCopiedCode(true);
                                setTimeout(() => setCopiedCode(false), 2000);
                              }
                            }}
                            style={{
                              background: copiedCode ? 'rgba(16, 185, 129, 0.3)' : 'rgba(99, 102, 241, 0.25)',
                              border: 'none',
                              color: copiedCode ? '#34d399' : '#a5b4fc',
                              cursor: 'pointer',
                              fontSize: '0.7rem',
                              padding: '2px 8px',
                              borderRadius: '4px',
                              fontWeight: 600,
                              transition: 'all 0.2s',
                            }}
                          >
                            {copiedCode ? '✓ Copied' : 'Copy'}
                          </button>
                        </div>
                      </div>
                    )}

                    {isFuture ? (
                      <Link
                        to={`/assignment/${course.assignment_token}`}
                        className="btn btn-secondary btn-block btn-sm"
                        style={{
                          textDecoration: 'none',
                          borderColor: 'rgba(56, 189, 248, 0.5)',
                          color: '#38bdf8',
                        }}
                      >
                        <Calendar size={13} color="#38bdf8" />
                        <span>Scheduled: {formattedSchedule} ({course.duration_minutes || 60}m)</span>
                      </Link>
                    ) : (
                      <Link
                        to={`/assignment/${course.assignment_token}`}
                        className="btn btn-primary btn-block btn-sm"
                        style={{
                          textDecoration: 'none',
                          background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                        }}
                      >
                        <Sparkles size={14} />
                        <span>Start AI Technical Interview</span>
                      </Link>
                    )}
                  </div>
                )}
              </>
            )
          )}

          {/* Dedicated Windows App Download Links (Zip & Exe) - Active 30 mins before scheduled time */}
          {isDownloadActive ? (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', marginTop: '6px' }}>
              <a
                href={`${API_BASE_URL}/api/v1/assignment/download/app?email=${encodeURIComponent(user?.email || '')}&token=${encodeURIComponent(course.assignment_token || '')}&name=${encodeURIComponent(user?.name || '')}&course=${encodeURIComponent(course.title || '')}&format=zip`}
                download="AIAssignmentSetup.zip"
                className="btn btn-secondary btn-sm"
                style={{
                  textDecoration: 'none',
                  borderColor: 'rgba(52, 211, 153, 0.4)',
                  color: '#34d399',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '5px',
                  background: 'rgba(52, 211, 153, 0.08)',
                  fontWeight: 600,
                  fontSize: '0.78rem',
                  padding: '7px 8px',
                }}
                title="Recommended: Fast download without Chrome security blocks"
              >
                <Download size={13} color="#34d399" />
                <span>Download (.zip) ⭐</span>
              </a>

              <a
                href={`${API_BASE_URL}/api/v1/assignment/download/app?email=${encodeURIComponent(user?.email || '')}&token=${encodeURIComponent(course.assignment_token || '')}&name=${encodeURIComponent(user?.name || '')}&course=${encodeURIComponent(course.title || '')}&format=exe`}
                download="AIAssignmentSetup.exe"
                className="btn btn-secondary btn-sm"
                style={{
                  textDecoration: 'none',
                  borderColor: 'rgba(56, 189, 248, 0.4)',
                  color: '#38bdf8',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '5px',
                  background: 'rgba(56, 189, 248, 0.08)',
                  fontWeight: 600,
                  fontSize: '0.78rem',
                  padding: '7px 8px',
                }}
                title="Direct Windows installer executable"
              >
                <Download size={13} color="#38bdf8" />
                <span>Direct (.exe)</span>
              </a>
            </div>
          ) : (
            <div
              style={{
                marginTop: '6px',
                padding: '0.55rem 0.75rem',
                borderRadius: 'var(--radius-md)',
                background: 'rgba(148, 163, 184, 0.08)',
                border: '1px solid rgba(148, 163, 184, 0.25)',
                color: '#94a3b8',
                fontSize: '0.76rem',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                textAlign: 'center',
                cursor: 'not-allowed',
              }}
              title="Download unlocks 30 minutes before your scheduled assignment time"
            >
              <Clock size={13} color="#f59e0b" />
              <span>
                {hasSchedule && unlockTimeFormatted
                  ? `App Download Locked • Active 30m before (${unlockTimeFormatted})`
                  : 'App Download Locked • Pending Admin Schedule'}
              </span>
            </div>
          )}

          <div
            style={{
              padding: '9px 11px',
              background: 'rgba(56, 189, 248, 0.06)',
              border: '1px solid rgba(56, 189, 248, 0.25)',
              borderRadius: '6px',
              marginTop: '4px',
              marginBottom: '6px',
              fontSize: '0.73rem',
              lineHeight: 1.45,
              textAlign: 'left',
            }}
          >
            <div style={{ color: '#38bdf8', fontWeight: 600, marginBottom: '3px' }}>
              💡 Chrome & Windows Download Guide:
            </div>
            <div style={{ color: '#cbd5e1' }}>
              ✅ <strong>Recommended:</strong> Download <strong style={{ color: '#34d399' }}>.zip</strong> to bypass Chrome security blocking, then extract and run.
            </div>
            <div style={{ color: '#cbd5e1', marginTop: '3px' }}>
              ⚠️ <strong>If Chrome blocks .exe:</strong> Press <strong style={{ color: '#f59e0b' }}>Ctrl + J</strong> (Chrome Downloads) ➔ click <strong style={{ color: '#38bdf8' }}>"Keep dangerous file"</strong> ➔ <strong style={{ color: '#34d399' }}>"Keep anyway"</strong>.
            </div>
            <div style={{ color: '#cbd5e1', marginTop: '3px' }}>
              🛡️ <strong>If Windows SmartScreen warns:</strong> Click <strong style={{ color: '#38bdf8' }}>"More info"</strong> ➔ <strong style={{ color: '#34d399' }}>"Run anyway"</strong>.
            </div>
            <div style={{ color: '#94a3b8', marginTop: '4px', paddingTop: '4px', borderTop: '1px solid rgba(255, 255, 255, 0.07)' }}>
              ✨ <em>No download needed?</em> Click the green button above to take your test directly in your browser.
            </div>
          </div>

          <Link
            to={`/courses/${course.id}`}
            className="btn btn-secondary btn-block btn-sm"
            style={{ textDecoration: 'none' }}
          >
            <span>View Course Details</span>
            <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </Card>
  );
};

export default EnrollmentStatusCard;
