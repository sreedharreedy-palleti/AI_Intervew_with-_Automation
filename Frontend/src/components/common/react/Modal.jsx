import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import "../css/Modal.css";

const Modal = ({
  isOpen,
  onClose,
  title,
  children,
  maxWidth = '560px',
  showClose = true,
}) => {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return createPortal(
    <div
      className="modal-backdrop animate-fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="modal-content animate-scale-up"
        style={{ maxWidth }}
        role="dialog"
        aria-modal="true"
      >
        <div
          className="modal-s1" 
        >
          <h3 className="modal-s2" >{title}</h3>
          {showClose && (
            <button
              onClick={onClose}
              className="btn-ghost modal-s3"
             
              aria-label="Close dialog"
            >
              <X size={20} />
            </button>
          )}
        </div>

        <div>{children}</div>
      </div>
    </div>,
    document.body
  );
};

export default Modal;
