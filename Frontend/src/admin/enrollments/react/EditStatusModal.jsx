import React from 'react';
import Modal from "../../../components/common/react/Modal";
import Input from "../../../components/common/react/Input";
import Button from "../../../components/common/react/Button";
import "../css/EditStatusModal.css";

const EditStatusModal = ({
  editingStudent,
  onClose,
  editStatus,
  setEditStatus,
  editAtsScore,
  setEditAtsScore,
  editLoading,
  handleEditStatusSubmit,
}) => {
  if (!editingStudent) return null;

  return (
    <Modal
      isOpen={Boolean(editingStudent)}
      onClose={onClose}
      title={`Edit Status: ${editingStudent.name}`}
    >
      <form onSubmit={handleEditStatusSubmit}>
        <p className="edit-status-modal-s1" >
          Course: <strong className="edit-status-modal-s2" >{editingStudent.course_title}</strong> ({editingStudent.email})
        </p>

        <div className="edit-status-modal-s3" >
          <label className="edit-status-modal-s4" >
            Application Shortlist Status *
          </label>
          <select
            value={editStatus}
            onChange={(e) => setEditStatus(e.target.value)}
            className="edit-status-modal-s5" 
          >
            <option value="shortlisted">Shortlisted (Passed threshold)</option>
            <option value="rejected">Not Shortlisted (Rejected)</option>
            <option value="pending">Under Review / Pending</option>
          </select>
        </div>

        <Input
          id="editAtsScore"
          type="number"
          label="ATS Match Score (%)"
          value={editAtsScore}
          onChange={(e) => setEditAtsScore(e.target.value)}
          min="0"
          max="100"
        />

        <div className="edit-status-modal-s6" >
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" isLoading={editLoading}>
            Save Changes
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default EditStatusModal;
