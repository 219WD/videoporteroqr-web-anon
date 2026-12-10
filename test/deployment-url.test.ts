import test from 'node:test';
import assert from 'node:assert/strict';
import { PRODUCTION_BACKEND_ORIGIN, resolveDeploymentUrl } from '../src/lib/deploymentUrl.ts';

test('production visitor web only resolves the authorized API and Socket.IO origin', () => {
  const options = { mode: 'production', isDev: false };
  assert.equal(resolveDeploymentUrl('API', PRODUCTION_BACKEND_ORIGIN, options), PRODUCTION_BACKEND_ORIGIN);
  assert.equal(resolveDeploymentUrl('Socket', `${PRODUCTION_BACKEND_ORIGIN}/`, options), PRODUCTION_BACKEND_ORIGIN);
});

test('production visitor web rejects staging, localhost, HTTP and unapproved HTTPS origins', () => {
  const options = { mode: 'production', isDev: false };
  for (const value of [
    'https://videoporteroqr-back-staging.onrender.com',
    'http://videoporteroqr-back-3vhk.onrender.com',
    'https://localhost:3000',
    'https://unapproved.example.com',
    'https://videoporteroqr-back-3vhk.onrender.com/api',
  ]) {
    assert.throws(() => resolveDeploymentUrl('API', value, options), /authorized production backend/);
  }
  assert.throws(() => resolveDeploymentUrl('API', PRODUCTION_BACKEND_ORIGIN, { ...options, deploymentEnv: 'staging' }), /authorized production backend/);
});

test('visitor staging builds require their marker and an HTTPS staging host', () => {
  const options = { mode: 'staging', isDev: false, deploymentEnv: 'staging' };
  assert.equal(resolveDeploymentUrl('API', 'https://visitor-api-staging.example.test', options), 'https://visitor-api-staging.example.test');
  assert.throws(() => resolveDeploymentUrl('API', 'https://visitor-api-staging.example.test', { ...options, deploymentEnv: '' }), /VITE_DEPLOYMENT_ENV=staging/);
  assert.throws(() => resolveDeploymentUrl('API', PRODUCTION_BACKEND_ORIGIN, options), /HTTPS staging origin/);
});

test('local development may use its local backend', () => {
  assert.equal(resolveDeploymentUrl('API', 'http://localhost:3000', { mode: 'development', isDev: true }), 'http://localhost:3000');
});
