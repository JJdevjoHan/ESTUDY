export const formatScore = (score) => Math.round((Number(score) || 0) * 10) / 10;

export function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(date);
}//ang formatDate function kay mag format sa date value ngadto sa medium date style gamit ang Intl.DateTimeFormat API
