import React from 'react';
import { BrainCircuit, Clock, Send } from 'lucide-react';
import Badge from "@/components/common/react/Badge";
import Button from "@/components/common/react/Button";
import "../css/AssignmentHeader.css";

const AssignmentHeader = ({
  courseTitle,
  candidateName,
  timeLeft,
  formatTime,
  onSubmitClick,
}) => {
  return (
    <div className="assignment-header">
      <div className="assignment-meta-left">
        <div className="assignment-icon-badge">
          <BrainCircuit size={24} />
        </div>
        <div>
          <div className="assignment-header-s1" >
            <h2 className="assignment-header-s2" >
              {courseTitle || 'AI Technical Assessment'}
            </h2>
            <Badge variant="success">Shortlisted Candidate</Badge>
          </div>
          <p className="assignment-header-s3" >
            Candidate: <strong className="assignment-header-s4" >{candidateName}</strong> • Powered by Gemini AI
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
          onClick={onSubmitClick}
        >
          Submit Assessment
        </Button>
      </div>
    </div>
  );
};

export default AssignmentHeader;
