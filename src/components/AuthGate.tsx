/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Lock, 
  Unlock, 
  KeyRound, 
  Eye, 
  EyeOff, 
  ShieldAlert, 
  CheckCircle2, 
  ShieldCheck, 
  ArrowRight,
  RefreshCw,
  Clock,
  HelpCircle,
  X,
  Settings,
  Shield,
  Key
} from 'lucide-react';
import { evaluateAuthState } from '../utils/authState';

const DEFAULT_PASSWORD = 'jagobetul123';
const DEFAULT_PASSWORDS = ['jagobetul123', '0'];
const DEFAULT_HINT = 'Hanya orang jago yang dapat membuka aplikasi jago ini';
export const DEFAULT_SEC_QUESTION = 'visca barca';
export const DEFAULT_SEC_ANSWER = 'visca catalunya';
const AUTH_STORAGE_KEY = 'autocheck_auth_status_v1';
const AUTH_ENABLED_KEY = 'autocheck_auth_enabled_v1';
const CUSTOM_PASSWORD_KEY = 'autocheck_custom_passcode_v1';
const HAS_CUSTOM_PASSWORD_KEY = 'autocheck_has_custom_passcode_flag_v1';
const PASSWORD_HINT_KEY = 'autocheck_passcode_hint_v1';
const SECURITY_QUESTION_KEY = 'autocheck_security_question_v1';
const SECURITY_ANSWER_KEY = 'autocheck_security_answer_v1';
const LAST_ACTIVITY_KEY = 'autocheck_last_activity_time_v1';
const MANUAL_LOCK_KEY = 'autocheck_manual_lock_v1';
const INACTIVITY_TIMEOUT_MS = 5 * 60 * 1000; // 5 menit (300.000 ms)

export function isAuthProtectionEnabled(): boolean {
  if (typeof window === 'undefined') return false;
  const stored = localStorage.getItem(AUTH_ENABLED_KEY);
  return stored === 'true';
}

export function setAuthProtectionEnabled(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(AUTH_ENABLED_KEY, enabled ? 'true' : 'false');
  window.dispatchEvent(new CustomEvent('autocheck-auth-config-changed', { detail: { authEnabled: enabled } }));
}

export function hasCustomPassword(): boolean {
  if (typeof window === 'undefined') return false;
  const flag = localStorage.getItem(HAS_CUSTOM_PASSWORD_KEY);
  const custom = localStorage.getItem(CUSTOM_PASSWORD_KEY);
  if (custom && DEFAULT_PASSWORDS.includes(custom)) return false;
  if (flag === 'true' && custom && !DEFAULT_PASSWORDS.includes(custom)) return true;
  return !!(custom && !DEFAULT_PASSWORDS.includes(custom));
}

export function getAppPassword(): string {
  if (typeof window === 'undefined') return DEFAULT_PASSWORD;
  return localStorage.getItem(CUSTOM_PASSWORD_KEY) || DEFAULT_PASSWORD;
}

export function setAppPassword(newPassword: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(CUSTOM_PASSWORD_KEY, newPassword);
  localStorage.setItem(HAS_CUSTOM_PASSWORD_KEY, !DEFAULT_PASSWORDS.includes(newPassword) ? 'true' : 'false');
}

export function getPasswordHint(): string {
  if (typeof window === 'undefined') return DEFAULT_HINT;
  return localStorage.getItem(PASSWORD_HINT_KEY) || DEFAULT_HINT;
}

export function setPasswordHint(hint: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(PASSWORD_HINT_KEY, hint);
}

export function getSecurityQuestion(): string {
  if (typeof window === 'undefined') return DEFAULT_SEC_QUESTION;
  return localStorage.getItem(SECURITY_QUESTION_KEY) || DEFAULT_SEC_QUESTION;
}

export function setSecurityQuestion(q: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(SECURITY_QUESTION_KEY, q);
}

export function getSecurityAnswer(): string {
  if (typeof window === 'undefined') return DEFAULT_SEC_ANSWER;
  return localStorage.getItem(SECURITY_ANSWER_KEY) || DEFAULT_SEC_ANSWER;
}

export function setSecurityAnswer(a: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(SECURITY_ANSWER_KEY, a);
}

