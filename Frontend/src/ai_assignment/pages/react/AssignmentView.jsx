import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useSearchParams, useNavigate, Link } from 'react-router-dom';
import { assignmentApi } from '@/api/assignmentApi';
import { API_BASE_URL } from '@/utils/constants';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import Card from "@/components/common/react/Card";
import Badge from "@/components/common/react/Badge";
import Button from "@/components/common/react/Button";
import Loader from "@/components/common/react/Loader";
import Modal from "@/components/common/react/Modal";
import {
  BrainCircuit,
  Play,
  Send,
  CheckCircle,
  XCircle,
  Clock,
  Sparkles,
  RotateCcw,
  Copy,
  Check,
  EyeOff,
  Terminal,
  ShieldCheck,
  AlertTriangle,
  Award,
  ArrowRight,
  Code2,
  FileCode,
  CheckCheck,
  Lock,
  KeyRound,
  ShieldAlert,
  VideoOff,
  Upload,
  Smartphone,
  Volume2,
  AlertOctagon,
  Calendar,
  AlertCircle,
} from 'lucide-react';
import ChromeRequiredCard from "@/components/common/react/ChromeRequiredCard";
import { checkIsGoogleChrome } from '@/utils/browserCheck';
import LiveProctoringFeed from "../../components/react/LiveProctoringFeed";
import PreExamVerification from "../../components/react/PreExamVerification";

import "../css/AssignmentView.css";

// ── Language config ──────────────────────────────────────────────────────────
const LANGUAGES = [
  { value: 'python',     label: 'Python 3 (CPython 3.12)' },
  { value: 'javascript', label: 'JavaScript (Node.js)' },
  { value: 'java',       label: 'Java 17' },
  { value: 'cpp',        label: 'C++ 17' },
  { value: 'c',          label: 'C (GCC)' },
];

const STARTER_TEMPLATES = {
  python: `def solution(data):
    # Write your solution here
    pass
`,
  javascript: `function solution(data) {
  // Write your solution here
  return null;
}
`,
  java: `import java.util.*;

public class Solution {
    public static Object solution(Object data) {
        // Write your solution here
        return null;
    }
}
`,
  cpp: `#include <bits/stdc++.h>
using namespace std;

auto solution(auto data) {
    // Write your solution here
    return 0;
}
`,
  c: `#include <stdio.h>
#include <stdlib.h>

int solution(int data) {
    /* Write your solution here */
    return 0;
}
`,
};

