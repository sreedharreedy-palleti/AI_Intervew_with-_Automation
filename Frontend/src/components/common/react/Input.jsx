import React from 'react';
import "../css/Input.css";

const Input = ({
  label,
  id,
  type = 'text',
  placeholder,
  value,
  onChange,
  error,
  icon = null,
  required = false,
  helperText,
  disabled = false,
  className = '',
  ...props
}) => {
  return (
    <div className={`form-group ${className}`}>
      {label && (
        <label htmlFor={id} className="form-label">
          <span>
            {label} {required && <span className="input-s1" >*</span>}
          </span>
        </label>
      )}

      <div className="input-s2" >
        {icon && (
          <div
            className="input-s3" 
          >
            {icon}
          </div>
        )}

        <input
          id={id}
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          disabled={disabled}
          required={required}
          className="form-control"
          style={{
            paddingLeft: icon ? '2.5rem' : '1rem',
            borderColor: error ? 'var(--accent-rose)' : undefined,
          }}
          {...props}
        />
      </div>

      {error && <div className="form-error">{error}</div>}
      {helperText && !error && (
        <div className="input-s4" >
          {helperText}
        </div>
      )}
    </div>
  );
};

export default Input;
