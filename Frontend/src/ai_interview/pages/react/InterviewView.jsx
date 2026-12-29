import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useSearchParams, Link, useNavigate } from 'react-router-dom';
import interviewApi from '@/api/interviewApi';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import Loader from "@/components/common/react/Loader";
import Card from "@/components/common/react/Card";
import Badge from "@/components/common/react/Badge";
import Button from "@/components/common/react/Button";
import {
  BrainCircuit,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  CheckCircle,
  AlertCircle,
  User,
  BookOpen,
  Award,
  Sparkles,
  Lock,
} from 'lucide-react';

import InterviewPrecheck from './InterviewPrecheck';
import InterviewRoom from './InterviewRoom';
import InterviewReport from './InterviewReport';
import "../css/InterviewView.css";

const InterviewView = () => {
  const { interviewToken } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const toast = useToast();

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [session, setSession] = useState(null);
  const [finalReport, setFinalReport] = useState(null);

  // Step 1: Candidate Verification & Initial Details state
  const [isDetailsVerified, setIsDetailsVerified] = useState(false);
  const [inputEmail, setInputEmail] = useState('');
  const [inputCode, setInputCode] = useState('');
  const [isVerifyingDetails, setIsVerifyingDetails] = useState(false);
  const [detailsError, setDetailsError] = useState(null);

  // Step 2: Camera & Voice Precheck state
  const [precheckVerified, setPrecheckVerified] = useState(false);

  const activeToken = interviewToken || searchParams.get('assignment_token') || '';
  const isUnlimitedTrial = Boolean(
    session?.is_unlimited_trial ||
    user?.email?.trim().toLowerCase() === '23091a32j4@rgmcet.edu.in'
  );

  const handleResetTrial = async () => {
    if (!window.confirm('Reset this AI interview session and start a fresh attempt (Unlimited Free Trial)?')) return;
    try {
      setIsLoading(true);
      const token = session?.interview_token || session?.assignment_token || activeToken || 'demo';
      await interviewApi.resetTrial(token);
      toast.success('Interview session reset! Starting fresh attempt.');
      navigate('/interview/start?force_restart=true', { replace: true });
      window.location.reload();
    } catch (err) {
      toast.error(err.response?.data?.detail || err.message || 'Failed to reset interview session');
      setIsLoading(false);
    }
  };

  const fetchSession = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);

    try {
      // 1. If we have a token in route (interview_token OR assignment_token)
      if (interviewToken && interviewToken !== 'start' && interviewToken !== 'demo') {
        const data = await interviewApi.getInterviewSession(interviewToken);
        setSession(data);
        if (data.candidate_email && !inputEmail) {
          setInputEmail(data.candidate_email);
        }
        if (data.unique_code && !inputCode) {
          setInputCode(data.unique_code);
        }
        if (data.precheck_verified || user?.email?.trim().toLowerCase() === '23091a32j4@rgmcet.edu.in') {
          setIsDetailsVerified(true);
          if (data.precheck_verified) setPrecheckVerified(true);
        }

        if (data.status === 'completed' && data.final_report) {
          setFinalReport(data.final_report);
        }
        return;
      }

      // 2. Otherwise start/resume via query parameters (e.g. ?assignment_token=... or ?user_id=...)
      const assignmentTokenParam = searchParams.get('assignment_token');
      const courseIdParam = searchParams.get('course_id');
      const forceRestartParam = searchParams.get('force_restart') === 'true';

      const data = await interviewApi.startOrResumeInterview({
        assignment_token: assignmentTokenParam,
        course_id: courseIdParam,
        user_id: user?.id,
        candidate_name: user?.name,
        candidate_email: user?.email,
        force_restart: forceRestartParam,
      });

      setSession(data);
      if (data.candidate_email && !inputEmail) {
        setInputEmail(data.candidate_email);
      }
      if (data.unique_code && !inputCode) {
        setInputCode(data.unique_code);
      }
      if (data.precheck_verified || user?.email?.trim().toLowerCase() === '23091a32j4@rgmcet.edu.in') {
        setIsDetailsVerified(true);
        if (data.precheck_verified) setPrecheckVerified(true);
      }

      if (data.interview_token && data.interview_token !== interviewToken) {
        navigate(`/interview/${data.interview_token}`, { replace: true });
      }
    } catch (err) {
      console.error('Failed to load interview session:', err);
      const detail = err.response?.data?.detail || err.message || 'Unable to load interview session.';
      setLoadError(detail);
    } finally {
      setIsLoading(false);
    }
  }, [interviewToken, searchParams, user, navigate, inputEmail, inputCode]);

  useEffect(() => {
    fetchSession();
  }, [fetchSession]);

  // Handle Step 1 Verification
  const handleVerifyDetails = async (e) => {
    if (e) e.preventDefault();
    const emailToVerify = (inputEmail || user?.email || session?.candidate_email || '').trim().toLowerCase();
    const codeToVerify = inputCode.trim().toUpperCase();

    if (!emailToVerify) {
      setDetailsError('Please enter your registered candidate email address.');
      return;
    }
    if (!codeToVerify) {
      setDetailsError('Please enter your Unique Exam Code from your invitation.');
      return;
    }

    setIsVerifyingDetails(true);
    setDetailsError(null);

    try {
      const targetToken = session?.interview_token || activeToken;
      await interviewApi.verifyAccess(targetToken, {
        username: emailToVerify,
        unique_code: codeToVerify,
      });

      setIsDetailsVerified(true);
      toast.success('Credentials verified! Please test your camera & microphone.');
    } catch (err) {
      const errorMsg =
        err.response?.data?.detail ||
        err.message ||
        'Access Denied: The Email or Unique Exam Code does not match the candidate record.';
      setDetailsError(errorMsg);
    } finally {
      setIsVerifyingDetails(false);
    }
  };

  if (isLoading) {
    return <Loader text="Connecting to AI Interview Engine and retrieving session details..." />;
  }

  // Pending Prerequisite Coding Assessment state
  if (session && session.status === 'pending_qualification') {
    return (
      <div className="interview-view-s1" >
        <Card elevated className="interview-view-s2" >
          <div
            className="interview-view-s3" 
          >
            <AlertTriangle size={32} />
          </div>
          <Badge variant="warning" className="interview-view-s4" >
            Prerequisite Assessment Required
          </Badge>
          <h2 className="interview-view-s5" >
            AI Coding Assessment Incomplete
          </h2>
          <p className="interview-view-s6" >
            Candidate <strong>{session.candidate_name}</strong> has not completed the practical coding simulation assessment yet (minimum 50% score required to qualify for Stage 2).
          </p>
          <div className="interview-view-s7" >
            <Link
              to={`/assignment/${session.assignment_token || activeToken}`}
              className="btn btn-primary interview-view-s8"
             
            >
              <Sparkles size={16} />
              <span>Launch AI Coding Assessment</span>
            </Link>
            <Link to="/my-enrollments" className="btn btn-secondary interview-view-s8">
              <ArrowLeft size={14} />
              <span>My Applications</span>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="interview-view-s1" >
        <Card elevated className="interview-view-s2" >
          <div
            className="interview-view-s9" 
          >
            <AlertTriangle size={32} />
          </div>
          <h2 className="interview-view-s5" >
            Interview Access Restricted
          </h2>
          <p className="interview-view-s10" >
            {loadError}
          </p>
          <div className="interview-view-s7" >
            {isUnlimitedTrial && (
              <button
                type="button"
                onClick={handleResetTrial}
                className="btn btn-primary interview-view-s11"
               
              >
                <Sparkles size={16} />
                <span>Start Fresh AI Interview (Unlimited Trial)</span>
              </button>
            )}
            <Link to="/my-enrollments" className="btn btn-secondary">
              <ArrowLeft size={14} />
              <span>Back to My Applications</span>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  // Completed State: Show Scorecard
  if (finalReport || session?.status === 'completed') {
    return (
      <InterviewReport
        report={finalReport || session?.final_report || {}}
        interviewToken={session?.interview_token || interviewToken}
        onRetake={() => {
          navigate('/interview/start?force_restart=true', { replace: true });
          window.location.reload();
        }}
      />
    );
  }

  // STEP 1: CANDIDATE VERIFICATION & INITIAL DETAILS (Matching AI Assignment)
  if (!isDetailsVerified) {
    return (
      <div
        className="interview-view-s12" 
      >
        <Card
          elevated
          className="interview-view-s13" 
        >
          <div
            className="interview-view-s14" 
          />

          <div
            className="interview-view-s15" 
          >
            <BrainCircuit size={32} />
          </div>

          <Badge variant="primary" className="interview-view-s16" >
            Stage 2: AI Voice Technical Interview
          </Badge>

          {isUnlimitedTrial && (
            <div
              className="interview-view-s17" 
            >
              <Sparkles size={13} color="#10b981" />
              <span>Unlimited VIP Trial (23091a32j4@rgmcet.edu.in)</span>
            </div>
          )}

          <h2 className="interview-view-s18" >
            Candidate Identity Verification
          </h2>
          <p className="interview-view-s19" >
            Review your candidate details and verify your credentials to begin your interview.
          </p>

          {/* Initial Candidate Details Box (Resolved from Token) */}
          <div
            className="interview-view-s20" 
          >
            <div className="interview-view-s21" >
              <span className="interview-view-s22" >Candidate:</span>
              <strong className="interview-view-s23" >{session?.candidate_name || 'Candidate'}</strong>
            </div>
            <div className="interview-view-s21" >
              <span className="interview-view-s22" >Target Track:</span>
              <span className="interview-view-s24" >{session?.course_title || 'Technical Track'}</span>
            </div>
            {session?.assignment_score != null && (
              <div className="interview-view-s21" >
                <span className="interview-view-s22" >Stage 1 Coding Score:</span>
                <span className="interview-view-s25" >
                  {Math.round(session.assignment_score)}% (Qualified)
                </span>
              </div>
            )}
            <div className="interview-view-s21" >
              <span className="interview-view-s22" >Interview Format:</span>
              <span className="interview-view-s26" >Interactive AI Voice & Camera Proctoring</span>
            </div>
          </div>

          {detailsError && (
            <div
              className="interview-view-s27" 
            >
              <AlertCircle size={18} className="interview-view-s28"  />
              <span>{detailsError}</span>
            </div>
          )}

          <form onSubmit={handleVerifyDetails} className="interview-view-s29" >
            <div className="interview-view-s30" >
              <label
                className="interview-view-s31" 
              >
                Candidate Email Address
              </label>
              <input
                type="email"
                value={inputEmail}
                onChange={(e) => setInputEmail(e.target.value)}
                placeholder="candidate@example.com"
                required
                className="interview-view-s32" 
              />
            </div>

            <div className="interview-view-s33" >
              <label
                className="interview-view-s31" 
              >
                Unique Exam Code / Passcode
              </label>
              <input
                type="text"
                value={inputCode}
                onChange={(e) => setInputCode(e.target.value.toUpperCase())}
                placeholder="e.g. 482910"
                required
                className="interview-view-s34" 
              />
              <span className="interview-view-s35" >
                Enter the passcode from your invitation or candidate dashboard.
              </span>
            </div>

            <Button
              type="submit"
              variant="primary"
              disabled={isVerifyingDetails}
              className="interview-view-s36" 
            >
              {isVerifyingDetails ? (
                <span>Verifying Credentials...</span>
              ) : (
                <>
                  <span>Verify & Proceed to Camera Check</span>
                  <ArrowRight size={18} />
                </>
              )}
            </Button>
          </form>

          {/* Stepper Footer */}
          <div
            className="interview-view-s37" 
          >
            <span>Flow: 1. Verify Details → 2. Camera & Mic Check → 3. AI Voice Interview</span>
            {session?.is_unlimited_trial && (
              <span className="interview-view-s38" >Unlimited Trial Account</span>
            )}
          </div>
        </Card>
      </div>
    );
  }

  // STEP 2: PRECHECK VERIFICATION (CAMERA & MICROPHONE ACCESS)
  if (!precheckVerified) {
    return (
      <InterviewPrecheck
        interviewToken={session?.interview_token}
        candidateName={session?.candidate_name}
        candidateEmail={session?.candidate_email || user?.email}
        courseTitle={session?.course_title}
        onVerificationComplete={() => {
          setPrecheckVerified(true);
          toast.success('Hardware verified! Live AI Interview unlocked.');
        }}
      />
    );
  }

  // STEP 3: LIVE AI VOICE TECHNICAL INTERVIEW WORKSPACE
  return (
    <InterviewRoom
      session={session}
      onInterviewComplete={(report) => {
        setFinalReport(report);
      }}
    />
  );
};

export default InterviewView;


