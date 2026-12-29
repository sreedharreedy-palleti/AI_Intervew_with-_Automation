import React from 'react';
import Modal from "@/components/common/react/Modal";
import Badge from "@/components/common/react/Badge";
import Button from "@/components/common/react/Button";
import "../css/SubmitConfirmModal.css";

const SubmitConfirmModal = ({
  isOpen,
  onClose,
  assignment,
  testResults,
  isSubmitting,
  handleFinalSubmit,
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Confirm Assessment Submission"
    >
      <div className="submit-confirm-modal-s1" >
        <p className="submit-confirm-modal-s2" >
          You are about to submit your solutions for both coding problems. Our evaluation engine and
          Gemini AI will test all public and hidden test cases, compile code metrics, and finalize your score.
        </p>

        <div
          className="submit-confirm-modal-s3" 
        >
          {assignment?.questions?.map((q, idx) => {
            const res = testResults[q.id];
            return (
              <div
                key={q.id}
                className="submit-confirm-modal-s4" style={{ marginBottom: idx === 0 ? '0.75rem' : 0 }}
              >
                <span className="submit-confirm-modal-s5" >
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

        <div className="submit-confirm-modal-s6" >
          <Button variant="secondary" onClick={onClose}>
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
  );
};

export default SubmitConfirmModal;
