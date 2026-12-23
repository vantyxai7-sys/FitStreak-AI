import type { ActivityEntry } from '../types';
import { ENERGY_LABELS } from '../types';

function escapeCsvCell(value: string | number | undefined): string {
  if (value === undefined || value === null) return '';
  let str = String(value);
  // Mitigate CSV formula injection for spreadsheet apps
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildActivitiesCsv(activities: ActivityEntry[]): string {
  const header = ['Date', 'Activity Type', 'Duration (min)', 'Energy (1-5)', 'Energy Label', 'Notes'];
  const sorted = [...activities].sort((a, b) => b.date.localeCompare(a.date));
  const rows = sorted.map((entry) => [
    escapeCsvCell(entry.date),
    escapeCsvCell(entry.type),
    escapeCsvCell(entry.duration),
    escapeCsvCell(entry.energy ?? ''),
    escapeCsvCell(entry.energy ? ENERGY_LABELS[entry.energy] : ''),
    escapeCsvCell(entry.notes ?? ''),
  ]);
  return [header.join(','), ...rows.map((r) => r.join(','))].join('\r\n');
}

export function downloadActivitiesCsv(activities: ActivityEntry[], filename?: string): void {
  const csv = buildActivitiesCsv(activities);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const stamp = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = filename ?? `fitstreak-pulse-activities-${stamp}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
