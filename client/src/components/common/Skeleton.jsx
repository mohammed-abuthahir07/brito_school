import React from 'react';
import './Skeleton.css';

export const Skeleton = ({ className = '', style }) => (
  <span className={`skeleton-block ${className}`} style={style} aria-hidden="true" />
);

export const DashboardSkeleton = () => (
  <div className="dashboard-root" aria-busy="true" aria-label="Loading dashboard">
    <div className="dashboard-top-row">
      <div>
        <Skeleton style={{ width: 240, height: 28, marginBottom: 8 }} />
        <Skeleton style={{ width: 180, height: 14 }} />
      </div>
      <Skeleton style={{ width: 150, height: 36, borderRadius: 8 }} />
    </div>
    <div className="stat-cards-grid">
      {Array.from({ length: 4 }).map((_, index) => (
        <div key={index} className="stat-card">
          <Skeleton style={{ width: 42, height: 42, borderRadius: 10, marginBottom: 16 }} />
          <Skeleton style={{ width: 72, height: 32, marginBottom: 8 }} />
          <Skeleton style={{ width: '70%', height: 14 }} />
        </div>
      ))}
    </div>
    <div className="dashboard-panel-card">
      <Skeleton style={{ width: 220, height: 20, marginBottom: 16 }} />
      <Skeleton style={{ width: '100%', height: 180, borderRadius: 12 }} />
    </div>
  </div>
);

export const TableSkeleton = ({ rows = 5 }) => (
  <div className="data-table-card" aria-busy="true" aria-label="Loading records">
    <div className="skeleton-table">
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="skeleton-table-row">
          <Skeleton style={{ width: '18%', height: 14 }} />
          <Skeleton style={{ width: '28%', height: 14 }} />
          <Skeleton style={{ width: '36%', height: 14 }} />
          <Skeleton style={{ width: '10%', height: 14 }} />
        </div>
      ))}
    </div>
  </div>
);

export const CardListSkeleton = ({ cards = 3 }) => (
  <div className="skeleton-card-list" aria-busy="true">
    {Array.from({ length: cards }).map((_, index) => (
      <div key={index} className="skeleton-list-card">
        <Skeleton style={{ width: 48, height: 48, borderRadius: 10 }} />
        <div style={{ flex: 1 }}>
          <Skeleton style={{ width: '55%', height: 16, marginBottom: 8 }} />
          <Skeleton style={{ width: '80%', height: 12 }} />
        </div>
      </div>
    ))}
  </div>
);

export const GalleryGridSkeleton = ({ cards = 6 }) => (
  <div className="skeleton-gallery-grid" aria-busy="true">
    {Array.from({ length: cards }).map((_, index) => (
      <div key={index} className="skeleton-gallery-card">
        <Skeleton style={{ width: '100%', height: 140, borderRadius: 0 }} />
        <div style={{ padding: '0.85rem' }}>
          <Skeleton style={{ width: '70%', height: 14, marginBottom: 8 }} />
          <Skeleton style={{ width: '90%', height: 12 }} />
        </div>
      </div>
    ))}
  </div>
);
