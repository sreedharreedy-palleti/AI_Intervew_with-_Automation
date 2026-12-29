import React from 'react';
import { Link } from 'react-router-dom';
import { BrainCircuit } from 'lucide-react';
import Badge from "@/components/common/react/Badge";
import "../css/SubmissionReportModal.css";

const SubmissionReportModal = ({
  submissionReport,
  assignment,
}) => {
  const scoreVal = Math.round(submissionReport?.score ?? 0);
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
          <span className="submission-report-modal-s1" >
            {scoreVal}%
          </span>
          <span className="submission-report-modal-s2" style={{ color: isSelectedForInterview ? '#6ee7b7' : '#fcd34d' }}>
            Score
          </span>
        </div>

        <div className="submission-report-modal-s3" >
          <Badge
            variant={isSelectedForInterview ? 'success' : 'warning'}
            className="submission-report-modal-s4" 
          >
            {isSelectedForInterview
              ? '★ SELECTED FOR NEXT AI INTERVIEW PROCESS'
              : 'ASSESSMENT COMPLETED (BELOW 50% THRESHOLD)'}
          </Badge>
          <h1 className="submission-report-modal-s5" >
            {isSelectedForInterview
              ? 'Congratulations! Selected for AI Interview'
              : 'Assessment Evaluation Complete'}
          </h1>
          <p className="submission-report-modal-s6" >
            {isSelectedForInterview
              ? `Your score of ${scoreVal}% passed the 50% cutoff! You have been selected for the next AI Interview round for ${assignment?.course_title || 'the course'}.`
              : `Candidate: ${assignment?.candidate_name || 'Candidate'} • Course: ${assignment?.course_title || 'Technical Track'}`}
          </p>
        </div>

        {/* Test stats */}
        <div
          className="submission-report-modal-s7" 
        >
          <div
            className="submission-report-modal-s8" 
          >
            <div className="submission-report-modal-s9" >
              {submissionReport.passed_questions ?? assignment?.passed_questions ?? '-'} /{' '}
              {submissionReport.total_questions ?? assignment?.total_questions ?? 2}
            </div>
            <div className="submission-report-modal-s10" >
              Problems Solved
            </div>
          </div>

          <div
            className="submission-report-modal-s8" 
          >
            <div className="submission-report-modal-s11" >
              {submissionReport.total_tests_passed ?? '-'} / {submissionReport.total_tests_count ?? '-'}
            </div>
            <div className="submission-report-modal-s10" >
              All Test Cases (Public + Hidden)
            </div>
          </div>
        </div>

        {/* AI Review from Gemini */}
        {submissionReport.ai_review && (
          <div className="ai-review-box">
            <div className="submission-report-modal-s12" >
              <BrainCircuit size={20} color="#a855f7" />
              <h3 className="submission-report-modal-s13" >
                Gemini AI Code Review
              </h3>
              <span
                className="submission-report-modal-s14" 
              >
                {submissionReport.ai_review.verdict || 'Evaluated'}
              </span>
            </div>

            <p className="submission-report-modal-s15" >
              {submissionReport.ai_review.technical_feedback}
            </p>

            {submissionReport.ai_review.strengths && (
              <div className="submission-report-modal-s16" >
                <div className="submission-report-modal-s17" >
                  Key Strengths:
                </div>
                <ul className="submission-report-modal-s18" >
                  {submissionReport.ai_review.strengths.map((str, idx) => (
                    <li key={idx} className="submission-report-modal-s19" >
                      {str}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {submissionReport.ai_review.areas_for_growth && (
              <div>
                <div className="submission-report-modal-s20" >
                  Recommendations:
                </div>
                <ul className="submission-report-modal-s18" >
                  {submissionReport.ai_review.areas_for_growth.map((str, idx) => (
                    <li key={idx} className="submission-report-modal-s19" >
                      {str}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        <div className="submission-report-modal-s21" >
          <Link to="/courses" className="btn btn-secondary">
            Back to Catalog
          </Link>
          <Link to="/my-enrollments" className="btn btn-primary">
            View My Applications
          </Link>
        </div>
      </div>
    </div>
  );
};

export default SubmissionReportModal;
