import React from 'react';

const Button = ({ children, variant = "primary", className = "", onClick, type="button", disabled=false }) => {
  const baseStyle = "px-6 py-3 rounded-none font-medium transition-all duration-300 transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2";
  const variants = {
    primary: "bg-zinc-900 text-white hover:bg-zinc-800 hover:shadow-lg",
    secondary: "bg-white text-zinc-900 border border-zinc-200 hover:border-zinc-900",
    outline: "bg-transparent border border-zinc-900 text-zinc-900 hover:bg-zinc-900 hover:text-white",
    whiteOutline: "bg-transparent border border-white text-white hover:bg-white hover:text-black",
    danger: "bg-red-600 text-white hover:bg-red-700",
    ghost: "bg-transparent text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100"
  };

  return (
    <button type={type} onClick={onClick} disabled={disabled} className={`${baseStyle} ${variants[variant]} ${className}`}>
      {children}
    </button>
  );
};

export default Button;
