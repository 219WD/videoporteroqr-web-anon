export function requireStagingUrl(name: string, value: string): void {
  let parsed: URL;
  try {
    parsed = new URL(value);
  } catch {
    throw new Error(`${name} must be a valid staging URL`);
  }
  const hasStagingLabel = parsed.hostname.toLowerCase().split('.').some((label) => label.includes('staging'));
  if (parsed.protocol !== 'https:' || !hasStagingLabel) {
    throw new Error(`${name} must use HTTPS and a staging hostname`);
  }
}
