import React from 'react';
import Modal from "../../../components/common/react/Modal";
import Input from "../../../components/common/react/Input";
import Button from "../../../components/common/react/Button";
import "../css/ManualEnrollModal.css";

const ManualEnrollModal = ({
  isOpen,
  onClose,
  enrollFormData,
  setEnrollFormData,
  courses = [],
  enrollLoading,
  handleManualEnrollSubmit,
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Manual Candidate Course Enrollment"
    >
      <form onSubmit={handleManualEnrollSubmit}>
        <div className="manual-enroll-modal-s1" >
          <label className="manual-enroll-modal-s2" >
            Select Course *
          </label>
          <select
            value={enrollFormData.course_id}
            onChange={(e) => setEnrollFormData({ ...enrollFormData, course_id: e.target.value })}
            required
            className="manual-enroll-modal-s3" 
          >
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
        </div>

        <Input
          id="name"
          label="Candidate Full Name *"
          placeholder="e.g. Jane Doe"
          value={enrollFormData.name}
          onChange={(e) => setEnrollFormData({ ...enrollFormData, name: e.target.value })}
          required
        />

        <Input
          id="email"
          type="email"
          label="Candidate Email *"
          placeholder="candidate@example.com"
          value={enrollFormData.email}
          onChange={(e) => setEnrollFormData({ ...enrollFormData, email: e.target.value })}
          required
        />

        <div className="manual-enroll-modal-s4" >
          <Input
            id="college"
            label="College / University"
            placeholder="e.g. Stanford University"
            value={enrollFormData.college}
            onChange={(e) => setEnrollFormData({ ...enrollFormData, college: e.target.value })}
          />

          <Input
            id="year"
            label="Graduation Year"
            placeholder="2025"
            value={enrollFormData.year}
            onChange={(e) => setEnrollFormData({ ...enrollFormData, year: e.target.value })}
          />
        </div>

        <div className="manual-enroll-modal-s4" >
          <Input
            id="ats_score"
            type="number"
            label="ATS Match Score (0 - 100)"
            value={enrollFormData.ats_score}
            onChange={(e) => setEnrollFormData({ ...enrollFormData, ats_score: e.target.value })}
            min="0"
            max="100"
          />

          <div className="manual-enroll-modal-s1" >
            <label className="manual-enroll-modal-s2" >
              Shortlist Status *
            </label>
            <select
              value={enrollFormData.application_status}
              onChange={(e) => setEnrollFormData({ ...enrollFormData, application_status: e.target.value })}
              className="manual-enroll-modal-s3" 
            >
              <option value="shortlisted">Shortlisted (Qualified)</option>
              <option value="rejected">Not Shortlisted (Rejected)</option>
              <option value="pending">Under Review (Pending)</option>
            </select>
          </div>
        </div>

        <div className="manual-enroll-modal-s5" >
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" isLoading={enrollLoading}>
            Enroll Candidate
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default ManualEnrollModal;
