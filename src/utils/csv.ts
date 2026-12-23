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

export function triggerFileDownload(content: string, mimeType: string, filename: string): boolean {
  try {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.rel = 'noopener';
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    // Keep object URL alive longer so mobile browsers & WebViews finish reading the blob
    window.setTimeout(() => {
      if (link.parentNode) {
        link.parentNode.removeChild(link);
      }
      URL.revokeObjectURL(url);
    }, 10_000);
    return true;
  } catch {
    return false;
  }
}

export function downloadActivitiesCsv(activities: ActivityEntry[], filename?: string): boolean {
  // Include UTF-8 BOM so Excel and spreadsheet apps preserve characters accurately
  const csv = `\uFEFF${buildActivitiesCsv(activities)}`;
  const stamp = new Date().toISOString().slice(0, 10);
  return triggerFileDownload(
    csv,
    'text/csv;charset=utf-8;',
    filename ?? `fitstreak-pulse-activities-${stamp}.csv`
  );
}
