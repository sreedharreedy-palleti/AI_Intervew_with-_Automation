import React from 'react';
import Modal from "../../../components/common/react/Modal";
import Input from "../../../components/common/react/Input";
import Button from "../../../components/common/react/Button";
import { AlertCircle } from 'lucide-react';
import "../css/CourseFormModal.css";

const CourseFormModal = ({
  isOpen,
  onClose,
  isEdit = false,
  formData,
  handleInputChange,
  formError,
  formLoading,
  handleSubmit,
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? 'Edit Course Track' : 'Create New Course Curriculum'}
    >
      <form onSubmit={handleSubmit}>
        {formError && (
          <div
            className="course-form-modal-s1" 
          >
            <AlertCircle size={16} />
            <span>{formError}</span>
          </div>
        )}

        <Input
          id="title"
          label="Course Title *"
          placeholder="e.g. Advanced Cloud Systems & Python Architecture"
          value={formData.title}
          onChange={handleInputChange}
          required
        />

        <div className="form-group">
          <label className="form-label" htmlFor="description">
            Course Description & Prerequisites *
          </label>
          <textarea
            id="description"
            className="input-field course-form-modal-s2"
            rows={4}
            placeholder="Detailed course description, core skills trained, and target technologies..."
            value={formData.description}
            onChange={handleInputChange}
            required
           
          />
        </div>

        <div className="course-form-modal-s3" >
          <Input
            id="instructor"
            label="Lead Instructor *"
            placeholder="e.g. Dr. Jane Smith"
            value={formData.instructor}
            onChange={handleInputChange}
            required
          />

          <Input
            id="duration_weeks"
            type="number"
            label="Duration (Weeks) *"
            placeholder="8"
            value={formData.duration_weeks}
            onChange={handleInputChange}
            min="1"
            max="52"
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="level">
            Experience / Difficulty Level
          </label>
          <select
            id="level"
            className="input-field"
            value={formData.level}
            onChange={handleInputChange}
          >
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
        </div>

        <div className="course-form-modal-s4" >
          <Button type="button" variant="secondary" onClick={onClose} disabled={formLoading}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" isLoading={formLoading}>
            {isEdit ? 'Save Changes' : 'Create Course'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default CourseFormModal;
