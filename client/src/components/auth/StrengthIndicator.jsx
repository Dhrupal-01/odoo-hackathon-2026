import React from 'react';
import { Sparkles } from 'lucide-react';

export default function StrengthIndicator({ password }) {
  if (!password) return null;

  const checks = [
    { label: '8+ chars', met: password.length >= 8 },
    { label: 'Uppercase', met: /[A-Z]/.test(password) },
    { label: 'Lowercase', met: /[a-z]/.test(password) },
    { label: 'Number', met: /[0-9]/.test(password) },
    { label: 'Special symbol', met: /[^A-Za-z0-9]/.test(password) }
  ];

  const score = checks.filter(c => c.met).length;

  const getColorClass = () => {
    if (score <= 2) return 'bg-red-500';
    if (score <= 4) return 'bg-amber-500';
    return 'bg-emerald-500';
  };

  const getLabel = () => {
    if (score <= 2) return 'Weak';
    if (score <= 4) return 'Medium';
    return 'Strong';
  };

  return (
    <div className="space-y-2 mt-1 animate-in fade-in duration-200">
      <div className="flex items-center justify-between text-xs">
        <span className="text-slate-500 flex items-center gap-1">
          <Sparkles className="h-3 w-3 text-purple-500" /> Password strength:
        </span>
        <span className={`font-semibold ${
          score <= 2 ? 'text-red-600' : score <= 4 ? 'text-amber-600' : 'text-emerald-600'
        }`}>
          {getLabel()}
        </span>
      </div>

      {/* Progress Bars */}
      <div className="grid grid-cols-5 gap-1">
        {[1, 2, 3, 4, 5].map((idx) => (
          <div
            key={idx}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              idx <= score ? getColorClass() : 'bg-slate-100'
            }`}
          />
        ))}
      </div>

      {/* Inline requirement details */}
      <div className="flex flex-wrap gap-x-3 gap-y-1 pt-0.5">
        {checks.map(({ label, met }) => (
          <div key={label} className="flex items-center gap-1 text-[10px]">
            <div className={`w-1.5 h-1.5 rounded-full ${met ? 'bg-emerald-500' : 'bg-slate-300'}`} />
            <span className={met ? 'text-slate-600 font-medium' : 'text-slate-400'}>{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
