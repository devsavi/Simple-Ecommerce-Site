import React from 'react';

const Badge = ({ children, variant = "neutral", className = "" }) => {
  const colors = {
    neutral: "bg-zinc-100 text-zinc-800",
    success: "bg-green-100 text-green-800",
    warning: "bg-yellow-100 text-yellow-800",
    danger: "bg-red-100 text-red-800",
  };
  return <span className={`px-2 py-1 text-xs font-semibold rounded-full ${colors[variant]} ${className}`}>{children}</span>;
};

export default Badge;