export async function syncAuthConfigFromServer(): Promise<{
  authEnabled: boolean;
  passwordHint: string;
  securityQuestion?: string;
  hasSecurityQuestion?: boolean;
  hasCustomPassword: boolean;
  appPassword?: string;
} | null> {
  try {
    const res = await fetch('/api/auth-config', { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      if (typeof data.authEnabled === 'boolean') {
        localStorage.setItem(AUTH_ENABLED_KEY, data.authEnabled ? 'true' : 'false');
        window.dispatchEvent(
          new CustomEvent('autocheck-auth-config-changed', { detail: { authEnabled: data.authEnabled } })
        );
      }
      if (data.passwordHint) {
        localStorage.setItem(PASSWORD_HINT_KEY, data.passwordHint);
      }
      if (data.securityQuestion) {
        localStorage.setItem(SECURITY_QUESTION_KEY, data.securityQuestion);
      }
      if (data.appPassword) {
        localStorage.setItem(CUSTOM_PASSWORD_KEY, data.appPassword);
      }
      if (data.hasCustomPassword) {
        localStorage.setItem(HAS_CUSTOM_PASSWORD_KEY, 'true');
      }
      return data;
    }
  } catch (err) {
    console.warn('[AuthGate] Failed to sync auth config from server, using local storage cache:', err);
  }
  return null;
}

export async function saveAuthConfigToServer(payload: {
  password?: string;
  passwordHint?: string;
  securityQuestion?: string;
  securityAnswer?: string;
  authEnabled?: boolean;
}): Promise<boolean> {
  try {
    if (typeof payload.authEnabled === 'boolean') {
      setAuthProtectionEnabled(payload.authEnabled);
    }
    if (payload.password) {
      setAppPassword(payload.password);
    }
    if (payload.passwordHint) {
      setPasswordHint(payload.passwordHint);
    }
    if (typeof payload.securityQuestion === 'string') {
      setSecurityQuestion(payload.securityQuestion);
    }
    if (typeof payload.securityAnswer === 'string') {
      setSecurityAnswer(payload.securityAnswer);
    }

    const res = await fetch('/api/auth-config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return res.ok;
  } catch (err) {
    console.error('[AuthGate] Error saving auth config to server:', err);
    return false;
  }
}

export function lockApplication(reason?: string): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(AUTH_STORAGE_KEY);
  sessionStorage.removeItem(AUTH_STORAGE_KEY);
  localStorage.removeItem(LAST_ACTIVITY_KEY);
  sessionStorage.setItem(MANUAL_LOCK_KEY, 'true');
  if (reason) {
    sessionStorage.setItem('autocheck_lock_reason', reason);
  }
  window.dispatchEvent(new CustomEvent('autocheck-lock-requested', { detail: { reason } }));
}

interface AuthGateProps {
  children: React.ReactNode;
}

function getInitialAuthStatus(): boolean {
  if (typeof window === 'undefined') return true;
  const manualLock = sessionStorage.getItem(MANUAL_LOCK_KEY) === 'true';
  const authEnabled = isAuthProtectionEnabled();
  const hasStoredAuth =
    localStorage.getItem(AUTH_STORAGE_KEY) === 'true' ||
    sessionStorage.getItem(AUTH_STORAGE_KEY) === 'true';
  const savedLastActivity = localStorage.getItem(LAST_ACTIVITY_KEY);
  const lastActivityMs = savedLastActivity ? parseInt(savedLastActivity, 10) : null;

  const evalResult = evaluateAuthState({
    authEnabled,
    hasStoredAuth,
    lastActivityMs,
    nowMs: Date.now(),
    inactivityTimeoutMs: INACTIVITY_TIMEOUT_MS,
    manualLock,
  });

  return !evalResult.locked;
}

export default function AuthGate({ children }: AuthGateProps) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(getInitialAuthStatus);
  const [passwordInput, setPasswordInput] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lockNotice, setLockNotice] = useState<string | null>(null);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [isSuccess, setIsSuccess] = useState<boolean>(false);
  const [currentHint, setCurrentHint] = useState<string>(getPasswordHint());
  const [securityQuestion, setSecurityQuestionState] = useState<string>(getSecurityQuestion());

  // Password Recovery state
  const [showRecoveryModal, setShowRecoveryModal] = useState<boolean>(false);
  const [recoveryAnswerInput, setRecoveryAnswerInput] = useState<string>('');
  const [recoveryError, setRecoveryError] = useState<string | null>(null);
  const [recoveredPassword, setRecoveredPassword] = useState<string | null>(null);
  const [isRecovering, setIsRecovering] = useState<boolean>(false);

  const lastActivityRef = useRef<number>(Date.now());
  const timerCheckRef = useRef<any>(null);

  const performLock = useCallback((noticeText: string | null) => {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    sessionStorage.removeItem(AUTH_STORAGE_KEY);
    localStorage.removeItem(LAST_ACTIVITY_KEY);
    setIsAuthenticated(false);
    setLockNotice(noticeText);
    setPasswordInput('');
    setErrorMessage(null);
    setShowPassword(false);
  }, []);

  const recordActivity = useCallback(() => {
    const now = Date.now();
    lastActivityRef.current = now;
    try {
      localStorage.setItem(LAST_ACTIVITY_KEY, String(now));
    } catch {
      // ignore
    }
  }, []);

  // Fetch latest auth config from server on mount & reconcile auth status
  useEffect(() => {
    syncAuthConfigFromServer().then((data) => {
      if (data?.passwordHint) {
        setCurrentHint(data.passwordHint);
      } else {
        setCurrentHint(getPasswordHint());
      }
      if (data?.securityQuestion) {
        setSecurityQuestionState(data.securityQuestion);
      } else {
        setSecurityQuestionState(getSecurityQuestion());
      }

      if (data && typeof data.authEnabled === 'boolean') {
        const manualLock = sessionStorage.getItem(MANUAL_LOCK_KEY) === 'true';
        const hasStoredAuth =
          localStorage.getItem(AUTH_STORAGE_KEY) === 'true' ||
          sessionStorage.getItem(AUTH_STORAGE_KEY) === 'true';
        const savedLastActivity = localStorage.getItem(LAST_ACTIVITY_KEY);
        const lastActivityMs = savedLastActivity ? parseInt(savedLastActivity, 10) : null;

        const evalResult = evaluateAuthState({
          authEnabled: data.authEnabled,
          hasStoredAuth,
          lastActivityMs,
          nowMs: Date.now(),
          inactivityTimeoutMs: INACTIVITY_TIMEOUT_MS,
          manualLock,
        });

        setIsAuthenticated(!evalResult.locked);
        if (evalResult.reason) {
          setLockNotice(evalResult.reason);
        }
      }
    });
  }, []);

  useEffect(() => {
    const savedLockReason = sessionStorage.getItem('autocheck_lock_reason');
    if (savedLockReason) {
      setLockNotice(savedLockReason);
      sessionStorage.removeItem('autocheck_lock_reason');
    }

    const handleManualLock = (evt: Event) => {
      const customEvt = evt as CustomEvent<{ reason?: string }>;
      performLock(customEvt.detail?.reason || null);
    };

    window.addEventListener('autocheck-lock-requested', handleManualLock);
    return () => {
      window.removeEventListener('autocheck-lock-requested', handleManualLock);
    };
  }, [performLock]);

  // Inactivity auto-lock listener (5 Minutes)
  useEffect(() => {
    if (!isAuthenticated || !isAuthProtectionEnabled()) return;

    const activityEvents = ['mousemove', 'mousedown', 'keydown', 'touchstart', 'scroll', 'click', 'wheel'];
    let throttleTimeout: any = null;

    const handleUserActivity = () => {
      if (!throttleTimeout) {
        recordActivity();
        throttleTimeout = setTimeout(() => {
          throttleTimeout = null;
        }, 1000);
      }
    };

    activityEvents.forEach((evt) => {
      window.addEventListener(evt, handleUserActivity, { passive: true });
    });

    timerCheckRef.current = setInterval(() => {
      const now = Date.now();
      const timeSinceLastActivity = now - lastActivityRef.current;
      if (timeSinceLastActivity >= INACTIVITY_TIMEOUT_MS) {
        performLock('Aplikasi telah terkunci otomatis karena tidak digunakan selama 5 menit.');
      }
    }, 5000);

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        // Sync fresh config when window comes to foreground
        syncAuthConfigFromServer().then((data) => {
          if (data?.passwordHint) {
            setCurrentHint(data.passwordHint);
          }
          if (data?.securityQuestion) {
            setSecurityQuestionState(data.securityQuestion);
          }
        });

        const now = Date.now();
        const savedTime = localStorage.getItem(LAST_ACTIVITY_KEY);
        const lastTime = savedTime ? parseInt(savedTime, 10) : lastActivityRef.current;
        if (now - lastTime >= INACTIVITY_TIMEOUT_MS) {
          performLock('Aplikasi telah terkunci otomatis karena tidak digunakan selama 5 menit.');
        } else {
          recordActivity();
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleVisibilityChange);

    return () => {
      activityEvents.forEach((evt) => {
        window.removeEventListener(evt, handleUserActivity);
      });
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleVisibilityChange);
      if (timerCheckRef.current) clearInterval(timerCheckRef.current);
      if (throttleTimeout) clearTimeout(throttleTimeout);
    };
  }, [isAuthenticated, performLock, recordActivity]);

  // Always use the real application title
  useEffect(() => {
    document.title = 'Auto Check Pro - QM-RSS';
  }, []);

  // Keyboard shortcut listener: Escape closes recovery modal when locked
  useEffect(() => {
    if (isAuthenticated) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && showRecoveryModal) {
        setShowRecoveryModal(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isAuthenticated, showRecoveryModal]);

  const handleLogin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMessage(null);
    setLockNotice(null);

    const entered = passwordInput.trim();
    if (!entered) {
      setErrorMessage('Silakan masukkan kata sandi.');
      return;
    }

    try {
      // First try server verification (authoritative)
      const res = await fetch('/api/auth-verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: entered }),
      });

      if (res.ok) {
        const result = await res.json();
        if (result.success) {
          setIsSuccess(true);
          setTimeout(() => {
            recordActivity();
            sessionStorage.removeItem(MANUAL_LOCK_KEY);
            localStorage.setItem(AUTH_STORAGE_KEY, 'true');
            setIsAuthenticated(true);
            setIsSuccess(false);
          }, 350);
          return;
        } else {
          setErrorMessage(result.message || 'Kata sandi salah. Silakan periksa kembali kata sandi Anda.');
          return;
        }
      }
    } catch {
      // Fallback if server route unreachable
    }

    // Offline / Fallback verification:
    const customActive = hasCustomPassword();
    const currentPass = getAppPassword();

    const isMatch = DEFAULT_PASSWORDS.includes(entered) || (currentPass && entered === currentPass);

    if (isMatch) {
      setIsSuccess(true);
      setTimeout(() => {
        recordActivity();
        sessionStorage.removeItem(MANUAL_LOCK_KEY);
        localStorage.setItem(AUTH_STORAGE_KEY, 'true');
        setIsAuthenticated(true);
        setIsSuccess(false);
      }, 350);
    } else {
      setErrorMessage(
        customActive
          ? 'Kata sandi salah. Aplikasi ini menggunakan kata sandi khusus yang telah diatur (atau gunakan "0").'
          : 'Kata sandi salah. Silakan periksa kembali kata sandi Anda (atau gunakan "0").'
      );
    }
  };

  const handleRecoverSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRecoveryError(null);
    setRecoveredPassword(null);

    const answer = recoveryAnswerInput.trim();
    if (!answer) {
      setRecoveryError('Silakan masukkan jawaban pertanyaan pemulihan Anda.');
      return;
    }

    setIsRecovering(true);
    try {
      const res = await fetch('/api/auth-recover', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answer }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.success && data.password) {
          setRecoveredPassword(data.password);
          setPasswordInput(data.password);
          setIsRecovering(false);
          return;
        } else {
          setRecoveryError(data.message || 'Jawaban salah.');
        }
      } else {
        const data = await res.json();
        setRecoveryError(data.message || 'Gagal memproses pemulihan kata sandi.');
      }
    } catch {
      // Fallback local check
      const localAns = (getSecurityAnswer() || DEFAULT_SEC_ANSWER).trim().toLowerCase();
      if (localAns && (answer.toLowerCase() === localAns || answer.toLowerCase() === DEFAULT_SEC_ANSWER.toLowerCase())) {
        const pass = getAppPassword();
        setRecoveredPassword(pass);
        setPasswordInput(pass);
      } else {
        setRecoveryError('Jawaban pertanyaan pemulihan salah. Silakan coba lagi.');
      }
    }
    setIsRecovering(false);
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col justify-between relative selection:bg-indigo-100 font-sans">
        <main className="flex-1 flex items-center justify-center p-4 sm:p-6 my-auto">
          <div className="w-full max-w-md bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-xl relative">
            <div className="flex flex-col items-center text-center mb-5">
              <img
                src="/app_logo.png"
                alt="Auto Check Pro - QM-RSS Logo"
                className="h-14 w-14 rounded-full object-cover border border-slate-200 shadow-sm mb-3"
              />
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                Akses Masuk
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-xs leading-relaxed">
                Masukkan kata sandi untuk membuka akses Auto Check Pro - QM-RSS.
              </p>
            </div>

            {lockNotice && (
              <div className="mb-4 flex items-start gap-2.5 p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs">
                <Clock className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
                <div className="leading-tight">
                  <p className="font-bold text-amber-900">Sesi Terkunci</p>
                  <p className="text-[11px] text-amber-700 mt-0.5">{lockNotice}</p>
                </div>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label
                  htmlFor="app-auth-manual-password-input"
                  className="block text-[11px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider"
                >
                  KATA SANDI
                </label>

                <div className="relative">
                  <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                    <KeyRound className="h-4 w-4" />
                  </div>

                  <input
                    type={showPassword ? 'text' : 'password'}
                    id="app-auth-manual-password-input"
                    name="app_passcode_manual_entry"
                    autoComplete="new-password"
                    data-lpignore="true"
                    value={passwordInput}
                    onChange={(e) => {
                      setPasswordInput(e.target.value);
                      if (errorMessage) setErrorMessage(null);
                    }}
                    placeholder="Masukkan kata sandi..."
                    autoFocus
                    className="w-full bg-slate-50 hover:bg-slate-50/80 border border-slate-300 rounded-xl py-3 pl-10 pr-10 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 focus:bg-white transition-all shadow-2xs"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors p-1 cursor-pointer"
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {errorMessage && (
                <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                  <ShieldAlert className="h-4 w-4 shrink-0 text-rose-500" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={!passwordInput.trim() || isSuccess}
                className={`w-full py-3 px-5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all duration-200 shadow-sm cursor-pointer ${
                  isSuccess
                    ? 'bg-emerald-600 text-white shadow-emerald-600/20'
                    : passwordInput.trim()
                    ? 'bg-indigo-600 hover:bg-indigo-700 active:scale-[0.99] text-white shadow-indigo-600/25'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed border border-slate-200'
                }`}
              >
                {isSuccess ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Kata Sandi Benar! Membuka...</span>
                  </>
                ) : (
                  <>
                    <span>Buka Kunci Akses</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-5 pt-4 border-t border-slate-100 text-center space-y-2.5">
              <div className="flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setShowHint(!showHint)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700 hover:underline cursor-pointer"
                >
                  <HelpCircle className="h-3.5 w-3.5 text-indigo-600" />
                  <span>{showHint ? 'Tutup Petunjuk' : 'Lihat Petunjuk'}</span>
                </button>

                <span className="text-slate-300">•</span>

                <button
                  type="button"
                  onClick={() => {
                    setShowRecoveryModal(true);
                    setRecoveryError(null);
                    setRecoveredPassword(null);
                    setRecoveryAnswerInput('');
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 hover:text-emerald-700 hover:underline cursor-pointer"
                >
                  <Key className="h-3.5 w-3.5 text-emerald-600" />
                  <span>Pemulihan Kata Sandi</span>
                </button>
              </div>

              {showHint && (
                <div className="p-3 bg-indigo-50/70 border border-indigo-200 rounded-xl text-xs text-indigo-900 text-left animate-in fade-in zoom-in-95 duration-150">
                  <p className="font-semibold text-indigo-950 mb-0.5">Petunjuk Kata Sandi:</p>
                  <p className="text-slate-700">{currentHint || getPasswordHint()}</p>
                </div>
              )}
            </div>
          </div>
        </main>

        {/* Modal Pemulihan Kata Sandi (Security Question & Answer) */}
        {showRecoveryModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 md:p-8 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-150">
            <div className="bg-white rounded-2xl sm:rounded-3xl max-w-md sm:max-w-xl md:max-w-2xl w-full p-5 sm:p-8 md:p-9 shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-150">
              <div className="flex items-start justify-between gap-3 pb-3 sm:pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2.5 sm:gap-3.5">
                  <div className="w-8 h-8 sm:w-11 sm:h-11 bg-emerald-100 text-emerald-700 rounded-xl sm:rounded-2xl flex items-center justify-center font-bold">
                    <Key className="h-4 w-4 sm:h-5 sm:w-5" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-sm sm:text-xl md:text-2xl">
                      Pemulihan Kata Sandi
                    </h3>
                    <p className="text-[11px] sm:text-xs md:text-sm text-slate-500 mt-0.5">
                      Jawab pertanyaan pemulihan yang telah dikonfigurasi
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowRecoveryModal(false)}
                  className="p-1 sm:p-2 text-slate-400 hover:text-slate-600 rounded-lg sm:rounded-xl hover:bg-slate-100 cursor-pointer"
                >
                  <X className="h-4 w-4 sm:h-5 sm:w-5" />
                </button>
              </div>

              <div className="mt-4 sm:mt-6 space-y-3.5 sm:space-y-5">
                {/* Pertanyaan Pemulihan */}
                <div className="p-3 sm:p-5 bg-emerald-50/70 border border-emerald-200 rounded-xl sm:rounded-2xl">
                  <span className="text-[10px] sm:text-xs md:text-sm font-bold text-emerald-800 uppercase tracking-wider block mb-1 sm:mb-1.5">
                    Pertanyaan Keamanan Anda:
                  </span>
                  <p className="text-xs sm:text-base md:text-lg font-semibold text-slate-900">
                    {securityQuestion || getSecurityQuestion() || 'visca barca'}
                  </p>
                </div>

                {!securityQuestion && !getSecurityQuestion() ? (
                  <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                    Anda belum menyusun pertanyaan pemulihan di menu Pengaturan. Silakan gunakan petunjuk kata sandi yang tersedia.
                  </p>
                ) : recoveredPassword ? (
                  <div className="p-3.5 sm:p-5 bg-indigo-50 border border-indigo-200 rounded-xl sm:rounded-2xl text-center space-y-2 sm:space-y-3 animate-in fade-in">
                    <p className="text-[11px] sm:text-xs md:text-sm text-indigo-900 font-bold uppercase tracking-wider">
                      Kata Sandi Anda Berhasil Dipulihkan:
                    </p>
                    <div className="py-2 sm:py-3.5 px-3 sm:px-4 bg-white rounded-lg sm:rounded-xl border border-indigo-300 font-mono font-black text-sm sm:text-lg md:text-xl text-indigo-650 tracking-wider">
                      {recoveredPassword}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setShowRecoveryModal(false);
                        handleLogin();
                      }}
                      className="w-full mt-2 sm:mt-3 py-2 sm:py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs sm:text-sm md:text-base rounded-xl sm:rounded-2xl shadow-xs transition-all cursor-pointer"
                    >
                      Buka Aplikasi Langsung
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleRecoverSubmit} className="space-y-3 sm:space-y-4">
                    <div>
                      <label className="block text-[11px] sm:text-xs md:text-sm font-bold text-slate-700 mb-1 sm:mb-2">
                        Jawaban Pemulihan Anda:
                      </label>
                      <input
                        type="text"
                        autoFocus
                        value={recoveryAnswerInput}
                        onChange={(e) => setRecoveryAnswerInput(e.target.value)}
                        placeholder="Ketik jawaban pemulihan..."
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl sm:rounded-2xl py-2 sm:py-3.5 px-3 sm:px-4 text-xs sm:text-base text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:bg-white transition-all"
                      />
                    </div>

                    {recoveryError && (
                      <div className="p-2 sm:p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm rounded-xl sm:rounded-2xl flex items-center gap-1.5 sm:gap-2 font-medium">
                        <ShieldAlert className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-rose-500 shrink-0" />
                        <span>{recoveryError}</span>
                      </div>
                    )}

                    <div className="pt-2 sm:pt-3 flex items-center justify-end gap-2 sm:gap-3">
                      <button
                        type="button"
                        onClick={() => setShowRecoveryModal(false)}
                        className="px-3.5 sm:px-5 py-1.5 sm:py-2.5 text-xs sm:text-sm md:text-base font-bold text-slate-600 hover:bg-slate-100 rounded-xl sm:rounded-2xl cursor-pointer"
                      >
                        Batal
                      </button>
                      <button
                        type="submit"
                        disabled={isRecovering || !recoveryAnswerInput.trim()}
                        className="px-4 sm:px-6 py-1.5 sm:py-2.5 text-xs sm:text-sm md:text-base font-bold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 rounded-xl sm:rounded-2xl shadow-xs transition-all flex items-center gap-1.5 sm:gap-2 cursor-pointer"
                      >
                        {isRecovering && <RefreshCw className="h-3 w-3 sm:h-4 sm:w-4 animate-spin" />}
                        <span>Verifikasi Jawaban</span>
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        )}

      </div>
    );
  }

  return <>{children}</>;
}

/**
 * SECURITY SETTINGS MODAL
 */
interface SecuritySettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccessToast?: (msg: string) => void;
}

