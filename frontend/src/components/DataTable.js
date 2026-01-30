import React from 'react';
import { EmptyState } from './PageStates';

/**
 * Reusable data table component with empty state support.
 * Provides consistent table rendering across the application.
 */
function DataTable({
  data,
  columns,
  emptyState,
  ariaLabel,
  renderRow,
  keyExtractor = (item) => item.id,
}) {
  if (!data || data.length === 0) {
    return (
      <EmptyState
        icon={emptyState?.icon || '📋'}
        message={emptyState?.message || 'Nenhum item encontrado'}
        hint={emptyState?.hint}
      />
    );
  }

  return (
    <table role="table" aria-label={ariaLabel}>
      <thead>
        <tr>
          {columns.map((col, index) => (
            <th key={col.key || index} scope="col">
              {col.header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {data.map((item) => (
          <tr key={keyExtractor(item)}>
            {renderRow ? (
              renderRow(item)
            ) : (
              columns.map((col, index) => (
                <td key={col.key || index} data-label={col.header}>
                  {col.render ? col.render(item) : item[col.key]}
                </td>
              ))
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/**
 * Action buttons cell component for tables.
 */
export function ActionButtons({ children }) {
  return (
    <td>
      <div className="actions">{children}</div>
    </td>
  );
}

/**
 * Status badge component.
 */
export function StatusBadge({ active, activeLabel = 'Ativo', inactiveLabel = 'Inativo' }) {
  return (
    <span className={`status ${active ? 'status-confirmado' : 'status-cancelado'}`}>
      <span aria-hidden="true">{active ? '✓' : '✕'}</span>
      {' '}{active ? activeLabel : inactiveLabel}
    </span>
  );
}

export default DataTable;