const AssignmentView = () => {
  const { assignmentToken: routeToken } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const toast = useToast();

  const isFromApp = searchParams.get('from_app') === 'true' || routeToken === 'app';
  const [currentToken, setCurrentToken] = useState(
    routeToken && routeToken !== 'app' ? routeToken : ''
  );
  const activeToken = currentToken || (routeToken && routeToken !== 'app' ? routeToken : '');

  const isUnlimitedTrial = Boolean(
    user?.email?.trim().toLowerCase() === '23091a32j4@rgmcet.edu.in'
  );

  const [isLoading, setIsLoading] = useState(Boolean(activeToken && activeToken !== 'app'));
  const [loadError, setLoadError] = useState(null);
  const [assignment, setAssignment] = useState(null);

  // Step 1: Candidate Details Entering state
  const [isDetailsVerified, setIsDetailsVerified] = useState(false);
  const [inputEmail, setInputEmail] = useState(user?.email || (isUnlimitedTrial ? '23091a32j4@rgmcet.edu.in' : ''));
  const [inputCode, setInputCode] = useState('');
  const [isVerifyingDetails, setIsVerifyingDetails] = useState(false);
  const [detailsError, setDetailsError] = useState(null);

  const handleResetTrial = async () => {
    if (!window.confirm('Reset this coding assessment and start a fresh attempt (Unlimited Free Trial)?')) return;
    try {
      setIsLoading(true);
      await assignmentApi.resetTrial(activeToken);
      toast.success('Assessment reset! Starting fresh attempt.');
      setSubmissionCompleted(false);
      setSubmissionReport(null);
      setIsExamTerminated(false);
      window.location.reload();
    } catch (err) {
      toast.error(err.response?.data?.detail || err.message || 'Failed to reset assessment');
      setIsLoading(false);
    }
  };

  // Active question index (0 or 1)
  const [activeQIndex, setActiveQIndex] = useState(0);

  // Solutions map: { [questionId]: code }
  const [solutions, setSolutions] = useState({});

  // Test results per question: { [questionId]: RunTestsResponse }
  const [testResults, setTestResults] = useState({});

  // UI state
  const [isRunningTests, setIsRunningTests] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [submissionCompleted, setSubmissionCompleted] = useState(false);
  const [submissionReport, setSubmissionReport] = useState(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [activeConsoleTab, setActiveConsoleTab] = useState('tests'); // 'tests' | 'output'

  // Timer countdown (dynamically initialized from assignment duration_minutes)
  const [timeLeft, setTimeLeft] = useState(3600);

  // Schedule Countdown for future-dated interviews
  const [scheduleCountdown, setScheduleCountdown] = useState(null);

  // Code editor textarea ref
  const textareaRef = useRef(null);

  // Language selector
  const [selectedLanguage, setSelectedLanguage] = useState('python');

  // Pre-exam Face & Audio verification (Step 2)
  const [isPrecheckVerified, setIsPrecheckVerified] = useState(false);

  // Proctoring / exam termination
  const [isExamTerminated, setIsExamTerminated] = useState(false);
  const [terminationReason, setTerminationReason] = useState('');
  const [terminationLogs, setTerminationLogs] = useState([]);

  // Fullscreen & Screen Lock State
  const [screenLockWarning, setScreenLockWarning] = useState(false);

  const enterFullscreen = useCallback(() => {
    try {
      const el = document.documentElement;
      if (el.requestFullscreen) {
        el.requestFullscreen().catch(() => {});
      } else if (el.webkitRequestFullscreen) {
        el.webkitRequestFullscreen();
      } else if (el.msRequestFullscreen) {
        el.msRequestFullscreen();
      }
    } catch (e) {
      console.warn('Fullscreen request failed:', e);
    }
  }, []);

  // Monitor fullscreen & screen-locking enforcement
  useEffect(() => {
    if (!isDetailsVerified || submissionCompleted || isExamTerminated) return;

    // Attempt automatic fullscreen upon credential verification
    enterFullscreen();

    const handleFullscreenChange = () => {
      const isFull = Boolean(document.fullscreenElement || document.webkitFullscreenElement || document.mozFullScreenElement);
      if (!isFull) {
        setScreenLockWarning(true);
      } else {
        setScreenLockWarning(false);
      }
    };

    const handleKeyDownProtection = (e) => {
      // Block F11, F12 (devtools), Ctrl+Shift+I/J/C, Ctrl+U (source), Ctrl+R (reload)
      if (
        e.key === 'F11' ||
        e.key === 'F12' ||
        (e.ctrlKey && e.shiftKey && (e.key === 'I' || e.key === 'i' || e.key === 'J' || e.key === 'j' || e.key === 'C' || e.key === 'c')) ||
        (e.ctrlKey && (e.key === 'u' || e.key === 'U' || e.key === 'r' || e.key === 'R'))
      ) {
        e.preventDefault();
      }
    };

    const handleContextMenu = (e) => {
      e.preventDefault();
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    window.addEventListener('keydown', handleKeyDownProtection);
    window.addEventListener('contextmenu', handleContextMenu);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
      window.removeEventListener('keydown', handleKeyDownProtection);
      window.removeEventListener('contextmenu', handleContextMenu);
    };
  }, [isDetailsVerified, submissionCompleted, isExamTerminated, enterFullscreen]);

  // Browser restriction state (Google Chrome only)
  const [browserState, setBrowserState] = useState(() => checkIsGoogleChrome());

  // Live countdown effect for future scheduled interviews
  useEffect(() => {
    if (assignment?.locked && assignment.schedule_status === 'scheduled_future' && assignment.assignment_datetime) {
      const targetTime = new Date(assignment.assignment_datetime).getTime();
      const updateCountdown = () => {
        const diff = Math.max(0, Math.floor((targetTime - Date.now()) / 1000));
        setScheduleCountdown(diff);
        if (diff <= 0) {
          window.location.reload();
        }
      };
      updateCountdown();
      const interval = setInterval(updateCountdown, 1000);
      return () => clearInterval(interval);
    }
  }, [assignment]);

  const formatScheduleDiff = (secs) => {
    if (secs === null || secs === undefined) return 'Calculating...';
    if (secs <= 0) return 'Opening room now...';
    const d = Math.floor(secs / 86400);
    const h = Math.floor((secs % 86400) / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    if (d > 0) return `${d}d ${h}h ${m}m ${s}s`;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // Helper to load assignment payload
  const applyAssignmentData = useCallback((data) => {
    setAssignment(data);
    if (data.candidate_email && !inputEmail) {
      setInputEmail(data.candidate_email);
    }
    if (data.duration_minutes) {
      setTimeLeft(Number(data.duration_minutes) * 60);
    }
    // Camera & Voice access is always required for active assessment session
    if (data.verification_completed) {
      setIsDetailsVerified(true);
    }

    // Populate initial solutions from questions starter_code
    const initialSolutions = {};
    if (data.questions && data.questions.length > 0) {
      data.questions.forEach((q) => {
        initialSolutions[q.id] = q.starter_code || '';
      });
    }
    setSolutions(initialSolutions);

    // If already submitted in past
    if (data.status === 'submitted') {
      setSubmissionCompleted(true);
      setSubmissionReport({
        score: data.score,
        status: data.status,
        ai_review: data.ai_review,
        submitted_at: data.submitted_at,
      });
    } else if (data.status === 'terminated_violation') {
      setIsExamTerminated(true);
      setTerminationReason(
        data.termination_reason || 'Examination terminated due to security violations.'
      );
      setTerminationLogs(data.proctor_violation_history || data.proctor_logs || []);
    }
  }, [inputEmail]);

  // Fetch or generate assignment on mount
  useEffect(() => {
    let isMounted = true;
    if (!activeToken || activeToken === 'app') {
      setIsLoading(false);
      return;
    }

    const fetchAssignmentData = async () => {
      setIsLoading(true);
      setLoadError(null);
      try {
        const data = await assignmentApi.getAssignment(activeToken, {
          username: inputEmail || user?.email,
          fromApp: isFromApp,
        });
        if (!isMounted) return;

        applyAssignmentData(data);

        // If user already logged in with matching email or demo account, mark details verified
        if (
          user?.email &&
          data.candidate_email &&
          user.email.trim().toLowerCase() === data.candidate_email.trim().toLowerCase() &&
          !data.locked
        ) {
          setIsDetailsVerified(true);
        }
      } catch (err) {
        if (!isMounted) return;
        setLoadError(err.message || 'Failed to load technical assessment.');
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    fetchAssignmentData();
    return () => {
      isMounted = false;
    };
  }, [activeToken, isFromApp, user?.email, applyAssignmentData]);

  // Step 1 Submission: Candidate Details Verification
  const handleVerifyDetails = async (e) => {
    if (e) e.preventDefault();
    const emailToVerify = (inputEmail || user?.email || '').trim().toLowerCase();
    const codeToVerify = inputCode.trim().toUpperCase();

    if (!emailToVerify) {
      setDetailsError('Please enter your registered candidate email address.');
      return;
    }
    if (!codeToVerify) {
      setDetailsError('Please enter your Unique Exam Code from your invitation email.');
      return;
    }

    setIsVerifyingDetails(true);
    setDetailsError(null);

    try {
      let resolvedToken = activeToken;

      // If we don't have a valid token yet (e.g. desktop app entry via /assignment/app)
      if (!resolvedToken || resolvedToken === 'app') {
        const lookupRes = await assignmentApi.lookupAssignment({
          email: emailToVerify,
          uniqueCode: codeToVerify,
        });
        resolvedToken = lookupRes.assignment_token;
        setCurrentToken(resolvedToken);
      }

      // Verify access credentials and unlock exam
      await assignmentApi.verifyAccess(resolvedToken, {
        username: emailToVerify,
        uniqueCode: codeToVerify,
        fromApp: isFromApp,
      });

      // Fetch active assessment with generated questions
      const data = await assignmentApi.getAssignment(resolvedToken, {
        username: emailToVerify,
        uniqueCode: codeToVerify,
        fromApp: isFromApp,
      });

      applyAssignmentData(data);
      setIsDetailsVerified(true);
      setIsPrecheckVerified(false); // ALWAYS require Camera & Voice Access verification before opening AI assignment
      toast.success('Gmail & Exam Code verified! Please grant Camera and Voice access.');
    } catch (err) {
      const errorMsg =
        err.response?.data?.detail ||
        err.message ||
        'Access Denied: The Email or Unique Exam Code does not match the invitation record.';
      setDetailsError(errorMsg);
    } finally {
      setIsVerifyingDetails(false);
    }
  };

  // Countdown timer effect
  useEffect(() => {
    if (submissionCompleted || !assignment) return;
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [submissionCompleted, assignment]);

  // Format timer MM:SS
  const formatTime = (secs) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const activeQuestion = assignment?.questions?.[activeQIndex];
  const activeCode = activeQuestion ? solutions[activeQuestion.id] || '' : '';
  const currentTestResult = activeQuestion ? testResults[activeQuestion.id] : null;

  // Handle code change
  const handleCodeChange = (e) => {
    if (!activeQuestion) return;
    const val = e.target.value;
    setSolutions((prev) => ({
      ...prev,
      [activeQuestion.id]: val,
    }));
  };

  // Support Tab key indentation in textarea
  const handleKeyDown = (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const textarea = textareaRef.current;
      if (!textarea) return;

      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const spaces = '    '; // 4 spaces

      const newCode = activeCode.substring(0, start) + spaces + activeCode.substring(end);
      setSolutions((prev) => ({
        ...prev,
        [activeQuestion.id]: newCode,
      }));

      // Set cursor position after the 4 spaces
      setTimeout(() => {
        textarea.selectionStart = textarea.selectionEnd = start + 4;
      }, 0);
    }
  };

  // Reset starter code (uses language-specific template)
  const handleResetCode = () => {
    if (!activeQuestion) return;
    const template = STARTER_TEMPLATES[selectedLanguage] || activeQuestion.starter_code || '';
    setSolutions((prev) => ({
      ...prev,
      [activeQuestion.id]: template,
    }));
    toast.info('Starter code reset to default template.');
  };

  // When language changes: update code to appropriate starter template
  const handleLanguageChange = (newLang) => {
    setSelectedLanguage(newLang);
    if (!activeQuestion) return;
    const template = STARTER_TEMPLATES[newLang] || '';
    setSolutions((prev) => ({
      ...prev,
      [activeQuestion.id]: template,
    }));
  };

  // Proctoring: warning callback
  const handleProctoringWarning = useCallback((violation) => {
    if (violation?.isCritical || violation?.type === 'mobile_phone' || violation?.type === 'multiple_persons') {
      return; // Do not display warning toast for mobile or multiple persons; instant critical exit
    }
    toast.warning(violation?.message || 'Proctoring violation detected.');
  }, [toast]);

  // Proctoring: termination callback
  const handleProctoringTerminate = useCallback((reason, history) => {
    setIsExamTerminated(true);
    setTerminationReason(reason || 'Examination terminated due to proctoring violations.');
    if (history && Array.isArray(history) && history.length > 0) {
      setTerminationLogs(history);
    }
  }, []);

  // Copy code
  const handleCopyCode = () => {
    navigator.clipboard.writeText(activeCode);
    setCopiedCode(true);
    toast.success('Code copied to clipboard.');
    setTimeout(() => setCopiedCode(false), 2000);
  };

  // Run Test Cases against public & hidden test suites
  const handleRunTests = async () => {
    if (!activeQuestion) return;
    setIsRunningTests(true);
    setActiveConsoleTab('tests');
    try {
      const res = await assignmentApi.runTests(activeToken, {
        questionId: activeQuestion.id,
        code: activeCode,
        language: selectedLanguage,
      });

      setTestResults((prev) => ({
        ...prev,
        [activeQuestion.id]: res,
      }));

      if (res.all_passed) {
        toast.success(`All ${res.total_tests} test cases (Public & Hidden) passed!`);
      } else if (res.compile_error) {
        toast.error('Execution encountered errors.');
        setActiveConsoleTab('output');
      } else {
        toast.warning(`${res.passed_tests} / ${res.total_tests} tests passed.`);
      }
    } catch (err) {
      toast.error(err.message || 'Failed to execute test cases.');
    } finally {
      setIsRunningTests(false);
    }
  };

  // Final Submit
  const handleFinalSubmit = async () => {
    if (!assignment) return;
    setIsSubmitting(true);
    try {
      const submissions = assignment.questions.map((q) => ({
        question_id: q.id,
        code: solutions[q.id] || q.starter_code || '',
        language: selectedLanguage,
      }));

      const res = await assignmentApi.submitAssignment(activeToken, submissions);
      setSubmissionReport(res);
      setSubmissionCompleted(true);
      setShowSubmitModal(false);
      toast.success('Assignment submitted successfully!');
    } catch (err) {
      toast.error(err.message || 'Submission failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // BROWSER RESTRICTION: GOOGLE CHROME ONLY (Bypassed when running in desktop app)
  if (!browserState.isChrome && !isFromApp) {
    return (
      <ChromeRequiredCard
        currentBrowser={browserState.currentBrowser}
        onRecheck={() => setBrowserState(checkIsGoogleChrome())}
      />
    );
  }

  if (isLoading) {
    return (
      <div className="page-wrapper assignment-view-s1">
        <Loader text="AI Engine is synthesizing your personalized technical assessment using Gemini AI..." />
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="assignment-container assignment-view-s2">
        <Card elevated className="assignment-view-s3" >
          <AlertTriangle size={48} color="#f87171" className="assignment-view-s4"  />
          <h2 className="assignment-view-s5" >
            Assessment Unavailable
          </h2>
          <p className="assignment-view-s6" >
            {loadError}
          </p>
          <Link to="/courses" className="btn btn-primary">
            Return to Courses
          </Link>
        </Card>
      </div>
    );
  }

  // SUBMISSION COMPLETED VIEW
  if (submissionCompleted && submissionReport) {
    const scoreVal = Math.round(submissionReport.score ?? 0);
    const isSelectedForInterview = scoreVal >= 50;

    return (
      <div className="assignment-container">
        <div className="results-modal-card">
          <div
            className="score-hero-circle"
            style={{
              borderColor: isSelectedForInterview ? '#10b981' : '#f59e0b',
              boxShadow: isSelectedForInterview ? '0 0 35px rgba(16, 185, 129, 0.35)' : 'none',
            }}
          >
            <span className="assignment-view-s7" >
              {scoreVal}%
            </span>
            <span className="assignment-view-s8" style={{ color: isSelectedForInterview ? '#6ee7b7' : '#fcd34d' }}>
              Score
            </span>
          </div>

          <div className="assignment-view-s9" >
            <Badge
              variant={isSelectedForInterview ? 'success' : 'warning'}
              className="assignment-view-s10" 
            >
              {isSelectedForInterview
                ? '★ SELECTED FOR NEXT AI INTERVIEW PROCESS'
                : 'ASSESSMENT COMPLETED (BELOW 50% THRESHOLD)'}
            </Badge>

            <h1 className="assignment-view-s11" >
              {isSelectedForInterview
                ? 'Congratulations! You Have Been Selected'
                : 'Assessment Evaluation Complete'}
            </h1>
            <p className="assignment-view-s12" >
              {isSelectedForInterview ? (
                <span>
                  Your assessment score of <strong className="assignment-view-s13" >{scoreVal}%</strong> is above the 50% cutoff threshold. You have been officially selected to advance to the <strong>Next AI Interview Process</strong> for <strong>{assignment?.course_title}</strong>.
                </span>
              ) : (
                <span>
                  You achieved a score of <strong className="assignment-view-s14" >{scoreVal}%</strong> for <strong>{assignment?.course_title}</strong>. A minimum score of <strong>50%</strong> is required to advance to the next AI Interview process.
                </span>
              )}
            </p>
          </div>

          {/* Qualified Interview Next Steps Callout */}
          {isSelectedForInterview && (
            <div
              className="assignment-view-s15" 
            >
              <div className="assignment-view-s16" >
                <Sparkles size={18} color="#10b981" />
                <span>Next Stage: AI Technical Interview Process</span>
              </div>
              <p className="assignment-view-s17" >
                Your code implementation and logic benchmarks satisfied the prerequisite standards. Your profile has been updated to <strong>Selected for Next AI Interview</strong>. Check your applications dashboard for scheduling details.
              </p>
            </div>
          )}

          {/* Test stats */}
          <div
            className="assignment-view-s18" 
          >
            <div
              className="assignment-view-s19" 
            >
              <div className="assignment-view-s20" >
                {submissionReport.passed_questions ?? assignment?.passed_questions ?? '-'} /{' '}
                {submissionReport.total_questions ?? assignment?.total_questions ?? 2}
              </div>
              <div className="assignment-view-s21" >
                Problems Solved
              </div>
            </div>

            <div
              className="assignment-view-s19" 
            >
              <div className="assignment-view-s22" >
                {submissionReport.total_tests_passed ?? '-'} / {submissionReport.total_tests_count ?? '-'}
              </div>
              <div className="assignment-view-s21" >
                All Test Cases (Public + Hidden)
              </div>
            </div>
          </div>

          {/* AI Review from Gemini */}
          {submissionReport.ai_review && (
            <div className="ai-review-box">
              <div className="assignment-view-s23" >
                <BrainCircuit size={20} color="#a855f7" />
                <h3 className="assignment-view-s24" >
                  Gemini AI Code Review
                </h3>
                <span
                  className="assignment-view-s25" 
                >
                  {submissionReport.ai_review.verdict || 'Evaluated'}
                </span>
              </div>

              <p className="assignment-view-s26" >
                {submissionReport.ai_review.technical_feedback}
              </p>

              {submissionReport.ai_review.strengths && (
                <div className="assignment-view-s27" >
                  <div className="assignment-view-s28" >
                    Key Strengths:
                  </div>
                  <ul className="assignment-view-s29" >
                    {submissionReport.ai_review.strengths.map((str, idx) => (
                      <li key={idx} className="assignment-view-s30" >
                        {str}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {submissionReport.ai_review.areas_for_growth && (
                <div>
                  <div className="assignment-view-s31" >
                    Recommendations:
                  </div>
                  <ul className="assignment-view-s29" >
                    {submissionReport.ai_review.areas_for_growth.map((str, idx) => (
                      <li key={idx} className="assignment-view-s30" >
                        {str}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          <div className="assignment-view-s32" >
            {isSelectedForInterview && (
              <Link
                to={`/interview/start?assignment_token=${activeToken}`}
                className="btn btn-primary assignment-view-s33"
               
              >
                <Sparkles size={16} />
                <span>Launch Stage 2: AI Interview (Camera & Mic Check)</span>
              </Link>
            )}
            {isUnlimitedTrial && (
              <button
                type="button"
                onClick={handleResetTrial}
                className="btn btn-warning assignment-view-s34"
               
              >
                <RotateCcw size={16} />
                <span>Retake Assessment (Unlimited Free Trial)</span>
              </button>
            )}
            <Link to="/my-enrollments" className="btn btn-secondary">
              View My Applications
            </Link>
            <Link to="/courses" className="btn btn-secondary">
              Back to Catalog
            </Link>
          </div>
          <div className="assignment-view-s35" style={{ color: isUnlimitedTrial ? '#a5b4fc' : '#94a3b8' }}>
            {isUnlimitedTrial ? (
              <span>★ Unlimited Free Trial Active for <strong>23091a32j4@rgmcet.edu.in</strong> (Unlimited Retries)</span>
            ) : (
              <span>Candidate Examination Policy: <strong>Single Attempt Limit (1/1 Completed)</strong></span>
            )}
          </div>
        </div>
      </div>
    );
  }

  // EXAM TERMINATED VIEW (Detailed Reason & Proctoring Incident Breakdown)
  if (isExamTerminated) {
    const formattedTerminatedAt = assignment?.terminated_at
      ? new Date(assignment.terminated_at).toLocaleString()
      : new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    return (
      <div className="assignment-container assignment-view-s36">
        <Card
          elevated
          className="assignment-view-s37" 
        >
          {/* Header Icon & Badges */}
          <div className="assignment-view-s9" >
            <div
              className="assignment-view-s38" 
            >
              <AlertOctagon size={42} />
            </div>

            <div className="assignment-view-s39" >
              <Badge variant="danger">Academic Integrity Lockout</Badge>
              <Badge variant="secondary">Proctoring System Enforced</Badge>
            </div>

            <h1 className="assignment-view-s40" >
              Examination Terminated
            </h1>

            <p className="assignment-view-s41" >
              Candidate: <strong>{assignment?.candidate_name || 'Candidate'}</strong> ? Course: <strong>{assignment?.course_title || 'AI Technical Assessment'}</strong>
            </p>
          </div>

          {/* Primary Reason Callout Box */}
          <div
            className="assignment-view-s42" 
          >
            <div className="assignment-view-s43" >
              <ShieldAlert size={20} color="#f87171" />
              <span
                className="assignment-view-s44" 
              >
                Official Termination Reason
              </span>
            </div>

            <div className="assignment-view-s45" >
              {terminationReason || 'Multiple proctoring violations detected exceeding security limits.'}
            </div>

            <div className="assignment-view-s46" >
              <Clock size={14} />
              <span>Terminated At: {formattedTerminatedAt}</span>
            </div>
          </div>

          {/* Chronological Breakdown of Detected Violations / Strikes */}
          <div className="assignment-view-s47" >
            <h3 className="assignment-view-s48" >
              <AlertTriangle size={18} color="#f59e0b" />
              Violation Audit Trail ({terminationLogs.length > 0 ? `${terminationLogs.length} incident(s) logged` : 'Security Strikes Log'})
            </h3>

            {terminationLogs && terminationLogs.length > 0 ? (
              <div className="assignment-view-s49" >
                {terminationLogs.map((log, index) => {
                  const isCritical = log.isCritical || log.severity === 'critical';
                  const strikeNum = log.strike || index + 1;

                  return (
                    <div
                      key={index}
                      className="assignment-view-s50" style={{ border: `1px solid ${isCritical ? 'rgba(239, 68, 68, 0.4)' : 'rgba(245, 158, 11, 0.3)'}` }}
                    >
                      <div
                        className="assignment-view-s51" style={{ background: isCritical ? 'rgba(239, 68, 68, 0.2)' : 'rgba(245, 158, 11, 0.2)', color: isCritical ? '#f87171' : '#fbbf24' }}
                      >
                        {log.type === 'mobile_phone' ? (
                          <Smartphone size={16} />
                        ) : log.type === 'other_voice' ? (
                          <Volume2 size={16} />
                        ) : log.type === 'screen_shift' ? (
                          <EyeOff size={16} />
                        ) : (
                          <AlertTriangle size={16} />
                        )}
                      </div>

                      <div className="assignment-view-s52" >
                        <div className="assignment-view-s53" >
                          <span
                            className="assignment-view-s54" style={{ color: isCritical ? '#f87171' : '#fbbf24' }}
                          >
                            {isCritical ? 'Immediate Critical Exit' : `Security Strike ${strikeNum} of 3`}
                          </span>

                          <span className="assignment-view-s55" >
                            {log.timestamp || log.isoTime || formattedTerminatedAt}
                          </span>
                        </div>

                        <p className="assignment-view-s56" >
                          {log.message || log.details || 'Integrity violation detected.'}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div
                className="assignment-view-s57" 
              >
                The assessment was locked because the monitoring system detected one or more severe integrity breaches:
                <ul className="assignment-view-s58" >
                  <li>Unauthorized mobile device usage observed by camera vision</li>
                  <li>Candidate navigated away from active assessment tab or window</li>
                  <li>Secondary voice or background conversation detected in room</li>
                  <li>Security strike limit (3/3 strikes) exceeded during examination</li>
                </ul>
              </div>
            )}
          </div>

          {/* Administrative Notice Box */}
          <div
            className="assignment-view-s59" 
          >
            <p className="assignment-view-s60" >
              <strong>Policy Notice:</strong> In accordance with technical examination regulations, all webcam snapshots, audio telemetry, and window focus logs have been permanently recorded in the database.
            </p>
            <div>
              Assessment Result: <strong className="assignment-view-s61" >Disqualified (Score: 0.0%)</strong> ? Status: <strong className="assignment-view-s62" >Terminated (Proctoring Violation)</strong>
            </div>
            {activeToken && (
              <div className="assignment-view-s63" >
                Incident Reference Token: {activeToken}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="assignment-view-s64" >
            <Button
              variant="primary"
              onClick={async () => {
                try {
                  setIsLoading(true);
                  if (activeToken && activeToken !== 'app') {
                    await assignmentApi.resetTrial(activeToken);
                  }
                  toast.success('Assessment reset! Starting single-screen exam.');
                  setIsExamTerminated(false);
                  setIsDetailsVerified(false);
                  setIsPrecheckVerified(false);
                  window.location.reload();
                } catch (e) {
                  setIsExamTerminated(false);
                  setIsDetailsVerified(false);
                  setIsPrecheckVerified(false);
                  setIsLoading(false);
                }
              }}
              className="assignment-view-s65" 
            >
              <RotateCcw size={16} />
              <span>Restart & Begin on Single Screen</span>
            </Button>
            <Link to="/courses" className="btn btn-secondary">
              Back to Catalog
            </Link>
            <Link to="/my-enrollments" className="btn btn-secondary">
              View My Applications
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  // STEP 1: CANDIDATE DETAILS ENTERING (SINGLE UNIFIED APPLICATION)
  if (!isDetailsVerified && !submissionCompleted && !isExamTerminated) {
    return (
      <div className="assignment-container assignment-view-s66">
        <Card
          elevated
          className="assignment-view-s67" 
        >
          {/* Progress Header */}
          <div
            className="assignment-view-s68" 
          >
            <div className="assignment-view-s69" >
              <Badge variant="primary">Step 1 of 2: Login Gmail & Code</Badge>
              {isFromApp && <Badge variant="success">Desktop Application</Badge>}
            </div>
            <div
              className="assignment-view-s70" 
            >
              <ShieldCheck size={16} color="#10b981" />
              <span>Proctored Environment</span>
            </div>
          </div>

          {/* Hero Icon & Title */}
          <div className="assignment-view-s71" >
            <div
              className="assignment-view-s72" 
            >
              <KeyRound size={32} />
            </div>
            <h1 className="assignment-view-s73" >
              Candidate Login
            </h1>
            <p className="assignment-view-s74" >
              Please enter your registered Gmail and Unique Exam Code. Next, you will grant Camera & Voice access before the AI Assignment opens.
            </p>
          </div>

          {detailsError && (
            <div
              className="assignment-view-s75" 
            >
              <AlertCircle size={18} className="assignment-view-s76"  />
              <span>{detailsError}</span>
            </div>
          )}

          <form onSubmit={handleVerifyDetails} className="assignment-view-s77" >
            <div className="assignment-view-s78" >
              <label className="assignment-view-s79" >
                Candidate Email Address
              </label>
              <input
                type="email"
                value={inputEmail}
                onChange={(e) => setInputEmail(e.target.value)}
                placeholder="candidate@example.com"
                required
                className="assignment-view-s80" 
              />
            </div>

            <div className="assignment-view-s81" >
              <label className="assignment-view-s79" >
                Unique Exam Code
              </label>
              <input
                type="text"
                value={inputCode}
                onChange={(e) => setInputCode(e.target.value.toUpperCase())}
                placeholder="e.g. 482910"
                required
                className="assignment-view-s82" 
              />
              <span className="assignment-view-s83" >
                Enter the passcode from your shortlist invitation email or candidate dashboard.
              </span>
            </div>

            <Button
              type="submit"
              variant="primary"
              disabled={isVerifyingDetails}
              className="assignment-view-s84" 
            >
              {isVerifyingDetails ? (
                <span>Verifying Credentials...</span>
              ) : (
                <>
                  <span>Verify & Proceed to Camera & Voice Access</span>
                  <ArrowRight size={18} />
                </>
              )}
            </Button>
          </form>

          {/* Stepper Footer */}
          <div
            className="assignment-view-s85" 
          >
            <span>Flow: 1. Login Gmail & Code → 2. Camera & Voice Access → 3. AI Assignment</span>
            {isUnlimitedTrial && (
              <span className="assignment-view-s86" >Unlimited Free Trial Account</span>
            )}
          </div>
        </Card>
      </div>
    );
  }

  // STEP 2: PRE-EXAM VERIFICATION (CAMERA & VOICE CHECK)
  if (!isPrecheckVerified && !submissionCompleted && !isExamTerminated) {
    return (
      <div className="assignment-container">
        <PreExamVerification
          assignmentToken={activeToken}
          candidateName={assignment?.candidate_name}
          courseTitle={assignment?.course_title}
          onVerificationComplete={() => {
            setIsPrecheckVerified(true);
            toast.success('Face & Audio verification saved in database! Coding workspace unlocked.');
          }}
        />
      </div>
    );
  }

  // ACTIVE INTERVIEW & CODING WORKSPACE
  return (
    <div className="assignment-container">
      {/* Screen Lock Security Overlay */}
      {screenLockWarning && isDetailsVerified && !submissionCompleted && !isExamTerminated && (
        <div
          className="assignment-view-s87" 
        >
          <div
            className="assignment-view-s88" 
          >
            <Lock size={40} />
          </div>

          <Badge variant="danger" className="assignment-view-s89" >
            SECURITY LOCK ACTIVATED
          </Badge>

          <h1 className="assignment-view-s90" >
            Assessment Screen Locked
          </h1>

          <p className="assignment-view-s91" >
            Full-screen locked mode is strictly required to maintain assessment integrity. Exiting full-screen or switching windows triggers proctoring violation alerts.
          </p>

          <Button
            type="button"
            variant="primary"
            onClick={() => {
              enterFullscreen();
              setScreenLockWarning(false);
            }}
            className="assignment-view-s92" 
          >
            <ShieldCheck size={22} />
            <span>Unlock Screen & Return to Assessment</span>
          </Button>

          <span className="assignment-view-s93" >
            All window focus changes and screen unlocks are permanently recorded.
          </span>
        </div>
      )}

      {/* Top Header Bar */}
      <div className="assignment-header">
        <div className="assignment-meta-left">
          <div className="assignment-icon-badge">
            <BrainCircuit size={24} />
          </div>
          <div>
            <div className="assignment-view-s94" >
              <h2 className="assignment-view-s95" >
                {assignment?.course_title || 'AI Technical Assessment'}
              </h2>
              <Badge variant="success">Shortlisted Candidate</Badge>
              <Badge variant="primary">Google Chrome</Badge>
            </div>
            <p className="assignment-view-s96" >
              Candidate: <strong className="assignment-view-s97" >{assignment?.candidate_name}</strong> • Powered by Gemini AI
            </p>
          </div>
        </div>

        <div className="assignment-header-actions">
          {/* Live countdown timer */}
          <div className={`timer-pill ${timeLeft < 600 ? 'warning' : ''}`}>
            <Clock size={16} />
            <span>{formatTime(timeLeft)}</span>
          </div>

          <Button
            variant="primary"
            size="md"
            icon={<Send size={16} />}
            onClick={() => setShowSubmitModal(true)}
            disabled={isExamTerminated}
          >
            Submit Assessment
          </Button>
        </div>
      </div>

      {/* Question Selector Tabs */}
      <div className="question-tabs-bar">
        {assignment?.questions?.map((q, index) => {
          const qResult = testResults[q.id];
          const isPassed = qResult?.all_passed;

          return (
            <button
              key={q.id}
              className={`question-tab-btn ${activeQIndex === index ? 'active' : ''}`}
              onClick={() => setActiveQIndex(index)}
            >
              <div className="assignment-view-s98" >
                <Code2 size={18} color={activeQIndex === index ? '#818cf8' : 'var(--text-muted)'} />
                <span>
                  Question {index + 1}: {q.title}
                </span>
              </div>

              <div className="assignment-view-s99" >
                <span
                  className={
                    q.difficulty.toLowerCase() === 'easy'
                      ? 'badge-difficulty-easy'
                      : q.difficulty.toLowerCase() === 'hard'
                      ? 'badge-difficulty-hard'
                      : 'badge-difficulty-medium'
                  }
                >
                  {q.difficulty}
                </span>
                {isPassed && (
                  <CheckCircle size={16} color="#34d399" title="All tests passed" />
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Split IDE Grid */}
      {activeQuestion && (
        <div className="ide-split-grid">
          {/* Left Pane: Problem Description */}
          <div className="problem-pane">
            <div className="problem-header">
              <div>
                <h3 className="problem-title">{activeQuestion.title}</h3>
                <div className="assignment-view-s100" >
                  <span
                    className={
                      activeQuestion.difficulty.toLowerCase() === 'easy'
                        ? 'badge-difficulty-easy'
                        : activeQuestion.difficulty.toLowerCase() === 'hard'
                        ? 'badge-difficulty-hard'
                        : 'badge-difficulty-medium'
                    }
                  >
                    {activeQuestion.difficulty}
                  </span>
                  <Badge variant="default">{activeQuestion.category}</Badge>
                </div>
              </div>
            </div>

            {/* AI Personalization Banner */}
            <div className="ai-tailored-banner">
              <Sparkles size={16} color="#a5b4fc" className="assignment-view-s76"  />
              <span>
                Generated specifically from your resume background and the requirements for{' '}
                <strong>{assignment?.course_title}</strong>.
              </span>
            </div>

            {/* Problem Statement */}
            <div>
              <h4 className="problem-section-title">Problem Statement</h4>
              <p className="problem-description-text">{activeQuestion.problem_statement}</p>
            </div>

            {/* Constraints */}
            {activeQuestion.constraints && activeQuestion.constraints.length > 0 && (
              <div>
                <h4 className="problem-section-title">Constraints</h4>
                <ul className="assignment-view-s101" >
                  {activeQuestion.constraints.map((c, idx) => (
                    <li key={idx} className="assignment-view-s102" >
                      {c}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Public Test Cases Examples */}
            <div>
              <h4 className="problem-section-title">Example Test Cases (Visible)</h4>
              {activeQuestion.public_test_cases?.map((example, idx) => (
                <div key={idx} className="test-case-example-card">
                  <div className="assignment-view-s103" >
                    Example {idx + 1}
                  </div>
                  <div className="example-row">
                    <strong>Input: </strong>
                    <code>{JSON.stringify(example.input)}</code>
                  </div>
                  <div className="example-row">
                    <strong>Expected Output: </strong>
                    <code>{JSON.stringify(example.expected_output)}</code>
                  </div>
                  {example.explanation && (
                    <div className="example-row assignment-view-s104">
                      <em>Explanation: {example.explanation}</em>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Hidden Test Cases Security Notice */}
            <div className="hidden-security-card">
              <div className="assignment-view-s105" >
                <EyeOff size={16} color="#94a3b8" />
                <span className="assignment-view-s106" >
                  {activeQuestion.hidden_test_cases_count} Hidden Test Cases Active
                </span>
              </div>
              <p className="assignment-view-s107" >
                Boundary edge cases and large scale states are evaluated on the backend when you run tests.
                Inputs and expected outputs are confidential during the interview, but your pass/fail status
                is evaluated in real-time.
              </p>
            </div>
          </div>

          {/* Right Pane: Code Editor & Console */}
          <div className="editor-pane">
            <div className="code-editor-box">
              {/* Editor Toolbar */}
              <div className="editor-toolbar">
                {/* Language Selector */}
                <div className="editor-lang-badge assignment-view-s108">
                  <FileCode size={16} className="assignment-view-s109"  />
                  <select
                    value={selectedLanguage}
                    onChange={(e) => handleLanguageChange(e.target.value)}
                    className="assignment-view-s110" 
                  >
                    {LANGUAGES.map((lang) => (
                      <option key={lang.value} value={lang.value}>{lang.label}</option>
                    ))}
                  </select>
                </div>

                <div className="assignment-view-s99" >
                  <button
                    onClick={handleCopyCode}
                    className="btn btn-secondary btn-sm assignment-view-s111"
                   
                    title="Copy code"
                  >
                    {copiedCode ? <Check size={14} color="#10b981" /> : <Copy size={14} />}
                    <span>{copiedCode ? 'Copied' : 'Copy'}</span>
                  </button>

                  <button
                    onClick={handleResetCode}
                    className="btn btn-secondary btn-sm assignment-view-s111"
                   
                    title="Reset to default starter template"
                  >
                    <RotateCcw size={14} />
                    <span>Reset</span>
                  </button>
                </div>
              </div>

              {/* Editor Textarea */}
              <div className="editor-textarea-wrapper">
                <textarea
                  ref={textareaRef}
                  value={activeCode}
                  onChange={handleCodeChange}
                  onKeyDown={handleKeyDown}
                  className="code-textarea"
                  placeholder={selectedLanguage === 'python' ? 'def solution(...):\n    # Write your solution here' : '// Write your solution here'}
                  spellCheck={false}
                />
              </div>
            </div>

            {/* Test Results Console */}
            <div className="console-panel">
              <div className="console-tabs-header">
                <div className="console-tab-buttons">
                  <button
                    className={`console-tab-btn ${activeConsoleTab === 'tests' ? 'active' : ''}`}
                    onClick={() => setActiveConsoleTab('tests')}
                  >
                    Test Cases Evaluation {currentTestResult && `(${currentTestResult.passed_tests}/${currentTestResult.total_tests})`}
                  </button>
                  <button
                    className={`console-tab-btn ${activeConsoleTab === 'output' ? 'active' : ''}`}
                    onClick={() => setActiveConsoleTab('output')}
                  >
                    <Terminal size={14} className="assignment-view-s112"  />
                    Console / Stderr
                  </button>
                </div>

                {currentTestResult && (
                  <span
                    className="assignment-view-s113" style={{ color: currentTestResult.all_passed ? '#34d399' : '#f87171' }}
                  >
                    {currentTestResult.all_passed ? 'All Tests Passed' : 'Tests Incomplete'}
                  </span>
                )}
              </div>

              <div className="console-content">
                {activeConsoleTab === 'tests' ? (
                  !currentTestResult ? (
                    <div className="assignment-view-s114" >
                      Click <strong>"Run Code & Tests"</strong> below to test your solution against both public and hidden test cases.
                    </div>
                  ) : (
                    <div className="test-results-grid">
                      {/* Public Test Cases */}
                      <div className="assignment-view-s115" >
                        Public Test Cases:
                      </div>

                      {currentTestResult.public_results?.map((pub) => (
                        <div
                          key={pub.test_index}
                          className={`test-result-card ${pub.passed ? 'passed' : 'failed'}`}
                        >
                          <div className="test-result-top">
                            <span className="assignment-view-s116" >
                              Case {pub.test_index}
                            </span>
                            <div className="assignment-view-s117" >
                              <span className="assignment-view-s118" >
                                {pub.execution_time_ms} ms
                              </span>
                              {pub.passed ? (
                                <span className="badge-passed">
                                  <CheckCircle size={14} /> Passed
                                </span>
                              ) : (
                                <span className="badge-failed">
                                  <XCircle size={14} /> Failed
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="assignment-view-s119" >
                            <div>
                              <span className="assignment-view-s120" >Input: </span>
                              <code className="assignment-view-s121" >{JSON.stringify(pub.input)}</code>
                            </div>
                            <div>
                              <span className="assignment-view-s120" >Expected: </span>
                              <code className="assignment-view-s122" >{JSON.stringify(pub.expected_output)}</code>
                            </div>
                            <div>
                              <span className="assignment-view-s120" >Output: </span>
                              <code style={{ color: pub.passed ? '#86efac' : '#fca5a5' }}>
                                {JSON.stringify(pub.actual_output)}
                              </code>
                            </div>
                            {pub.error && (
                              <div className="assignment-view-s123" >
                                Error: {pub.error}
                              </div>
                            )}
                          </div>
                        </div>
                      ))}

                      {/* Hidden Test Cases */}
                      <div
                        className="assignment-view-s124" 
                      >
                        Hidden Test Cases (Confidential States):
                      </div>

                      {currentTestResult.hidden_results?.map((hid) => (
                        <div
                          key={hid.test_index}
                          className={`hidden-result-pill ${hid.passed ? 'passed' : 'failed'}`}
                        >
                          <div className="assignment-view-s99" >
                            <EyeOff size={15} color="var(--text-muted)" />
                            <span className="assignment-view-s125" >
                              Hidden Test Case {hid.test_index}
                            </span>
                          </div>

                          <div className="assignment-view-s117" >
                            <span className="assignment-view-s118" >
                              {hid.execution_time_ms} ms
                            </span>
                            {hid.passed ? (
                              <span className="badge-passed">
                                <CheckCircle size={14} /> Passed
                              </span>
                            ) : (
                              <span className="badge-failed">
                                <XCircle size={14} /> Hidden State Not Satisfied
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )
                ) : (
                  <div>
                    {currentTestResult?.stdout && (
                      <div className="assignment-view-s126" >
                        <div className="assignment-view-s127" >Stdout:</div>
                        <pre
                          className="assignment-view-s128" 
                        >
                          {currentTestResult.stdout}
                        </pre>
                      </div>
                    )}

                    {currentTestResult?.compile_error ? (
                      <div>
                        <div className="assignment-view-s129" >Execution Error:</div>
                        <pre
                          className="assignment-view-s130" 
                        >
                          {currentTestResult.compile_error}
                        </pre>
                      </div>
                    ) : (
                      !currentTestResult?.stdout && (
                        <div className="assignment-view-s131" >
                          No output generated. Print statements will appear here.
                        </div>
                      )
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Actions Bar */}
            <div className="editor-actions-bar">
              <div className="assignment-view-s132" >
                {activeQIndex > 0 && (
                  <Button
                    variant="secondary"
                    size="md"
                    onClick={() => setActiveQIndex((prev) => prev - 1)}
                  >
                    Previous Question
                  </Button>
                )}
                {activeQIndex < (assignment?.questions?.length || 1) - 1 && (
                  <Button
                    variant="secondary"
                    size="md"
                    onClick={() => setActiveQIndex((prev) => prev + 1)}
                  >
                    Next Question
                  </Button>
                )}
              </div>

              <div className="assignment-view-s133" >
                <Button
                  variant="secondary"
                  size="md"
                  icon={<Play size={15} />}
                  isLoading={isRunningTests}
                  onClick={handleRunTests}
                >
                  Run Code & Tests
                </Button>

                <Button
                  variant="primary"
                  size="md"
                  icon={<Send size={15} />}
                  onClick={() => setShowSubmitModal(true)}
                >
                  Submit All
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Live AI Proctoring Feed */}
      {!submissionCompleted && !isExamTerminated && assignment && !assignment.locked && (
        <LiveProctoringFeed
          assignmentToken={activeToken}
          isActive={!submissionCompleted && !isExamTerminated}
          onWarning={handleProctoringWarning}
          onTerminate={handleProctoringTerminate}
        />
      )}

      {/* Submit Confirmation Modal */}
      <Modal
        isOpen={showSubmitModal}
        onClose={() => setShowSubmitModal(false)}
        title="Confirm Assessment Submission"
      >
        <div className="assignment-view-s134" >
          <p className="assignment-view-s135" >
            You are about to submit your solutions for both coding problems. Our evaluation engine and
            Gemini AI will test all public and hidden test cases, compile code metrics, and finalize your score.
          </p>

          <div
            className="assignment-view-s136" 
          >
            {assignment?.questions?.map((q, idx) => {
              const res = testResults[q.id];
              return (
                <div
                  key={q.id}
                  className="assignment-view-s137" style={{ marginBottom: idx === 0 ? '0.75rem' : 0 }}
                >
                  <span className="assignment-view-s138" >
                    Question {idx + 1}: {q.title}
                  </span>
                  {res?.all_passed ? (
                    <Badge variant="success">All Tests Passed</Badge>
                  ) : res ? (
                    <Badge variant="warning">{res.passed_tests} / {res.total_tests} Passed</Badge>
                  ) : (
                    <Badge variant="default">Untested</Badge>
                  )}
                </div>
              );
            })}
          </div>

          <div className="assignment-view-s139" >
            <Button variant="secondary" onClick={() => setShowSubmitModal(false)}>
              Continue Coding
            </Button>
            <Button
              variant="primary"
              isLoading={isSubmitting}
              onClick={handleFinalSubmit}
            >
              Confirm Final Submission
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default AssignmentView;
