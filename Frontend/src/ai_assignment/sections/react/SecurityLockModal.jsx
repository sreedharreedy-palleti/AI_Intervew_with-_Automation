import React from 'react';
import { Lock, KeyRound } from 'lucide-react';
import Card from "@/components/common/react/Card";
import Badge from "@/components/common/react/Badge";
import Button from "@/components/common/react/Button";
import "../css/SecurityLockModal.css";

const SecurityLockModal = ({
  assignment,
  unlockUsername,
  setUnlockUsername,
  unlockCode,
  setUnlockCode,
  handleUnlock,
  isVerifying,
  verifyError,
}) => {
  return (
    <div className="assignment-container security-lock-modal-s1">
      <Card elevated className="security-lock-modal-s2" >
        <div className="security-lock-modal-s3" >
          <div className="security-lock-modal-s4" >
            <Lock size={32} />
          </div>
          <div className="security-lock-modal-s5" >
            <Badge variant="primary">Candidate Verification</Badge>
            <Badge variant="success">Google Chrome Verified</Badge>
          </div>
          <h1 className="security-lock-modal-s6" >
            Access Your AI Coding Assessment
          </h1>
          <p className="security-lock-modal-s7" >
            Please enter your Username and Unique Exam Code from your invitation email. This assessment runs exclusively inside Google Chrome — no app download required.
          </p>
        </div>

        {/* Verification Form */}
        <div className="security-lock-modal-s8" >
          <div className="security-lock-modal-s9" >
            <KeyRound size={20} color="#38bdf8" />
            <h3 className="security-lock-modal-s10" >
              Unlock Online Assessment with Credentials
            </h3>
          </div>
          <p className="security-lock-modal-s11" >
            Enter the <strong>Username</strong> and <strong>Unique Exam Number</strong> received in your Gmail invitation:
          </p>

          {verifyError && (
            <div className="security-lock-modal-s12" >
              {verifyError}
            </div>
          )}

          <form onSubmit={handleUnlock} className="security-lock-modal-s13" >
            <div>
              <label className="security-lock-modal-s14" >
                Candidate Username / Email:
              </label>
              <input
                type="text"
                placeholder="e.g. candidate@example.com"
                value={unlockUsername}
                onChange={(e) => setUnlockUsername(e.target.value)}
                className="security-lock-modal-s15" 
                required
              />
            </div>

            <div>
              <label className="security-lock-modal-s14" >
                Unique Exam Passcode / Number:
              </label>
              <input
                type="text"
                placeholder="e.g. 849201"
                value={unlockCode}
                onChange={(e) => setUnlockCode(e.target.value)}
                className="security-lock-modal-s16" 
                required
              />
            </div>

            <Button
              type="submit"
              variant="secondary"
              disabled={isVerifying}
              className="security-lock-modal-s17" 
            >
              {isVerifying ? 'Verifying Credentials...' : 'Verify & Unlock Assessment'}
            </Button>
          </form>
        </div>
      </Card>
    </div>
  );
};

export default SecurityLockModal;
