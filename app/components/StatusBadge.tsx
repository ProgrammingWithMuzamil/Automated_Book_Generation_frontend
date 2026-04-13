'use client';

import type { BookOutputStatus, ChapterStatus, ChapterNotesStatus } from '../types';

type StatusValue = BookOutputStatus | ChapterStatus | ChapterNotesStatus | string;

const STATUS_STYLES: Record<string, string> = {
  // Book output statuses
  pending: 'bg-gray-100 text-gray-700',
  outline_generating: 'bg-blue-100 text-blue-700 animate-pulse',
  outline_ready: 'bg-yellow-100 text-yellow-800',
  outline_approved: 'bg-green-100 text-green-700',
  chapters_in_progress: 'bg-blue-100 text-blue-700 animate-pulse',
  chapters_complete: 'bg-green-100 text-green-700',
  compiling: 'bg-purple-100 text-purple-700 animate-pulse',
  completed: 'bg-green-200 text-green-800 font-semibold',
  paused: 'bg-orange-100 text-orange-700',
  failed: 'bg-red-100 text-red-700',
  // Chapter statuses
  generating: 'bg-blue-100 text-blue-700 animate-pulse',
  ready: 'bg-yellow-100 text-yellow-800',
  approved: 'bg-green-100 text-green-700',
  // Notes statuses
  yes: 'bg-yellow-100 text-yellow-800',
  no: 'bg-gray-100 text-gray-600',
  no_notes_needed: 'bg-green-100 text-green-700',
};

const STATUS_LABELS: Record<string, string> = {
  pending: 'Pending',
  outline_generating: 'Generating Outline…',
  outline_ready: 'Outline Ready',
  outline_approved: 'Outline Approved',
  chapters_in_progress: 'Chapters In Progress',
  chapters_complete: 'Chapters Complete',
  compiling: 'Compiling…',
  completed: 'Completed',
  paused: 'Paused',
  failed: 'Failed',
  generating: 'Generating…',
  ready: 'Ready for Review',
  approved: 'Approved',
  yes: 'Notes Added',
  no: 'No Decision',
  no_notes_needed: 'Approved',
};

interface StatusBadgeProps {
  status: StatusValue;
  className?: string;
}

export default function StatusBadge({ status, className = '' }: StatusBadgeProps) {
  const style = STATUS_STYLES[status] || 'bg-gray-100 text-gray-700';
  const label = STATUS_LABELS[status] || status;

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${style} ${className}`}
    >
      {label}
    </span>
  );
}
