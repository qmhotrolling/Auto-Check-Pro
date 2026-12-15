/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface AuthEvaluationInput {
  authEnabled: boolean;
  hasStoredAuth: boolean;
  lastActivityMs: number | null;
  nowMs: number;
  inactivityTimeoutMs: number;
  manualLock: boolean;
}

export interface AuthEvaluationResult {
  locked: boolean;
  reason: string | null;
}

export function evaluateAuthState(input: AuthEvaluationInput): AuthEvaluationResult {
  if (input.manualLock) {
    return { locked: true, reason: null };
  }

  if (!input.authEnabled) {
    return { locked: false, reason: null };
  }

  if (!input.hasStoredAuth) {
    return { locked: true, reason: null };
  }

  if (
    input.lastActivityMs !== null &&
    Number.isFinite(input.lastActivityMs) &&
    input.nowMs - input.lastActivityMs > input.inactivityTimeoutMs
  ) {
    return {
      locked: true,
      reason: 'Aplikasi telah terkunci otomatis karena tidak digunakan selama 5 menit.',
    };
  }

  return { locked: false, reason: null };
}
