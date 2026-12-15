/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect, useRef } from 'react';
import { 
  FileText, 
  Layers, 
  Activity, 
  Bot, 
  Sparkles, 
  Gauge, 
  TrendingUp, 
  ShieldCheck, 
  AlertCircle,
  Copy,
  Trash2,
  Check,
  Info,
  Ruler,
  Lock,
  KeyRound,
  Eye,
  EyeOff,
  X,
  Settings
} from 'lucide-react';
import { parseFullReport, parseTableReport, ParsedTableReport } from './utils/parser';
import ReportEditor, { generateRandomLog } from './components/ReportEditor';
import SpecificationPanel from './components/SpecificationPanel';
import DictionaryPanel from './components/DictionaryPanel';
import AuthGate, { isAuthProtectionEnabled, lockApplication, SecuritySettingsModal } from './components/AuthGate';
import { PWAInstallButton, OfflineIndicator } from './components/PWAInstallButton';
import { copyTextToClipboard } from './utils/clipboard';

export default function App() {
  const [rawText, setRawText] = useState<string>("");
  const [isYwi, setIsYwi] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'editor' | 'spec' | 'dictionary'>('editor');
  
  // Security Settings Modal State
  const [showSettingsModal, setShowSettingsModal] = useState<boolean>(false);
  const [authProtectionOn, setAuthProtectionOn] = useState<boolean>(() => isAuthProtectionEnabled());

  useEffect(() => {
    const handleAuthChanged = (evt: Event) => {
      const customEvt = evt as CustomEvent<{ authEnabled?: boolean }>;
      if (typeof customEvt.detail?.authEnabled === 'boolean') {
        setAuthProtectionOn(customEvt.detail.authEnabled);
      } else {
        setAuthProtectionOn(isAuthProtectionEnabled());
      }
    };
    window.addEventListener('autocheck-auth-config-changed', handleAuthChanged);
    return () => window.removeEventListener('autocheck-auth-config-changed', handleAuthChanged);
  }, []);

  // Toast Feedbacks
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' } | null>(null);
  const toastTimerRef = useRef<any>(null);

  const showToast = (message: string, type: 'success' | 'info' = 'info') => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToast({ message, type });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 2500);
  };

  // Parse entries & table in real-time
  const tableReport = useMemo<ParsedTableReport>(() => {
    return parseTableReport(rawText, isYwi);
  }, [rawText, isYwi]);

  const parsedEntries = useMemo(() => {
    return tableReport.allEntries;
  }, [tableReport]);

  const handleTabChange = (tab: 'editor' | 'spec' | 'dictionary') => {
    setActiveTab(tab);
  };

  const handleSelectExample = (exampleText: string) => {
    if (!rawText.trim()) {
      // If setting an example, format as valid table row: 1 \t [STAND] \t [EXAMPLE]
      const firstWord = exampleText.trim().split(/\s+/)[0] || 'R18';
      setRawText(`TINGKAT\tKODE CACAT\tKETERANGAN\n1\t${firstWord}\t${exampleText}`);
    } else {
      const trimmed = rawText.trim();
      const firstWord = exampleText.trim().split(/\s+/)[0] || 'R18';
      setRawText(`${trimmed}\n1\t${firstWord}\t${exampleText}`);
    }
    setActiveTab('editor');
  };

  return (
    <AuthGate>
      <div className="min-h-screen bg-slate-50/50 font-sans text-slate-900 flex flex-col selection:bg-indigo-100 selection:text-indigo-900" id="app-root">
        
        {/* GLOBAL HEADER: Clean, premium modern dashboard navbar */}
        <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200/80 py-3.5 px-4 md:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="flex-none">
              <img src="/app_logo.png" alt="Auto Check Pro - QM-RSS Logo" className="h-12 w-12 rounded-full object-cover border border-slate-200/60 shadow-sm" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-base font-display font-extrabold text-slate-900 tracking-tight leading-none uppercase">
                  Auto Check Pro - <span className="bg-gradient-to-r from-indigo-600 to-blue-600 bg-clip-text text-transparent">QM-RSS</span>
                </h1>
              </div>
              <p className="text-[11px] text-slate-400 mt-1 leading-none font-medium">
                Pemeriksaan Format dan Ejaan Real-Time untuk Laporan Quality Management - Hot Rolling RSS
              </p>
            </div>
          </div>

          {/* Security & Access Controls */}
          <div className="flex items-center gap-2 self-end sm:self-center">
            {authProtectionOn && (
              <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium text-emerald-700 bg-emerald-50 rounded-xl border border-emerald-200">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>Auto-Lock 5 Menit</span>
              </div>
            )}

            <PWAInstallButton />

            <button
              onClick={() => setShowSettingsModal(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200/80 rounded-xl border border-slate-200 transition-all cursor-pointer shadow-2xs"
              title="Pengaturan Keamanan & Kata Sandi"
            >
              <Settings className="h-3.5 w-3.5 text-indigo-600" />
              <span>Pengaturan</span>
            </button>

            <button
              onClick={() => lockApplication()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-xl border border-rose-200 transition-all cursor-pointer shadow-2xs"
              title="Kunci Aplikasi Sekarang"
            >
              <Lock className="h-3.5 w-3.5 text-rose-600" />
              <span>Kunci</span>
            </button>
          </div>
        </header>

        {/* PRIMARY WORKSPACE */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          <div className="max-w-7xl mx-auto space-y-6">
            
            {/* TABS BAR */}
            <div className="flex flex-col gap-3 bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-xs">
              {/* TOP ROW: CHECKER TABS SIDE-BY-SIDE */}
              <div className="grid grid-cols-3 gap-1.5 bg-slate-100/80 p-1 rounded-xl border border-slate-200/50 w-full">
                <button
                  onClick={() => handleTabChange('editor')}
                  className={`px-1.5 py-2.5 sm:px-3 sm:py-3 text-xs font-bold tracking-wide rounded-lg transition-all duration-200 cursor-pointer flex items-center justify-center gap-1.5 sm:gap-2 group/tab ${
                    activeTab === 'editor'
                      ? 'bg-white text-indigo-600 shadow-xs border border-slate-200/50 font-bold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/50 font-bold'
                  }`}
                >
                  <FileText className="h-4.5 w-4.5 sm:h-5 sm:w-5 shrink-0 text-indigo-500" />
                  <div className="flex flex-col text-left leading-tight">
                    <span className="text-[8px] xs:text-[9px] sm:text-[10px] font-bold opacity-80 uppercase">Pengecekan</span>
                    <span className="text-[10px] xs:text-[11px] sm:text-xs md:text-sm font-black tracking-wide">LAPORAN</span>
                  </div>
                </button>

                <button
                  onClick={() => handleTabChange('spec')}
                  className={`px-1.5 py-2.5 sm:px-3 sm:py-3 text-xs font-bold tracking-wide rounded-lg transition-all duration-200 cursor-pointer flex items-center justify-center gap-1.5 sm:gap-2 group/tab ${
                    activeTab === 'spec'
                      ? 'bg-white text-indigo-600 shadow-xs border border-slate-200/50 font-bold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/50 font-bold'
                  }`}
                >
                  <Ruler className="h-4.5 w-4.5 sm:h-5 sm:w-5 shrink-0 text-indigo-500" />
                  <div className="flex flex-col text-left leading-tight">
                    <span className="text-[8px] xs:text-[9px] sm:text-[10px] font-bold opacity-80 uppercase">Pengecekan</span>
                    <span className="text-[10px] xs:text-[11px] sm:text-xs md:text-sm font-black tracking-wide">SPESIFIKASI</span>
                  </div>
                </button>

                <button
                  onClick={() => handleTabChange('dictionary')}
                  className={`px-1.5 py-2.5 sm:px-3 sm:py-3 text-xs font-bold tracking-wide rounded-lg transition-all duration-200 cursor-pointer flex items-center justify-center gap-1.5 sm:gap-2 group/tab ${
                    activeTab === 'dictionary'
                      ? 'bg-white text-indigo-600 shadow-xs border border-slate-200/50 font-bold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/50 font-bold'
                  }`}
                >
                  <Layers className="h-4.5 w-4.5 sm:h-5 sm:w-5 shrink-0 text-indigo-500" />
                  <div className="flex flex-col text-left leading-tight">
                    <span className="text-[8px] xs:text-[9px] sm:text-[10px] font-bold opacity-80 uppercase">Kamus</span>
                    <span className="text-[10px] xs:text-[11px] sm:text-xs md:text-sm font-black tracking-wide">REFERENSI</span>
                  </div>
                </button>
              </div>
            </div>

            {/* TAB CONTENT VIEWER */}
            <div className="min-h-[460px]">
              {activeTab === 'editor' && (
                <ReportEditor
                  rawText={rawText}
                  onChange={setRawText}
                  parsedEntries={parsedEntries}
                  tableReport={tableReport}
                  isYwi={isYwi}
                  onToggleYwi={() => {
                    setIsYwi(!isYwi);
                    showToast(`Pengecekan YWI ${!isYwi ? 'AKTIF' : 'NON-AKTIF'}`, 'info');
                  }}
                />
              )}

              {activeTab === 'spec' && (
                <SpecificationPanel />
              )}

              {activeTab === 'dictionary' && (
                <DictionaryPanel onSelectExample={handleSelectExample} />
              )}
            </div>

          </div>
        </main>

        {/* FOOTER */}
        <footer className="bg-white border-t border-slate-200/85 py-5 px-6 text-center text-slate-500 text-[11px] md:text-xs shrink-0 flex justify-center items-center">
          <p className="font-medium">© 2026 Quality Management Department — RSS Hot Rolling Division.</p>
        </footer>

        {/* FLOATING ACTION NOTIFICATION (TOAST FEEDBACK) */}
        {toast && (
          <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 bg-slate-950/95 backdrop-blur-xs text-white text-xs font-bold py-3.5 px-5 rounded-2xl border border-slate-800 shadow-xl animate-in fade-in slide-in-from-bottom-5 duration-300">
            {toast.type === 'success' ? (
              <Check className="h-4.5 w-4.5 text-emerald-400 flex-shrink-0" />
            ) : (
              <Info className="h-4.5 w-4.5 text-indigo-400 flex-shrink-0" />
            )}
            <span className="tracking-wide font-semibold">{toast.message}</span>
          </div>
        )}

        {/* SECURITY & PASSWORD SETTINGS MODAL */}
        <SecuritySettingsModal
          isOpen={showSettingsModal}
          onClose={() => setShowSettingsModal(false)}
          onSuccessToast={(msg) => showToast(msg, 'success')}
        />

        <OfflineIndicator />

      </div>
    </AuthGate>
  );
}

