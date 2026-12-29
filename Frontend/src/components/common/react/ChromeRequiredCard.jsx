import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, Copy, Check, RefreshCw, Compass } from 'lucide-react';
import Card from './Card';
import Badge from './Badge';
import Button from './Button';
import { useToast } from "../../../hooks/useToast";
import "../css/ChromeRequiredCard.css";

const ChromeRequiredCard = ({ currentBrowser = 'Non-Chrome Browser', onRecheck }) => {
  const toast = useToast();
  const [copied, setCopied] = useState(false);

  const currentUrl = typeof window !== 'undefined' ? window.location.href : '';

  const handleCopyLink = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(currentUrl);
      setCopied(true);
      toast.success('Assessment link copied! Please paste and open in Google Chrome.');
      setTimeout(() => setCopied(false), 3000);
    }
  };

  return (
    <div className="assignment-container chrome-required-card-s1">
      <Card
        elevated
        className="chrome-required-card-s2" 
      >
        {/* Warning Icon Badge */}
        <div
          className="chrome-required-card-s3" 
        >
          <ShieldAlert size={40} />
        </div>

        <Badge variant="warning" className="chrome-required-card-s4" >
          Restricted Assessment Environment
        </Badge>

        <h1 className="chrome-required-card-s5" >
          Google Chrome Browser Required
        </h1>

        <p className="chrome-required-card-s6" >
          This AI Technical Coding Assessment is configured to run <strong className="chrome-required-card-s7" >exclusively in Google Chrome</strong>.
          <br />
          We detected that you are currently using <span className="chrome-required-card-s8" >{currentBrowser}</span>.
        </p>

        {/* Steps Box */}
        <div
          className="chrome-required-card-s9" 
        >
          <div
            className="chrome-required-card-s10" 
          >
            <Compass size={16} /> Instructions to Open Exam in Chrome:
          </div>
          <ol className="chrome-required-card-s11" >
            <li>Copy the assessment link below.</li>
            <li>Launch the official <strong>Google Chrome</strong> browser on your device.</li>
            <li>Paste this URL directly into Chrome's address bar and hit Enter.</li>
            <li>No software download is required — the full interactive coding sandbox executes directly inside Chrome.</li>
          </ol>
        </div>

        {/* Direct Link & Copy Row */}
        <div className="chrome-required-card-s12" >
          <input
            type="text"
            readOnly
            value={currentUrl}
            className="chrome-required-card-s13" 
          />
          <Button
            type="button"
            variant="primary"
            onClick={handleCopyLink}
            className="chrome-required-card-s14" 
          >
            {copied ? <Check size={16} /> : <Copy size={16} />}
            {copied ? 'Link Copied!' : 'Copy Exam Link'}
          </Button>
        </div>

        {/* Footer Actions */}
        <div className="chrome-required-card-s15" >
          {onRecheck && (
            <Button
              type="button"
              variant="secondary"
              onClick={onRecheck}
              className="chrome-required-card-s16" 
            >
              <RefreshCw size={15} /> Re-check Browser
            </Button>
          )}
          <Link to="/my-enrollments" className="btn btn-secondary">
            Return to My Enrollments
          </Link>
        </div>
      </Card>
    </div>
  );
};

export default ChromeRequiredCard;
