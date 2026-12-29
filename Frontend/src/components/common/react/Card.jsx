import React from 'react';
import "../css/Card.css";

const Card = ({
  children,
  elevated = false,
  className = '',
  style = {},
  onClick,
}) => {
  const baseClass = elevated ? 'glass-panel-elevated' : 'glass-panel';

  return (
    <div
      className={`${(`${baseClass} ${className}`) || ''} card-s1`}
      style={{ cursor: onClick ? 'pointer' : 'default', ...style }}
      onClick={onClick}
    >
      {children}
    </div>
  );
};

export default Card;
