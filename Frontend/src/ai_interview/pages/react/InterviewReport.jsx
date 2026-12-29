import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Award,
  CheckCircle,
  BrainCircuit,
  MessageSquare,
  Sparkles,
  TrendingUp,
  ArrowRight,
  ShieldCheck,
  ShieldAlert,
  ChevronDown,
  Smartphone,
  Users,
  Volume2,
  RotateCcw,
} from 'lucide-react';
import Card from "@/components/common/react/Card";
import Badge from "@/components/common/react/Badge";
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import interviewApi from '@/api/interviewApi';
import "../css/InterviewReport.css";

const InterviewReport = ({ report, interviewToken, onRetake }) => {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [isResetting, setIsResetting] = useState(false);

  const overallScore = Math.round(report.overall_score || 0);
  const verdict = report.hiring_verdict || 'Hire';
  const isHire = verdict.includes('Hire');

  const isUnlimitedTrial = Boolean(
    report.is_unlimited_trial ||
    user?.email?.trim().toLowerCase() === '23091a32j4@rgmcet.edu.in'
  );

  const handleRetake = async () => {
    if (!window.confirm('Start a fresh AI Interview session (Unlimited Free Trial)?')) return;
    setIsResetting(true);
    try {
      if (interviewToken) {
        await interviewApi.resetTrial(interviewToken);
      }
      toast.success('Interview session reset! Launching fresh interview.');
      if (onRetake) {
        onRetake();
      } else {
        navigate('/interview/start?force_restart=true', { replace: true });
        window.location.reload();
      }
    } catch (err) {
      toast.error(err.response?.data?.detail || err.message || 'Failed to reset interview');
      setIsResetting(false);
    }
  };

  return (
    <div className="interview-report-s1" >
      <Card elevated className="interview-report-s2" >
        <div
          className="interview-report-s3" style={{ background: isHire
              ? 'linear-gradient(90deg, #10b981, #059669)'
              : 'linear-gradient(90deg, #f59e0b, #d97706)' }}
        />

        {/* Hero Score & Verdict */}
        <div className="interview-report-s4" >
          <div
            className="interview-report-s5" style={{ border: `3px solid ${isHire ? '#10b981' : '#f59e0b'}`, boxShadow: isHire ? '0 0 35px rgba(16, 185, 129, 0.35)' : 'none' }}
          >
            <span className="interview-report-s6" >
              {overallScore}%
            </span>
            <span className="interview-report-s7" style={{ color: isHire ? '#6ee7b7' : '#fcd34d' }}>
              Final Score
            </span>
          </div>

          <Badge
            variant={isHire ? 'success' : 'warning'}
            className="interview-report-s8" 
          >
            ★ VERDICT: {verdict.toUpperCase()}
          </Badge>

          <h1 className="interview-report-s9" >
            AI Technical Interview Complete
          </h1>
          <p className="interview-report-s10" >
            Candidate: <strong className="interview-report-s11" >{report.candidate_name}</strong> • Course Track: <strong className="interview-report-s11" >{report.course_title}</strong>
          </p>
        </div>

        {/* Subscore Competencies */}
        <div
          className="interview-report-s12" 
        >
          <div className="interview-report-s13" >
            <div className="interview-report-s14" >
              {Math.round(report.technical_score || overallScore)}%
            </div>
            <div className="interview-report-s15" >
              Technical Depth & Architecture
            </div>
          </div>

          <div className="interview-report-s13" >
            <div className="interview-report-s16" >
              {Math.round(report.communication_score || overallScore)}%
            </div>
            <div className="interview-report-s15" >
              Communication & Reasoning
            </div>
          </div>

          <div className="interview-report-s13" >
            <div className="interview-report-s17" >
              {Math.round(report.problem_solving_score || overallScore)}%
            </div>
            <div className="interview-report-s15" >
              Problem Solving & Scaling
            </div>
          </div>
        </div>

        {/* Executive Summary Box */}
        {report.executive_summary && (
          <div
            className="interview-report-s18" 
          >
            <div className="interview-report-s19" >
              <BrainCircuit size={18} />
              <span>Gemini AI Executive Evaluation</span>
            </div>
            <p className="interview-report-s20" >
              {report.executive_summary}
            </p>
          </div>
        )}

        {/* AI Proctoring & Integrity Audit Card */}
        {(() => {
          const proctor = report.proctor_summary || {};
          const mobileCount = proctor.mobile_phone || 0;
          const multiFacesCount = proctor.multifaces || 0;
          const soundCount = proctor.second_person_sound || 0;
          const totalViolations = (proctor.total_violations || 0) + (report.proctor_violations_count || 0);
          const isClean = totalViolations === 0;

          return (
            <div
              className="interview-report-s21" style={{ background: isClean ? 'rgba(16, 185, 129, 0.06)' : 'rgba(239, 68, 68, 0.06)', border: `1px solid ${isClean ? 'rgba(16, 185, 129, 0.25)' : 'rgba(239, 68, 68, 0.3)'}` }}
            >
              <div className="interview-report-s22" >
                <div className="interview-report-s23" style={{ color: isClean ? '#6ee7b7' : '#fca5a5' }}>
                  {isClean ? <ShieldCheck size={18} /> : <ShieldAlert size={18} />}
                  <span>AI Proctoring Integrity Audit</span>
                </div>
                <Badge variant={isClean ? 'success' : 'danger'}>
                  {isClean ? '100% Verified Authentic' : `${totalViolations} Infractions Flagged`}
                </Badge>
              </div>

              <div className="interview-report-s24" >
                <div className="interview-report-s25" >
                  <div className="interview-report-s26" >
                    <Smartphone size={13} />
                    <span>Mobile Phone</span>
                  </div>
                  <div className="interview-report-s27" style={{ color: mobileCount === 0 ? '#6ee7b7' : '#f87171' }}>
                    {mobileCount === 0 ? 'Clean (0 Flagged)' : `${mobileCount} Detected`}
                  </div>
                </div>

                <div className="interview-report-s25" >
                  <div className="interview-report-s26" >
                    <Users size={13} />
                    <span>Multi-Faces Presence</span>
                  </div>
                  <div className="interview-report-s27" style={{ color: multiFacesCount === 0 ? '#6ee7b7' : '#f87171' }}>
                    {multiFacesCount === 0 ? 'Single Candidate' : `${multiFacesCount} Flagged`}
                  </div>
                </div>

                <div className="interview-report-s25" >
                  <div className="interview-report-s26" >
                    <Volume2 size={13} />
                    <span>Second Person Sound</span>
                  </div>
                  <div className="interview-report-s27" style={{ color: soundCount === 0 ? '#6ee7b7' : '#fbbf24' }}>
                    {soundCount === 0 ? 'Clean Audio Feed' : `${soundCount} Flagged`}
                  </div>
                </div>
              </div>
            </div>
          );
        })()}

        {/* Strengths & Growth Areas Grid */}
        <div className="interview-report-s28" >
          {report.key_strengths && report.key_strengths.length > 0 && (
            <div className="interview-report-s29" >
              <div className="interview-report-s30" >
                <CheckCircle size={16} />
                <span>Demonstrated Strengths:</span>
              </div>
              <ul className="interview-report-s31" >
                {report.key_strengths.map((str, idx) => (
                  <li key={idx} className="interview-report-s32" >{str}</li>
                ))}
              </ul>
            </div>
          )}

          {report.growth_recommendations && report.growth_recommendations.length > 0 && (
            <div className="interview-report-s29" >
              <div className="interview-report-s33" >
                <TrendingUp size={16} />
                <span>Recommended Growth Areas:</span>
              </div>
              <ul className="interview-report-s31" >
                {report.growth_recommendations.map((rec, idx) => (
                  <li key={idx} className="interview-report-s32" >{rec}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Question-by-Question Breakdown */}
        {report.detailed_question_reviews && report.detailed_question_reviews.length > 0 && (
          <div className="interview-report-s34" >
            <h3 className="interview-report-s35" >
              Interview Question Reviews ({report.detailed_question_reviews.length})
            </h3>
            <div className="interview-report-s36" >
              {report.detailed_question_reviews.map((q, idx) => (
                <div
                  key={idx}
                  className="interview-report-s37" 
                >
                  <div className="interview-report-s38" >
                    <span className="interview-report-s39" >
                      Question {idx + 1}: {q.topic}
                    </span>
                    <Badge variant={q.score >= 70 ? 'success' : 'warning'}>
                      Score: {q.score}%
                    </Badge>
                  </div>
                  <p className="interview-report-s40" >
                    {q.question_text}
                  </p>
                  {q.candidate_answer && (
                    <div className="interview-report-s41" >
                      "{q.candidate_answer}"
                    </div>
                  )}
                  {q.feedback && (
                    <p className="interview-report-s42" >
                      AI Feedback: {q.feedback}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="interview-report-s43" >
          {isUnlimitedTrial && (
            <button
              type="button"
              onClick={handleRetake}
              disabled={isResetting}
              className="btn btn-warning interview-report-s44"
             
            >
              <RotateCcw size={16} />
              <span>{isResetting ? 'Resetting...' : 'Retake Interview (Unlimited Free Trial)'}</span>
            </button>
          )}
          <Link to="/courses" className="btn btn-secondary">
            Back to Course Catalog
          </Link>
          <Link to="/my-enrollments" className="btn btn-primary">
            View My Applications Portal
          </Link>
        </div>

        <div className="interview-report-s45" style={{ color: isUnlimitedTrial ? '#a5b4fc' : '#94a3b8' }}>
          {isUnlimitedTrial ? (
            <span>★ Unlimited Free Trial Active for <strong>23091a32j4@rgmcet.edu.in</strong> (Unlimited Retries)</span>
          ) : (
            <span>Candidate Examination Policy: <strong>Single Attempt Limit (1/1 Interview Completed)</strong></span>
          )}
        </div>
      </Card>
    </div>
  );
};

export default InterviewReport;

