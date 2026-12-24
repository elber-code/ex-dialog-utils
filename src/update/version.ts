/**
 * Compares dotted versions number by number ('1.10.0' is newer than '1.9.3').
 * A leading `v` and anything after `-` or `+` are ignored.
 */
export function isNewerVersion(latest: string, current: string): boolean {
  const parts = (version: string) =>
    version
      .trim()
      .replace(/^v/i, '')
      .split(/[-+]/)[0]!
      .split('.')
      .map((part) => Number.parseInt(part, 10) || 0);
  const a = parts(latest);
  const b = parts(current);
  for (let i = 0; i < Math.max(a.length, b.length); i += 1) {
    const diff = (a[i] ?? 0) - (b[i] ?? 0);
    if (diff !== 0) return diff > 0;
  }
  return false;
}
