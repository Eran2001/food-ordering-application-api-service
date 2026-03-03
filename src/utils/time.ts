export function isFutureDate(date: Date): boolean {
  return date.getTime() > Date.now();
}

export function parseOptionalDate(value: unknown): Date | undefined {
  if (!value) return undefined;
  const d = new Date(String(value));
  return isNaN(d.getTime()) ? undefined : d;
}
