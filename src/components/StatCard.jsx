import React from 'react';

export default function StatCard({
  label,
  value,
  icon: Icon,
  variant = 'violet',
  accent = 'accent-violet',
  footerHighlight,
  footerText,
}) {
  return (
    <article className={`stat-card ${accent}`}>
      <div className="stat-top">
        <div>
          <p className="stat-label">{label}</p>
          <p className="stat-value">{value}</p>
        </div>
        <div className={`stat-icon ${variant}`} aria-hidden="true">
          <Icon size={22} />
        </div>
      </div>

      {(footerHighlight || footerText) && (
        <div className="stat-footer">
          {footerHighlight && (
            <span
              className={
                variant === 'success' ? 'stat-highlight' : 'stat-highlight-violet'
              }
            >
              {footerHighlight}
            </span>
          )}
          {footerText && <span>{footerText}</span>}
        </div>
      )}
    </article>
  );
}
