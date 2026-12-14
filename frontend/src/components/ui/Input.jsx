import React from 'react';

const Input = ({ label, ...props }) => (
  <div className="mb-4">
    {label && <label className="block text-sm font-medium text-zinc-700 mb-1">{label}</label>}
    <input 
      className="w-full px-4 py-3 border border-zinc-300 focus:outline-none focus:ring-1 focus:ring-zinc-900 focus:border-zinc-900 transition-colors bg-white/50"
      {...props}
    />
  </div>
);

export default Input;
