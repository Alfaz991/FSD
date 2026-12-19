export function formatReportDate(isoDate) {
  if (!isoDate) return 'Unknown date';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return 'Unknown date';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

export function formatCaseCode(id = '') {
  const suffix = String(id).slice(-4).toUpperCase() || '0000';
  return `QF-${suffix}`;
}

export function getTodayInputValue() {
  const now = new Date();
  const offsetMs = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offsetMs).toISOString().split('T')[0];
}
