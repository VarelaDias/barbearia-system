import React from 'react';

/**
 * Loading state component for pages.
 * Provides consistent loading UI across the application.
 */
export function LoadingState({ message = 'Carregando...' }) {
  return (
    <div className="main-content loading-page">
      <div className="loading-container" role="status" aria-label="Carregando">
        <div className="loading-spinner"></div>
        <p className="loading-text">{message}</p>
      </div>
    </div>
  );
}

/**
 * Error state component for pages.
 * Displays error message with retry button.
 */
export function ErrorState({ message, onRetry }) {
  return (
    <div className="main-content error-page">
      <div className="error-container">
        <div className="error-icon-small" aria-hidden="true">!</div>
        <p className="error-message">{message}</p>
        {onRetry && (
          <button className="btn btn-primary" onClick={onRetry}>
            Tentar novamente
          </button>
        )}
      </div>
    </div>
  );
}

/**
 * Empty state component for lists/tables.
 * Shows when no data is available.
 */
export function EmptyState({ icon, message, hint }) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon" aria-hidden="true">{icon}</div>
      <p className="empty-state-message">{message}</p>
      {hint && <p className="empty-state-hint">{hint}</p>}
    </div>
  );
}

/**
 * Page header component with title and optional action button.
 */
export function PageHeader({ title, subtitle, actionLabel, onAction, children }) {
  return (
    <div className="page-header">
      <div>
        <h1>{title}</h1>
        {subtitle && (
          <p style={{ color: '#64748b', marginTop: '12px', fontSize: '0.95rem' }}>
            {subtitle}
          </p>
        )}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        {children}
        {actionLabel && onAction && (
          <button className="btn btn-primary" onClick={onAction}>
            {actionLabel}
          </button>
        )}
      </div>
    </div>
  );
}

// Named exports are preferred for better tree-shaking
// Default export provided for backwards compatibility
const PageStates = { LoadingState, ErrorState, EmptyState, PageHeader };
export default PageStates;