export function SecuritySettingsModal({ isOpen, onClose, onSuccessToast }: SecuritySettingsModalProps) {
  const [authEnabled, setAuthEnabledState] = useState<boolean>(isAuthProtectionEnabled);
  const [newPass, setNewPass] = useState<string>('');
  const [confirmPass, setConfirmPass] = useState<string>('');
  const [passHint, setPassHint] = useState<string>('');
  const [secQuestion, setSecQuestion] = useState<string>('');
  const [secAnswer, setSecAnswer] = useState<string>('');
  const [showNewPass, setShowNewPass] = useState<boolean>(false);
  const [showConfirmPass, setShowConfirmPass] = useState<boolean>(false);
  const [showSecAnswer, setShowSecAnswer] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setAuthEnabledState(isAuthProtectionEnabled());
      setPassHint(getPasswordHint());
      setSecQuestion(getSecurityQuestion());
      setSecAnswer(getSecurityAnswer());
      setNewPass('');
      setConfirmPass('');
      setErrorMsg(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleToggleAuth = async (checked: boolean) => {
    setAuthEnabledState(checked);
    setAuthProtectionEnabled(checked);
    await saveAuthConfigToServer({ authEnabled: checked });
    if (onSuccessToast) {
      onSuccessToast(checked ? 'Proteksi kata sandi telah DIAKTIFKAN' : 'Proteksi kata sandi telah DINONAKTIFKAN');
    }
  };

  const handleSaveSecuritySettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const payload: {
      password?: string;
      passwordHint?: string;
      securityQuestion?: string;
      securityAnswer?: string;
      authEnabled?: boolean;
    } = {
      authEnabled,
    };

    if (newPass.trim()) {
      if (newPass.trim().length < 1) {
        setErrorMsg('Kata sandi baru tidak boleh kosong.');
        return;
      }

      if (newPass.trim() !== confirmPass.trim()) {
        setErrorMsg('Konfirmasi kata sandi baru tidak sesuai.');
        return;
      }

      payload.password = newPass.trim();
      setAppPassword(newPass.trim());
    }

    if (passHint.trim()) {
      payload.passwordHint = passHint.trim();
      setPasswordHint(passHint.trim());
    }

    // Security Question & Answer (Pemulihan Kata Sandi)
    if (secQuestion.trim() || secAnswer.trim()) {
      if (!secQuestion.trim() || !secAnswer.trim()) {
        setErrorMsg('Jika ingin mengatur pemulihan kata sandi, mohon isi Pertanyaan dan Jawaban pemulihan secara lengkap.');
        return;
      }
      payload.securityQuestion = secQuestion.trim();
      payload.securityAnswer = secAnswer.trim();
      setSecurityQuestion(secQuestion.trim());
      setSecurityAnswer(secAnswer.trim());
    }

    await saveAuthConfigToServer(payload);

    if (onSuccessToast) {
      onSuccessToast('Pengaturan keamanan dan pemulihan kata sandi berhasil disimpan!');
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3.5 sm:p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-lg w-full p-4 sm:p-5 shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-200 max-h-[92vh] overflow-y-auto">
        
        {/* Header */}
        <div className="flex items-start justify-between gap-3 pb-3.5 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8.5 h-8.5 bg-slate-900 rounded-xl flex items-center justify-center text-amber-400 shadow-sm flex-shrink-0">
              <Lock className="h-4 w-4 text-amber-400" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 text-sm sm:text-[15px] tracking-tight leading-tight">
                Pengaturan Keamanan &amp; Kata Sandi
              </h3>
              <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                Atur proteksi akses, ubah kata sandi, dan susun pertanyaan pemulihan kata sandi
              </p>
            </div>
          </div>

          <div className="flex flex-col items-end gap-1.5 shrink-0">
            <button
              onClick={onClose}
              className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
            <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${
              authEnabled 
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                : 'bg-slate-100 text-slate-500 border-slate-200'
            }`}>
              {authEnabled ? 'PROTEKSI AKTIF' : 'NON-AKTIF'}
            </span>
          </div>
        </div>

        {/* Card 1: Wajibkan Kata Sandi Saat Membuka Aplikasi (Toggle) */}
        <div className="mt-3.5 p-3 sm:p-3.5 bg-slate-50 border border-slate-200/90 rounded-xl flex items-center justify-between gap-3">
          <div>
            <h4 className="font-bold text-slate-900 text-xs leading-tight">
              Wajibkan Kata Sandi Saat Membuka Aplikasi
            </h4>
            <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed max-w-xs">
              Jika diaktifkan, siapapun yang membuka aplikasi wajib memasukkan kata sandi yang telah diatur.
            </p>
          </div>

          {/* iOS-Style Toggle */}
          <label className="relative inline-flex items-center cursor-pointer shrink-0">
            <input
              type="checkbox"
              checked={authEnabled}
              onChange={(e) => handleToggleAuth(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-10 h-5.5 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4.5 after:w-4.5 after:transition-all peer-checked:bg-indigo-600"></div>
          </label>
        </div>

        {/* Form Container */}
        <form onSubmit={handleSaveSecuritySettings} className="mt-4 space-y-4">
          
          {/* Section 2: PEMULIHAN KATA SANDI (SECURITY QUESTION & ANSWER) */}
          <div className="p-3.5 bg-emerald-50/60 border border-emerald-200 rounded-xl space-y-3">
            <div className="flex items-center gap-2">
              <div className="p-1 bg-emerald-600 text-white rounded-md">
                <Key className="h-3.5 w-3.5" />
              </div>
              <div>
                <span className="text-[11px] font-bold text-emerald-950 block">
                  PEMULIHAN KATA SANDI
                </span>
                <span className="text-[10px] text-emerald-700">
                  Susun pertanyaan dan jawaban keamanan jika sewaktu-waktu Anda lupa kata sandi
                </span>
              </div>
            </div>

            <div className="space-y-2.5">
              <div>
                <label className="block text-[11px] font-semibold text-slate-800 mb-1">
                  Kalimat Pertanyaan Pemulihan (Disusun Sendiri):
                </label>
                <input
                  type="text"
                  value={secQuestion}
                  onChange={(e) => setSecQuestion(e.target.value)}
                  placeholder="Contoh: visca barca"
                  className="w-full bg-white border border-slate-200 rounded-xl py-2 px-3 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600 transition-all shadow-2xs"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-800 mb-1">
                  Jawaban Pertanyaan Pemulihan:
                </label>
                <div className="relative">
                  <input
                    type={showSecAnswer ? 'text' : 'password'}
                    value={secAnswer}
                    onChange={(e) => setSecAnswer(e.target.value)}
                    placeholder="Contoh: visca catalunya"
                    className="w-full bg-white border border-slate-200 rounded-xl py-2 pl-3 pr-8 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600 transition-all shadow-2xs"
                  />
                  <button
                    type="button"
                    onClick={() => setShowSecAnswer(!showSecAnswer)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                  >
                    {showSecAnswer ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  </button>
                </div>
                <p className="text-[10px] text-slate-500 mt-1">
                  Jawaban ini akan diverifikasi saat Anda menekan tombol "Pemulihan Kata Sandi" di layar kunci.
                </p>
              </div>
            </div>
          </div>

          {/* Section 3: ATUR / UBAH KATA SANDI AKSES MANUAL */}
          <div className="space-y-3 pt-2 border-t border-slate-100">
            <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
              UBAH KATA SANDI &amp; PETUNJUK
            </div>

            {/* Grid 2 Column on tablet/desktop for compact view */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {/* Kata Sandi Baru */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Kata Sandi Baru (Opsional)
                </label>
                <div className="relative">
                  <div className="absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                    <Key className="h-3.5 w-3.5" />
                  </div>
                  <input
                    type={showNewPass ? 'text' : 'password'}
                    value={newPass}
                    onChange={(e) => setNewPass(e.target.value)}
                    placeholder="Kosongkan jika tidak diubah"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 pl-8 pr-8 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white transition-all font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPass(!showNewPass)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                  >
                    {showNewPass ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                  </button>
                </div>
              </div>

              {/* Konfirmasi Kata Sandi Baru */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Ulangi Kata Sandi Baru
                </label>
                <div className="relative">
                  <div className="absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                    <Key className="h-3.5 w-3.5" />
                  </div>
                  <input
                    type={showConfirmPass ? 'text' : 'password'}
                    value={confirmPass}
                    onChange={(e) => setConfirmPass(e.target.value)}
                    placeholder="Ulangi kata sandi baru"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 pl-8 pr-8 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white transition-all font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPass(!showConfirmPass)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                  >
                    {showConfirmPass ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                  </button>
                </div>
              </div>
            </div>

            {/* Petunjuk Kata Sandi (Opsional) */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Petunjuk Kata Sandi (Hint)
              </label>
              <input
                type="text"
                value={passHint}
                onChange={(e) => setPassHint(e.target.value)}
                placeholder="Contoh: Hanya orang jago yang dapat membuka aplikasi jago ini"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white transition-all"
              />
              <p className="text-[10px] text-slate-400 mt-1">
                Petunjuk ini akan dimunculkan di layar kunci saat orang lain mencoba membuka aplikasi.
              </p>
            </div>
          </div>

          {/* Error Message */}
          {errorMsg && (
            <div className="p-2 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs font-semibold flex items-center gap-1.5">
              <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-rose-500" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Action Buttons */}
          <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
            >
              Tutup
            </button>

            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm transition-all cursor-pointer"
            >
              <Key className="h-3 w-3" />
              <span>Simpan Pengaturan</span>
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
