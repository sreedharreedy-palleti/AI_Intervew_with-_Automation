import React from 'react';
import Modal from "../../../components/common/react/Modal";
import Button from "../../../components/common/react/Button";
import { Send } from 'lucide-react';
import "../css/ScheduleAssignmentModal.css";

const ScheduleAssignmentModal = ({
  isOpen,
  onClose,
  scheduleTarget,
  scheduleTargetCourseId,
  setScheduleTargetCourseId,
  courses = [],
  scheduleFormData,
  setScheduleFormData,
  scheduleLoading,
  handleScheduleSubmit,
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        scheduleTarget
          ? `Step 2 of 2: Schedule Assignment: ${scheduleTarget.name}`
          : 'Step 2: Schedule Assignment for Shortlisted Candidates'
      }
      maxWidth="640px"
    >
      <form onSubmit={handleScheduleSubmit}>
        {/* Step Stepper Header */}
        <div className="schedule-assignment-modal-s1" >
          <div className="schedule-assignment-modal-s2" >
            <span className="schedule-assignment-modal-s3" >2</span>
            <span>Step 2: Assignment Date, Time & Gmail Invitation</span>
          </div>
          <div className="schedule-assignment-modal-s4" >
            ✓ Step 1 Verified
          </div>
        </div>
        {/* Target summary banner */}
        <div
          className="schedule-assignment-modal-s5" 
        >
          {scheduleTarget ? (
            <div>
              <div className="schedule-assignment-modal-s6" >
                Candidate: {scheduleTarget.name} ({scheduleTarget.email})
              </div>
              <div className="schedule-assignment-modal-s7" >
                Course Track: <strong className="schedule-assignment-modal-s8" >{scheduleTarget.course_title}</strong>
              </div>
            </div>
          ) : (
            <div>
              <div className="schedule-assignment-modal-s6" >
                Broadcast to Shortlisted Candidates
              </div>
              <div className="schedule-assignment-modal-s7" >
                The assignment link, scheduled date & time, and policy rules will be emailed via Gmail to all shortlisted candidates.
              </div>
            </div>
          )}
        </div>

        {/* Course select if batch */}
        {!scheduleTarget && (
          <div className="schedule-assignment-modal-s9" >
            <label className="schedule-assignment-modal-s10" >
              Select Course Cohort *
            </label>
            <select
              value={scheduleTargetCourseId}
              onChange={(e) => setScheduleTargetCourseId(e.target.value)}
              required
              className="schedule-assignment-modal-s11" 
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title} ({c.enrolled_count || 0} students)
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Date and Time + Duration */}
        <div className="schedule-assignment-modal-s12" >
          <div>
            <label className="schedule-assignment-modal-s10" >
              Assignment Date & Time *
            </label>
            <input
              type="datetime-local"
              required
              value={scheduleFormData.assignment_datetime}
              onChange={(e) =>
                setScheduleFormData({ ...scheduleFormData, assignment_datetime: e.target.value })
              }
              className="schedule-assignment-modal-s13" 
            />
          </div>

          <div>
            <label className="schedule-assignment-modal-s10" >
              Duration (Minutes)
            </label>
            <input
              type="number"
              min="15"
              max="360"
              required
              placeholder="60"
              value={scheduleFormData.duration_minutes ?? ''}
              onChange={(e) => {
                const val = e.target.value;
                if (val === '') {
                  setScheduleFormData({ ...scheduleFormData, duration_minutes: '' });
                } else {
                  const parsed = parseInt(val, 10);
                  setScheduleFormData({
                    ...scheduleFormData,
                    duration_minutes: isNaN(parsed) ? '' : parsed,
                  });
                }
              }}
              onBlur={(e) => {
                const parsed = parseInt(e.target.value, 10);
                if (isNaN(parsed) || parsed < 1) {
                  setScheduleFormData({ ...scheduleFormData, duration_minutes: 60 });
                }
              }}
              className="schedule-assignment-modal-s11" 
            />
          </div>
        </div>

        {/* Assignment Policy & Guidelines */}
        <div className="schedule-assignment-modal-s9" >
          <label className="schedule-assignment-modal-s10" >
            Assignment Policy & Proctoring Guidelines *
          </label>
          <textarea
            rows={5}
            required
            value={scheduleFormData.assignment_policy}
            onChange={(e) =>
              setScheduleFormData({ ...scheduleFormData, assignment_policy: e.target.value })
            }
            className="schedule-assignment-modal-s14" 
          />
          <p className="schedule-assignment-modal-s15" >
            Included in the email and candidate portal before launching the assessment simulation.
          </p>
        </div>

        {/* Gmail Notification Checkbox */}
        <div
          className="schedule-assignment-modal-s16" 
        >
          <input
            type="checkbox"
            id="sendGmailCheck"
            checked={scheduleFormData.send_email}
            onChange={(e) =>
              setScheduleFormData({ ...scheduleFormData, send_email: e.target.checked })
            }
            className="schedule-assignment-modal-s17" 
          />
          <label htmlFor="sendGmailCheck" className="schedule-assignment-modal-s18" >
            <strong className="schedule-assignment-modal-s19" >Dispatch Gmail Notification Automatically</strong>
            <p className="schedule-assignment-modal-s20" >
              Sends an official email to the candidate(s) with scheduled date & time, policy rules, and test simulation link.
            </p>
          </label>
        </div>

        {/* Actions */}
        <div className="schedule-assignment-modal-s21" >
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            isLoading={scheduleLoading}
            icon={<Send size={15} />}
          >
            {scheduleFormData.send_email ? 'Schedule & Send Gmail' : 'Save Schedule'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default ScheduleAssignmentModal;
