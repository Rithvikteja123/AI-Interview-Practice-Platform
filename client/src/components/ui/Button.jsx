import React from 'react';

const Button = ({
  children,
  variant = 'primary', // 'primary' | 'secondary' | 'danger' | 'ghost'
  size = 'md', // 'sm' | 'md' | 'lg'
  className = '',
  disabled = false,
  onClick,
  type = 'button',
  ...props
}) => {
  const getVariantClass = () => {
    switch (variant) {
      case 'secondary':
        return 'secondary-btn';
      case 'danger':
        return 'danger-btn'; // We'll add this styling in index.css
      case 'ghost':
        return 'ghost-btn';
      case 'primary':
      default:
        return 'gradient-btn';
    }
  };

  const getSizeStyle = () => {
    switch (size) {
      case 'sm':
        return { padding: '0.375rem 0.75rem', fontSize: '0.8rem', borderRadius: '6px' };
      case 'lg':
        return { padding: '1rem 2rem', fontSize: '1rem', borderRadius: '14px' };
      case 'md':
      default:
        return {};
    }
  };

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`${getVariantClass()} ${className}`}
      style={getSizeStyle()}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;
