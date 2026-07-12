import React from 'react';

export default function KPICard({ label, value, icon: Icon, color = 'primary', suffix }) {
  const colorClasses = {
    primary: 'text-primary bg-primary/10',
    success: 'text-success bg-success/10',
    warning: 'text-warning bg-warning/10',
    error: 'text-error bg-error/10',
    info: 'text-info bg-info/10',
  };

  return (
    <div className="bg-surface border border-border rounded-xl p-4 hover:border-primary/30 transition-all duration-200 group">
      <div className="flex items-start justify-between mb-3">
        <p className="text-[11px] font-semibold text-text-muted uppercase tracking-wider">{label}</p>
        {Icon && (
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${colorClasses[color] || colorClasses.primary}`}>
            <Icon className="w-4 h-4" />
          </div>
        )}
      </div>
      <div className="flex items-baseline gap-1">
        <span className="text-2xl font-bold text-text-primary">{value}</span>
        {suffix && <span className="text-sm text-text-muted font-medium">{suffix}</span>}
      </div>
    </div>
  );
}
