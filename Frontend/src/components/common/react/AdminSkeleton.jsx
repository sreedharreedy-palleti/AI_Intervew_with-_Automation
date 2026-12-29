import React from 'react';
import '../css/AdminSkeleton.css';

const AdminSkeleton = ({
  variant = 'table',
  showHeader = true,
  metricsCount = 4,
  showFilterBar = true,
  rows = 6,
}) => {
  const rowItems = Array.from({ length: rows });
  const metricItems = Array.from({ length: metricsCount });

  return (
    <div className="admin-skel-wrapper" aria-busy="true" aria-label="Loading admin content">
      {showHeader && (
        <div className="admin-skel-header">
          <div className="admin-skel-header-left">
            <div className="admin-skel-bone admin-skel-title" />
            <div className="admin-skel-bone admin-skel-subtitle" />
          </div>
          <div className="admin-skel-header-actions">
            <div className="admin-skel-bone admin-skel-btn" />
            <div className="admin-skel-bone admin-skel-btn" />
          </div>
        </div>
      )}

      {variant === 'detail' && (
        <div className="admin-skel-card admin-skel-profile">
          <div className="admin-skel-bone admin-skel-avatar-lg" />
          <div className="admin-skel-row-body">
            <div className="admin-skel-bone admin-skel-line-md" />
            <div className="admin-skel-bone admin-skel-line-lg" />
            <div className="admin-skel-bone admin-skel-line-sm" />
          </div>
        </div>
      )}

      {metricsCount > 0 && (
        <div className="admin-skel-metrics">
          {metricItems.map((_, idx) => (
            <div key={idx} className="admin-skel-card admin-skel-metric-card">
              <div className="admin-skel-bone admin-skel-metric-label" />
              <div className="admin-skel-bone admin-skel-metric-value" />
              <div className="admin-skel-bone admin-skel-metric-sub" />
            </div>
          ))}
        </div>
      )}

      {variant === 'dashboard' && (
        <div className="admin-skel-charts">
          <div className="admin-skel-card admin-skel-bone admin-skel-chart-box" />
          <div className="admin-skel-card admin-skel-bone admin-skel-chart-box" />
        </div>
      )}

      {showFilterBar && variant !== 'detail' && (
        <div className="admin-skel-card admin-skel-filter">
          <div className="admin-skel-bone admin-skel-search" />
          <div className="admin-skel-selects">
            <div className="admin-skel-bone admin-skel-select" />
            <div className="admin-skel-bone admin-skel-select" />
          </div>
        </div>
      )}

      {variant === 'cards' ? (
        <div className="admin-skel-cards-grid">
          {rowItems.map((_, idx) => (
            <div key={idx} className="admin-skel-card admin-skel-course-card">
              <div className="admin-skel-course-top">
                <div className="admin-skel-bone admin-skel-thumb" />
                <div className="admin-skel-row-body">
                  <div className="admin-skel-bone admin-skel-line-lg" />
                  <div className="admin-skel-bone admin-skel-line-md" />
                </div>
              </div>
              <div className="admin-skel-bone admin-skel-line-lg" />
              <div className="admin-skel-row-end">
                <div className="admin-skel-bone admin-skel-pill" />
                <div className="admin-skel-bone admin-skel-action" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="admin-skel-card admin-skel-rows">
          {rowItems.map((_, idx) => (
            <div key={idx} className="admin-skel-row">
              <div className="admin-skel-bone admin-skel-thumb" />
              <div className="admin-skel-row-body">
                <div className="admin-skel-bone admin-skel-line-lg" />
                <div className="admin-skel-bone admin-skel-line-md" />
                <div className="admin-skel-bone admin-skel-line-sm" />
              </div>
              <div className="admin-skel-row-end">
                <div className="admin-skel-bone admin-skel-pill" />
                <div className="admin-skel-bone admin-skel-action" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminSkeleton;
