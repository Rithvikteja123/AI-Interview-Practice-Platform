import React from 'react';

const Card = ({ children, className = '', style = {}, ...props }) => {
  return (
    <div
      className={`glass ${className}`}
      style={{
        padding: '1.5rem',
        boxShadow: 'var(--shadow-lg)',
        ...style,
      }}
      {...props}
    >
      {children}
    </div>
  );
};

export default Card;
