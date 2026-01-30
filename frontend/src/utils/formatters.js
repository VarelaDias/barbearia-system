/**
 * Formatting utilities for the application.
 * Centralized formatters ensure consistent display across all components.
 */

/**
 * Formats a numeric value as Brazilian Real (BRL) currency.
 * @param {number|string} value - The value to format
 * @returns {string} Formatted currency string (e.g., "R$ 50,00")
 */
export const formatCurrency = (value) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value || 0);
};

/**
 * Formats a date string to Brazilian date and time format.
 * @param {string} dateString - ISO date string
 * @returns {string} Formatted date/time (e.g., "14/01/2026, 15:30")
 */
export const formatDateTime = (dateString) => {
  if (!dateString) return '-';
  return new Date(dateString).toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

/**
 * Formats a date string to Brazilian date format (without time).
 * @param {string} dateString - ISO date string
 * @returns {string} Formatted date (e.g., "14/01/2026")
 */
export const formatDate = (dateString) => {
  if (!dateString) return '-';
  return new Date(dateString).toLocaleDateString('pt-BR');
};

/**
 * Formats a time string to Brazilian time format.
 * @param {string} dateString - ISO date string
 * @returns {string} Formatted time (e.g., "15:30")
 */
export const formatTime = (dateString) => {
  if (!dateString) return '-';
  return new Date(dateString).toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  });
};

/**
 * Formats a phone number to Brazilian format.
 * Handles both 10-digit (landline) and 11-digit (mobile) numbers.
 * @param {string} phone - Raw phone number
 * @returns {string} Formatted phone (e.g., "(11) 99999-9999")
 */
export const formatPhone = (phone) => {
  if (!phone) return '-';
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length === 11) {
    return cleaned.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
  } else if (cleaned.length === 10) {
    return cleaned.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
  }
  return phone;
};

/**
 * Status configuration for appointments.
 * Provides consistent labels, icons, and colors for each status.
 */
const STATUS_CONFIGS = {
  pendente: { label: 'Pendente', icon: '○', color: 'warning' },
  confirmado: { label: 'Confirmado', icon: '✓', color: 'info' },
  concluido: { label: 'Concluido', icon: '✓✓', color: 'success' },
  cancelado: { label: 'Cancelado', icon: '✕', color: 'danger' },
};

/**
 * Gets the configuration for an appointment status.
 * @param {string} status - The status key
 * @returns {Object} Status configuration with label, icon, and color
 */
export const getStatusConfig = (status) => {
  return STATUS_CONFIGS[status] || { label: status, icon: '?', color: 'secondary' };
};

/**
 * Generates initials from a full name.
 * @param {string} name - Full name
 * @param {number} maxLength - Maximum number of initials (default: 2)
 * @returns {string} Initials (e.g., "JD" for "John Doe")
 */
export const getInitials = (name, maxLength = 2) => {
  if (!name) return '';
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .substring(0, maxLength)
    .toUpperCase();
};

/**
 * Truncates text to a maximum length with ellipsis.
 * @param {string} text - Text to truncate
 * @param {number} maxLength - Maximum length before truncation
 * @returns {string} Truncated text with ellipsis if needed
 */
export const truncate = (text, maxLength = 50) => {
  if (!text || text.length <= maxLength) return text || '';
  return `${text.substring(0, maxLength)}...`;
};

/**
 * Formats a relative date (e.g., "2 dias atras", "em 3 horas").
 * @param {string} dateString - ISO date string
 * @returns {string} Relative date string
 */
export const formatRelativeDate = (dateString) => {
  if (!dateString) return '-';

  const date = new Date(dateString);
  const now = new Date();
  const diffMs = date - now;
  const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));
  const diffHours = Math.round(diffMs / (1000 * 60 * 60));
  const diffMinutes = Math.round(diffMs / (1000 * 60));

  if (Math.abs(diffMinutes) < 60) {
    if (diffMinutes === 0) return 'agora';
    return diffMinutes > 0 ? `em ${diffMinutes} min` : `${Math.abs(diffMinutes)} min atras`;
  }

  if (Math.abs(diffHours) < 24) {
    return diffHours > 0 ? `em ${diffHours}h` : `${Math.abs(diffHours)}h atras`;
  }

  if (Math.abs(diffDays) < 7) {
    return diffDays > 0 ? `em ${diffDays} dias` : `${Math.abs(diffDays)} dias atras`;
  }

  return formatDate(dateString);
};
