import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { courseApi } from "../../services/courseApi";
import { jobsApi } from "../../../api/jobsApi";
import { useAuth } from "../../../hooks/useAuth";
import { useToast } from "../../../hooks/useToast";
import Modal from "../../../components/common/react/Modal";
import Input from "../../../components/common/react/Input";
import Button from "../../../components/common/react/Button";
import Badge from "../../../components/common/react/Badge";
import {
  UploadCloud,
  FileText,
  Sparkles,
  CheckCircle,
  AlertTriangle,
  ArrowRight,
  User,
  Calendar,
  GraduationCap,
  Award,
  AlertCircle,
  LogIn,
  Clock,
} from 'lucide-react';
import "../css/CourseEnrollModal.css";

const CourseEnrollModal = ({ isOpen, onClose, course, job = null, onEnrollSuccess }) => {
  const isJobMode = Boolean(job);
  const { user, isAuthenticated } = useAuth();
  const [formData, setFormData] = useState({
    fullName: '',
    dob: '',
    college: '',
    year: '',
  });
  const [resumeFile, setResumeFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const toast = useToast();
  const navigate = useNavigate();

  // Prepopulate candidate name if available from active session
  useEffect(() => {
    if (user?.name && !formData.fullName) {
      setFormData((prev) => ({ ...prev, fullName: user.name }));
    }
  }, [user, isOpen]);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
    if (error) setError('');
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const ext = file.name.split('.').pop()?.toLowerCase();
      if (!['pdf', 'docx', 'doc'].includes(ext)) {
        setError('Only PDF or Word (.docx, .doc) files are allowed.');
        return;
      }
      setResumeFile(file);
      setError('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isAuthenticated) {
      setError('Please sign in to your candidate account before submitting an application.');
      return;
    }

    if (!isJobMode && (course?.is_enrolled || isAlreadyEnrolled)) {
      setError('You are already enrolled in this course track. Re-enrollment is not allowed.');
      return;
    }

    if (!resumeFile) {
      setError('Please upload your resume to run the AI ATS screening.');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      const res = isJobMode
        ? await jobsApi.applyWithResume({
            slug: job.slug,
            jobTitle: job.title,
            companyName: job.company_name,
            jobDescription: job.description,
            jobTags: job.tags,
            fullName: formData.fullName,
            dob: formData.dob,
            college: formData.college,
            year: formData.year,
            resumeFile,
          })
        : await courseApi.enrollWithResume(course.id, {
            fullName: formData.fullName,
            dob: formData.dob,
            college: formData.college,
            year: formData.year,
            resumeFile,
          });

      setResult(res);
      if (res.status === 'shortlisted') {
        toast.success(`Your application is completed! Shortlisted with ATS Score: ${res.ats_score}%`);
      } else {
        toast.warning(`Your application is completed! ATS Score: ${res.ats_score}% (Threshold: 70%)`);
      }

      if (onEnrollSuccess) {
        onEnrollSuccess(res);
      }
    } catch (err) {
      const msg = err.message || 'Failed to submit application.';
      setError(msg);
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setFormData({ fullName: user?.name || '', dob: '', college: '', year: '' });
    setResumeFile(null);
    setError('');
    onClose();
  };

  if (!course && !job) return null;

  const isAlreadyEnrolled =
    Boolean(course?.is_enrolled) ||
    error.toLowerCase().includes('already enrolled') ||
    error.toLowerCase().includes('already submitted') ||
    error.toLowerCase().includes('already being processed') ||
    error.toLowerCase().includes('re-enrollment');

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleReset}
      title={result ? 'AI ATS Evaluation Report' : isJobMode ? `Apply for ${job.title}` : `Enroll in ${course.title}`}
      maxWidth={result ? '640px' : '560px'}
    >
      {/* If evaluation result received, display AI ATS Screen */}
      {result ? (
        <div className="animate-fade-in">
          {/* Header Status Card */}
          <div
            className="course-enroll-modal-s1" style={{ background:
                result.status === 'shortlisted'
                  ? 'linear-gradient(135deg, rgba(16, 185, 129, 0.15) 0%, rgba(6, 182, 212, 0.1) 100%)'
                  : 'linear-gradient(135deg, rgba(244, 63, 94, 0.15) 0%, rgba(245, 158, 11, 0.1) 100%)', border:
                result.status === 'shortlisted'
                  ? '1px solid rgba(16, 185, 129, 0.4)'
                  : '1px solid rgba(244, 63, 94, 0.4)' }}
          >
            {/* Radial Score Indicator */}
            <div
              className="course-enroll-modal-s2" style={{ border: `4px solid ${result.status === 'shortlisted' ? '#10b981' : '#f43f5e'}`, boxShadow:
                  result.status === 'shortlisted'
                    ? '0 0 25px rgba(16, 185, 129, 0.35)'
                    : '0 0 20px rgba(244, 63, 94, 0.3)' }}
            >
              <span className="course-enroll-modal-s3" >
                {result.ats_score}%
              </span>
              <span className="course-enroll-modal-s4" >
                ATS Match
              </span>
            </div>

            <h4 className="course-enroll-modal-s5" >
              {result.status === 'shortlisted'
                ? 'Candidate Shortlisted!'
                : 'Application Needs Alignment'}
            </h4>
            <p className="course-enroll-modal-s6" >
              {result.message}
            </p>
          </div>

          {/* AI Strengths */}
          {result.strengths && result.strengths.length > 0 && (
            <div className="course-enroll-modal-s7" >
              <div
                className="course-enroll-modal-s8" 
              >
                <CheckCircle size={16} />
                <span>Identified Strengths & Highlights</span>
              </div>
              <div className="course-enroll-modal-s9" >
                {result.strengths.map((str, idx) => (
                  <Badge key={idx} variant="success">
                    {str}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Missing Skills */}
          {result.missing_skills && result.missing_skills.length > 0 && (
            <div className="course-enroll-modal-s10" >
              <div
                className="course-enroll-modal-s11" 
              >
                <AlertTriangle size={16} />
                <span>Identified Skill Gaps to Focus On</span>
              </div>
              <div className="course-enroll-modal-s9" >
                {result.missing_skills.map((skill, idx) => (
                  <Badge key={idx} variant="warning">
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Resume Explanation, Missing Items List & 100-Point Breakdown */}
          {(result.recommendation || (result.missing_resume_items && result.missing_resume_items.length > 0) || result.score_breakdown) && (
            <div className="ats-explanation-box">
              <div className="ats-explanation-title">
                <FileText size={16} />
                <span>Resume Evaluation Explanation &amp; Missing Checklist</span>
              </div>

              {result.recommendation && (
                <p className="ats-explanation-text">{result.recommendation}</p>
              )}

              {result.missing_resume_items && result.missing_resume_items.length > 0 && (
                <ul className="ats-missing-list">
                  {result.missing_resume_items.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              )}

              {result.score_breakdown && (
                <div className="ats-breakdown-grid">
                  {[
                    { key: 'keywords', label: 'Keywords', val: result.score_breakdown.keyword_matching_25 ?? 0, max: 25, fallback: 'Role/course keywords' },
                    { key: 'skills', label: 'Tech Skills', val: result.score_breakdown.technical_skills_20 ?? 0, max: 20, fallback: 'Required tech stack' },
                    { key: 'experience', label: 'Experience', val: result.score_breakdown.experience_internships_15 ?? 0, max: 15, fallback: 'Work / internship details' },
                    { key: 'projects', label: 'Projects', val: result.score_breakdown.projects_practical_15 ?? 0, max: 15, fallback: 'Project tech & metrics' },
                    { key: 'education', label: 'Education', val: result.score_breakdown.education_qualifications_10 ?? 0, max: 10, fallback: 'Degree / branch / CGPA' },
                    { key: 'formatting', label: 'Formatting', val: result.score_breakdown.resume_formatting_10 ?? 0, max: 10, fallback: 'Margins & bullet layout' },
                    { key: 'structure', label: 'Structure', val: result.score_breakdown.resume_structure_5 ?? 0, max: 5, fallback: 'Core resume sections' },
                  ].map((cat) => {
                    const numVal = Number(cat.val) || 0;
                    const pct = Math.round((numVal / cat.max) * 100);
                    const detailText = result.score_breakdown.category_missing?.[cat.key] || cat.fallback;
                    const isComplete = pct >= 100;
                    return (
                      <div key={cat.label} className="ats-breakdown-card">
                        <div className="ats-breakdown-top">
                          <span>{cat.label}</span>
                          <span className="ats-breakdown-val">{numVal}/{cat.max} ({pct}%)</span>
                        </div>
                        <span className={isComplete ? 'ats-breakdown-ok' : 'ats-breakdown-missing'}>
                          {isComplete ? detailText : `Missing: ${detailText}`}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Interview Scheduling Notice: Only for shortlisted course enrollments */}
          {!isJobMode && result.status === 'shortlisted' && (
          <div
            className="course-enroll-modal-s12" 
          >
            <Clock size={22} color="#38bdf8" className="course-enroll-modal-s13"  />
            <div>
              <div className="course-enroll-modal-s14" >
                Technical Interview Scheduling Pending
              </div>
              <p className="course-enroll-modal-s15" >
                Your resume has been analyzed and shortlisted! The admissions administrator will review your profile and schedule your official interview date, time slot, and duration. You will receive an email routine once your slot is assigned.
              </p>
            </div>
          </div>
          )}

          {/* Action Buttons */}
          <div className="course-enroll-modal-s16" >
            <Button
              variant="primary"
              onClick={() => {
                handleReset();
                onClose();
              }}
              className="course-enroll-modal-s17" 
            >
              Close
            </Button>
          </div>
        </div>
      ) : (
        /* Enrollment & Resume Upload Form */
        <form onSubmit={handleSubmit}>
          {/* Not authenticated banner */}
          {!isAuthenticated && (
            <div
              className="course-enroll-modal-s18" 
            >
              <div className="course-enroll-modal-s19" >
                <LogIn size={16} color="var(--primary)" />
                <span>You need to sign in as a candidate to submit your resume.</span>
              </div>
              <Link to="/login" className="btn btn-primary btn-sm" onClick={onClose}>
                Sign In
              </Link>
            </div>
          )}

          {/* Already Enrolled Banner */}
          {isAlreadyEnrolled && (
            <div
              className="course-enroll-modal-s20" 
            >
              <div className="course-enroll-modal-s21" >
                <CheckCircle size={18} color="#10b981" />
                <span>Application Already Submitted</span>
              </div>
              <p className="course-enroll-modal-s22" >
                You have already submitted an application with your resume for this course. You can view
                your application status and access your tracks from your dashboard.
              </p>
              <Link
                to="/my-enrollments"
                className="btn btn-secondary btn-sm course-enroll-modal-s23"
                onClick={onClose}
               
              >
                <span>Go to My Applications</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          )}

          {/* Error Banner */}
          {error && !isAlreadyEnrolled && (
            <div
              className="course-enroll-modal-s24" 
            >
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          {!isAlreadyEnrolled && !isSubmitting && (
            <div
              className="course-enroll-modal-s25" 
            >
              <Sparkles size={20} color="#818cf8" />
              <div className="course-enroll-modal-s26" >
                Your resume will be parsed and evaluated using Gemini AI against{' '}
                <strong>{isJobMode ? job?.title : course?.title}</strong>{' '}
                {isJobMode ? 'requirements' : 'prerequisites'}.
              </div>
            </div>
          )}

          {isSubmitting && (
            <div
              className="course-enroll-modal-s27" 
            >
              <Sparkles size={20} color="#a5b4fc" className="animate-spin" />
              <div>
                <strong>AI ATS Evaluation in Progress...</strong>
                <p className="course-enroll-modal-s28" >
                  Parsing candidate qualifications against syllabus topics. Please keep this modal open.
                </p>
              </div>
            </div>
          )}

          <div className="course-enroll-modal-s29" >
            <Input
              id="fullName"
              label="Full Name"
              placeholder="Candidate Name"
              value={formData.fullName}
              onChange={handleInputChange}
              required
              disabled={isAlreadyEnrolled || isSubmitting}
              icon={<User size={15} />}
            />

            <Input
              id="dob"
              label="Date of Birth"
              type="date"
              value={formData.dob}
              onChange={handleInputChange}
              required
              disabled={isAlreadyEnrolled || isSubmitting}
              icon={<Calendar size={15} />}
            />
          </div>

          <div className="course-enroll-modal-s29" >
            <Input
              id="college"
              label="College / University"
              placeholder="e.g. Stanford / IIT"
              value={formData.college}
              onChange={handleInputChange}
              required
              disabled={isAlreadyEnrolled || isSubmitting}
              icon={<GraduationCap size={15} />}
            />

            <Input
              id="year"
              label="Graduation Year"
              placeholder="e.g. 2027"
              value={formData.year}
              onChange={handleInputChange}
              required
              disabled={isAlreadyEnrolled || isSubmitting}
              icon={<Award size={15} />}
            />
          </div>

          {/* Resume Upload Dropzone */}
          <div className="form-group">
            <label className="form-label">
              <span>
                Upload Resume (PDF / DOCX) <span className="course-enroll-modal-s30" >*</span>
              </span>
            </label>

            <div
              className={`dropzone ${resumeFile ? 'active' : ''}`}
              onClick={() => {
                if (!isAlreadyEnrolled && !isSubmitting) {
                  document.getElementById('resumeFileInput')?.click();
                }
              }}
              style={{
                cursor: (isAlreadyEnrolled || isSubmitting) ? 'not-allowed' : 'pointer',
                opacity: (isAlreadyEnrolled || isSubmitting) ? 0.7 : 1,
              }}
            >
              <input
                id="resumeFileInput"
                type="file"
                accept=".pdf,.docx,.doc"
                className="course-enroll-modal-s31" 
                onChange={handleFileChange}
                disabled={isAlreadyEnrolled || isSubmitting}
              />

              {resumeFile ? (
                <div className="course-enroll-modal-s32" >
                  <FileText size={28} color="#6366f1" />
                  <div className="course-enroll-modal-s33" >
                    <p className="course-enroll-modal-s34" >
                      {resumeFile.name}
                    </p>
                    <p className="course-enroll-modal-s35" >
                      {(resumeFile.size / (1024 * 1024)).toFixed(2)} MB • Ready for AI Parsing
                    </p>
                  </div>
                </div>
              ) : (
                <div className="course-enroll-modal-s36" >
                  <UploadCloud size={32} color="#818cf8" />
                  <p className="course-enroll-modal-s34" >
                    Click or drag resume here
                  </p>
                  <p className="course-enroll-modal-s35" >
                    Supports PDF, DOCX (Max 10MB)
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="course-enroll-modal-s37" >
            <Button variant="secondary" onClick={handleReset} disabled={isSubmitting}>
              Close
            </Button>
            {!isAlreadyEnrolled && (
              <Button
                type="submit"
                variant="primary"
                isLoading={isSubmitting}
                disabled={!isAuthenticated}
                icon={<Sparkles size={16} />}
              >
                Submit & Run AI ATS
              </Button>
            )}
          </div>
        </form>
      )}
    </Modal>
  );
};

export default CourseEnrollModal;
