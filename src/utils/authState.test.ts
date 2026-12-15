import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateAuthState } from './authState';

const FIVE_MINUTES_MS = 5 * 60 * 1000;

test('goes directly to main page when auth protection is disabled by default', () => {
  const result = evaluateAuthState({
    authEnabled: false,
    hasStoredAuth: false,
    lastActivityMs: null,
    nowMs: 1_000_000,
    inactivityTimeoutMs: FIVE_MINUTES_MS,
    manualLock: false,
  });

  assert.deepEqual(result, { locked: false, reason: null });
});

test('locks when user explicitly triggers manual lock even if authEnabled is false', () => {
  const result = evaluateAuthState({
    authEnabled: false,
    hasStoredAuth: true,
    lastActivityMs: 999_000,
    nowMs: 1_000_000,
    inactivityTimeoutMs: FIVE_MINUTES_MS,
    manualLock: true,
  });

  assert.deepEqual(result, { locked: true, reason: null });
});

test('locks when auth protection is enabled and no stored auth exists', () => {
  const result = evaluateAuthState({
    authEnabled: true,
    hasStoredAuth: false,
    lastActivityMs: null,
    nowMs: 1_000_000,
    inactivityTimeoutMs: FIVE_MINUTES_MS,
    manualLock: false,
  });

  assert.deepEqual(result, { locked: true, reason: null });
});

test('locks with inactivity notice when idle exceeds 5 minutes', () => {
  const result = evaluateAuthState({
    authEnabled: true,
    hasStoredAuth: true,
    lastActivityMs: 100_000,
    nowMs: 100_000 + FIVE_MINUTES_MS + 1,
    inactivityTimeoutMs: FIVE_MINUTES_MS,
    manualLock: false,
  });

  assert.equal(result.locked, true);
  assert.match(result.reason ?? '', /5 menit/);
});

test('stays unlocked when auth protection is enabled and session is active', () => {
  const result = evaluateAuthState({
    authEnabled: true,
    hasStoredAuth: true,
    lastActivityMs: 900_000,
    nowMs: 1_000_000,
    inactivityTimeoutMs: FIVE_MINUTES_MS,
    manualLock: false,
  });

  assert.deepEqual(result, { locked: false, reason: null });
});
