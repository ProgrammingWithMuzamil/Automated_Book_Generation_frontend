const utcDateFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});

export function formatUtcDate(value: string) {
  return utcDateFormatter.format(new Date(value));
}
