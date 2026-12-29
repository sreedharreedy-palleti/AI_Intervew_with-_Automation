import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from "../../../hooks/useAuth";
import Card from "../../../components/common/react/Card";
import Badge from "../../../components/common/react/Badge";
import { CheckCircle, User, Clock, Sparkles, ArrowRight, Calendar, AlertTriangle, Download, RotateCcw } from 'lucide-react';
import { API_BASE_URL } from "../../../utils/constants";
import { assignmentApi } from "../../../ai_assignment/services/assignmentApi";
import { interviewApi } from "../../../ai_interview/services/interviewApi";
import "../css/EnrollmentStatusCard.css";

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
      className="enrollment-status-card-s1" 
    >
      <div>
        <div
          className="enrollment-status-card-s2" 
        >
          <Badge variant="success">
            <CheckCircle size={12} />
            <span>Application Active</span>
          </Badge>
          <Badge variant="primary">{course.level}</Badge>
        </div>

        <h3 className="enrollment-status-card-s3" >
          {course.title}
        </h3>

        <p
          className="enrollment-status-card-s4" 
        >
          {course.description}
        </p>
      </div>

      <div>
        <div
          className="enrollment-status-card-s5" 
        >
          <div className="enrollment-status-card-s6" >
            <User size={14} color="var(--primary)" />
            <span>{course.instructor}</span>
          </div>

          <div className="enrollment-status-card-s6" >
            <Clock size={14} color="#06b6d4" />
            <span>{course.duration_weeks} Weeks</span>
          </div>
        </div>

        <div className="enrollment-status-card-s7" >
          {isDemoUser ? (
            /* ========================================================
               1. UNLIMITED TRIAL FLOW (23091a32j4@rgmcet.edu.in)
               Both AI Coding Assignment & AI Interview have unlimited retakes,
               reset options, and direct launch access.
               ======================================================== */
            <div className="enrollment-status-card-s8" >
              <div
                className="enrollment-status-card-s9" 
              >
                <div
                  className="enrollment-status-card-s10" 
                >
                  <Sparkles size={14} color="#a5b4fc" />
                  <span>★ Unlimited VIP Trial (23091a32j4@rgmcet.edu.in)</span>
                </div>
                <div className="enrollment-status-card-s11" >
                  Unlimited Retries for both AI Coding Assignment & AI Voice Interview.
                </div>
              </div>

              {/* Passcode with Copy */}
              {course.unique_code && (
                <div
                  className="enrollment-status-card-s12" 
                >
                  <span className="enrollment-status-card-s13" >Exam Passcode:</span>
                  <div className="enrollment-status-card-s14" >
                    <code className="enrollment-status-card-s15" >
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
                      className="enrollment-status-card-s16" style={{ background: copiedCode ? 'rgba(16, 185, 129, 0.3)' : 'rgba(99, 102, 241, 0.25)', color: copiedCode ? '#34d399' : '#a5b4fc' }}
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
                className="btn btn-primary btn-block btn-sm enrollment-status-card-s17"
               
              >
                <Sparkles size={14} />
                <span>Start / Retake Stage 2: AI Interview (Unlimited)</span>
              </Link>

              {/* Action 2: AI Coding Assignment */}
              <Link
                to={`/assignment/${course.assignment_token || 'demo'}`}
                className="btn btn-secondary btn-block btn-sm enrollment-status-card-s18"
               
              >
                <Sparkles size={14} color="#a5b4fc" />
                <span>Launch / Retake Coding Assignment (Unlimited)</span>
              </Link>

              {/* Reset Trial Controls */}
              <div className="enrollment-status-card-s19" >
                <button
                  type="button"
                  onClick={handleResetInterview}
                  disabled={isResettingInterview}
                  className="btn btn-secondary btn-sm enrollment-status-card-s20"
                 
                  title="Clear previous interview answers and start completely fresh"
                >
                  <RotateCcw size={12} />
                  <span>{isResettingInterview ? 'Resetting...' : 'Reset Interview'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleResetAssignment}
                  disabled={isResettingAssignment}
                  className="btn btn-secondary btn-sm enrollment-status-card-s21"
                 
                  title="Clear prior assignment score & test run and regenerate fresh questions"
                >
                  <RotateCcw size={12} />
                  <span>{isResettingAssignment ? 'Resetting...' : 'Reset Coding'}</span>
                </button>
              </div>

              {course.assignment_score != null && (
                <div className="enrollment-status-card-s22" >
                  Latest Coding Score: <strong className="enrollment-status-card-s23" >{Math.round(course.assignment_score)}%</strong>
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
                  <div className="enrollment-status-card-s24" >
                    {(course.assignment_score ?? 0) >= 50 ? (
                      <div
                        className="enrollment-status-card-s25" 
                      >
                        <Sparkles size={14} color="#10b981" />
                        <span>Selected for Next AI Interview!</span>
                      </div>
                    ) : (
                      <div
                        className="enrollment-status-card-s26" 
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
                          className="btn btn-primary btn-block btn-sm enrollment-status-card-s27"
                         
                        >
                          <Sparkles size={14} />
                          <span>Start Stage 2: AI Interview (Camera & Mic Check)</span>
                        </Link>

                        <Link
                          to={`/assignment/${course.assignment_token}`}
                          className="btn btn-secondary btn-block btn-sm enrollment-status-card-s28"
                         
                        >
                          <span>View Coding Score ({Math.round(course.assignment_score ?? 0)}%)</span>
                        </Link>
                      </>
                    ) : (
                      <Link
                        to={`/assignment/${course.assignment_token}`}
                        className="btn btn-secondary btn-block btn-sm enrollment-status-card-s28"
                       
                      >
                        <span>View Assessment Result ({Math.round(course.assignment_score ?? 0)}%)</span>
                      </Link>
                    )}
                    <div className="enrollment-status-card-s29" >
                      Single Attempt Policy: 1/1 Completed
                    </div>
                  </div>
                ) : isTerminated ? (
                  <Link
                    to={`/assignment/${course.assignment_token}`}
                    className="btn btn-secondary btn-block btn-sm enrollment-status-card-s30"
                   
                  >
                    <AlertTriangle size={14} />
                    <span>Assessment Locked (Security Breach)</span>
                  </Link>
                ) : !hasSchedule ? (
                  <div
                    className="enrollment-status-card-s31" 
                  >
                    <Clock size={13} color="#f59e0b" />
                    <span>Interview: <strong>Pending Admin Schedule</strong></span>
                  </div>
                ) : (
                  <div className="enrollment-status-card-s24" >
                    {course.unique_code && (
                      <div
                        className="enrollment-status-card-s12" 
                      >
                        <span className="enrollment-status-card-s13" >Exam Passcode:</span>
                        <div className="enrollment-status-card-s14" >
                          <code className="enrollment-status-card-s15" >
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
                            className="enrollment-status-card-s16" style={{ background: copiedCode ? 'rgba(16, 185, 129, 0.3)' : 'rgba(99, 102, 241, 0.25)', color: copiedCode ? '#34d399' : '#a5b4fc' }}
                          >
                            {copiedCode ? '✓ Copied' : 'Copy'}
                          </button>
                        </div>
                      </div>
                    )}

                    {isFuture ? (
                      <Link
                        to={`/assignment/${course.assignment_token}`}
                        className="btn btn-secondary btn-block btn-sm enrollment-status-card-s32"
                       
                      >
                        <Calendar size={13} color="#38bdf8" />
                        <span>Scheduled: {formattedSchedule} ({course.duration_minutes || 60}m)</span>
                      </Link>
                    ) : (
                      <Link
                        to={`/assignment/${course.assignment_token}`}
                        className="btn btn-primary btn-block btn-sm enrollment-status-card-s33"
                       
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
            <div className="enrollment-status-card-s34" >
              <a
                href={`${API_BASE_URL}/api/v1/assignment/download/app?email=${encodeURIComponent(user?.email || '')}&token=${encodeURIComponent(course.assignment_token || '')}&name=${encodeURIComponent(user?.name || '')}&course=${encodeURIComponent(course.title || '')}&format=zip`}
                download="AIAssignmentSetup.zip"
                className="btn btn-secondary btn-sm enrollment-status-card-s35"
               
                title="Recommended: Fast download without Chrome security blocks"
              >
                <Download size={13} color="#34d399" />
                <span>Download (.zip) ⭐</span>
              </a>

              <a
                href={`${API_BASE_URL}/api/v1/assignment/download/app?email=${encodeURIComponent(user?.email || '')}&token=${encodeURIComponent(course.assignment_token || '')}&name=${encodeURIComponent(user?.name || '')}&course=${encodeURIComponent(course.title || '')}&format=exe`}
                download="AIAssignmentSetup.exe"
                className="btn btn-secondary btn-sm enrollment-status-card-s36"
               
                title="Direct Windows installer executable"
              >
                <Download size={13} color="#38bdf8" />
                <span>Direct (.exe)</span>
              </a>
            </div>
          ) : (
            <div
              className="enrollment-status-card-s37" 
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
            className="enrollment-status-card-s38" 
          >
            <div className="enrollment-status-card-s39" >
              💡 Chrome & Windows Download Guide:
            </div>
            <div className="enrollment-status-card-s40" >
              ✅ <strong>Recommended:</strong> Download <strong className="enrollment-status-card-s23" >.zip</strong> to bypass Chrome security blocking, then extract and run.
            </div>
            <div className="enrollment-status-card-s41" >
              ⚠️ <strong>If Chrome blocks .exe:</strong> Press <strong className="enrollment-status-card-s42" >Ctrl + J</strong> (Chrome Downloads) ➔ click <strong className="enrollment-status-card-s43" >"Keep dangerous file"</strong> ➔ <strong className="enrollment-status-card-s23" >"Keep anyway"</strong>.
            </div>
            <div className="enrollment-status-card-s41" >
              🛡️ <strong>If Windows SmartScreen warns:</strong> Click <strong className="enrollment-status-card-s43" >"More info"</strong> ➔ <strong className="enrollment-status-card-s23" >"Run anyway"</strong>.
            </div>
            <div className="enrollment-status-card-s44" >
              ✨ <em>No download needed?</em> Click the green button above to take your test directly in your browser.
            </div>
          </div>

          <Link
            to={`/courses/${course.id}`}
            className="btn btn-secondary btn-block btn-sm enrollment-status-card-s28"
           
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
