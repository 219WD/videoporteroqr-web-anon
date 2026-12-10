export const PRODUCTION_BACKEND_ORIGIN = 'https://videoporteroqr-back-3vhk.onrender.com';

function parseUrl(name: string, value: string): URL {
  try {
    return new URL(value);
  } catch {
    throw new Error(`${name} must be a valid deployment URL.`);
  }
}

function hasStagingLabel(hostname: string): boolean {
  return hostname.toLowerCase().split('.').some((label) => label.includes('staging'));
}

export function resolveDeploymentUrl(
  name: string,
  value: string,
  { mode, isDev, deploymentEnv }: { mode?: string; isDev?: boolean; deploymentEnv?: string } = {},
): string {
  if (!value) throw new Error(`${name} is required for this deployment.`);
  if (isDev) return value;

  const parsed = parseUrl(name, value);
  if (mode === 'staging') {
    if (deploymentEnv !== 'staging') throw new Error('Staging build requires VITE_DEPLOYMENT_ENV=staging.');
    if (parsed.protocol !== 'https:' || !hasStagingLabel(parsed.hostname) || parsed.pathname !== '/' || parsed.search || parsed.hash) {
      throw new Error(`${name} must use an HTTPS staging origin.`);
    }
    return parsed.origin;
  }

  if (deploymentEnv === 'staging'
    || parsed.origin !== PRODUCTION_BACKEND_ORIGIN
    || parsed.pathname !== '/'
    || parsed.search
    || parsed.hash
    || parsed.username
    || parsed.password) {
    throw new Error(`${name} must use the authorized production backend.`);
  }
  return PRODUCTION_BACKEND_ORIGIN;
}
