import React from 'react';

export default function Button({
  children,
  onClick,
  type = 'button',
  variant = 'primary',
  disabled = false,
  className = '',
  ...props
}) {
  const baseStyles = "inline-flex items-center justify-center font-medium border rounded-custom transition-colors focus:outline-hidden focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed select-none min-h-[44px] px-4 py-2 text-sm";
  
  const variants = {
    primary: "bg-primary border-primary text-surface hover:bg-primary-hover hover:border-primary-hover active:bg-primary",
    secondary: "bg-surface border-border text-text-primary hover:bg-bg hover:text-text-primary active:bg-surface",
    danger: "bg-error border-error text-surface hover:bg-red-700 hover:border-red-700 active:bg-error"
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${baseStyles} ${variants[variant] || variants.primary} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
