/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useRef, useEffect } from 'react';
import { 
  Sliders, 
  CheckCircle2, 
  XCircle, 
  Info, 
  Clipboard, 
  Check, 
  Trash2, 
  Sparkles, 
  HelpCircle,
  Hash,
  Ruler,
  AlertTriangle,
  Play,
  RotateCcw,
  FileSpreadsheet,
  Layers,
  Filter,
  Download,
  BookOpen,
  Plus,
  Scale,
  Gauge,
  Undo,
  Redo,
  ClipboardPaste,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { copyTextToClipboard } from '../utils/clipboard';

interface ValidationResult {
  isValid: boolean;
  message: string;
  suggestion?: string;
}

interface ParsedRow {
  isHeader: boolean;
  lineIndex: number;
  raw: string;
  targetWidthStr: string;
  targetThicknessStr: string;
  targetWidth: number;
  targetThickness: number;
  rejectCode: string;
  status: string;
  actualThicknessStr: string;
  actualWidthStr: string;
  actualThicknesses: number[];
  actualWidths: number[];
  errors: string[];
  warnings: string[];
  isValid: boolean;
}

export default function SpecificationPanel() {
  const [activeSubTab, setActiveSubTab] = useState<'bulk_table' | 'interactive' | 'guide'>('bulk_table');
  const [copied, setCopied] = useState<string | null>(null);

  // --- SUB-TAB 1: BULK TABLE PARSER STATE ---
  const [bulkTableText, setBulkTableText] = useState<string>('');
  const [filterMode, setFilterMode] = useState<'all' | 'errors' | 'valid' | 'y_status' | 'n_status'>('all');
  const [specFilterOpen, setSpecFilterOpen] = useState<boolean>(false);
  const specFilterRef = useRef<HTMLDivElement>(null);
  const [expandedErrorRows, setExpandedErrorRows] = useState<Record<number, boolean>>({});

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (specFilterRef.current && !specFilterRef.current.contains(e.target as Node)) {
        setSpecFilterOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleRowExpanded = (lineIndex: number) => {
    setExpandedErrorRows(prev => ({
      ...prev,
      [lineIndex]: !prev[lineIndex]
    }));
  };

  // --- SUB-TAB 2: INTERACTIVE FORM STATE ---
  const [formWidth, setFormWidth] = useState<string>('1248');
  const [formThickness, setFormThickness] = useState<string>('4.06');
  const [formStatus, setFormStatus] = useState<'Y' | 'N'>('Y');
  const [formActualThickness, setFormActualThickness] = useState<string>('4.05 4.03');
  const [formActualWidth, setFormActualWidth] = useState<string>('1266 1264');

  // Configurable Thickness Tolerance (Default: 0.05 as requested "tidak boleh lebih dari 0.05 dan kurang 0.05")
  const [thicknessTolerance, setThicknessTolerance] = useState<number>(0.05);
  // Configurable Width Minimum Tolerance (Default: 10 as requested "-1 s/d +10")
  const [widthMinOffset, setWidthMinOffset] = useState<number>(10);

  // History tracking for undo/redo on bulkTableText
  const [history, setHistory] = useState<string[]>([bulkTableText]);
  const [historyIndex, setHistoryIndex] = useState<number>(0);
  const lastPushedText = useRef<string>(bulkTableText);
  const debounceTimer = useRef<any>(null);

  // Helper to push text to history stack
  const pushToHistory = (text: string, immediate = false) => {
    if (text === lastPushedText.current) return;

    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
      debounceTimer.current = null;
    }

    const performPush = () => {
      const nextHistory = history.slice(0, historyIndex + 1);
      // Limit history size to 50
      if (nextHistory.length >= 50) {
        nextHistory.shift();
      }
      const newHistory = [...nextHistory, text];
      setHistory(newHistory);
      setHistoryIndex(newHistory.length - 1);
      lastPushedText.current = text;
    };

    if (immediate) {
      performPush();
    } else {
      debounceTimer.current = setTimeout(performPush, 800); // 800ms debounce for typing
    }
  };

  // Sync with outside changes
  React.useEffect(() => {
    if (bulkTableText !== lastPushedText.current) {
      const isLargeChange = Math.abs(bulkTableText.length - lastPushedText.current.length) > 10 || bulkTableText === '' || bulkTableText.includes('\t');
      pushToHistory(bulkTableText, isLargeChange);
    }
  }, [bulkTableText]);

  const handleUndo = () => {
    if (historyIndex > 0) {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
        debounceTimer.current = null;
      }
      const prevIndex = historyIndex - 1;
      const prevText = history[prevIndex];
      lastPushedText.current = prevText;
      setHistoryIndex(prevIndex);
      setBulkTableText(prevText);
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      const nextIndex = historyIndex + 1;
      const nextText = history[nextIndex];
      lastPushedText.current = nextText;
      setHistoryIndex(nextIndex);
      setBulkTableText(nextText);
    }
  };

  const handleCopy = async () => {
    await copyTextToClipboard(bulkTableText);
    showSuccessFeedback('bulk-copy');
  };

  const handlePaste = async () => {
    try {
      if (navigator.clipboard && typeof navigator.clipboard.readText === 'function') {
        const text = await navigator.clipboard.readText();
        if (text) {
          setBulkTableText(text);
          return;
        }
      }
    } catch (err) {
      console.warn("navigator.clipboard.readText failed:", err);
    }
    const text = prompt("Tempel teks tabel di bawah:");
    if (text !== null) {
      setBulkTableText(text);
    }
  };

  const showSuccessFeedback = (key: string) => {
    setCopied(key);
    setTimeout(() => setCopied(null), 1800);
  };

  // --- VALIDATION FUNCTIONS ---
  const validateWidthStr = (val: string): ValidationResult => {
    const cleaned = val.trim();
    if (!cleaned) {
      return { isValid: false, message: 'Kelebaran target masih kosong.' };
    }
    if (/^\d{4}$/.test(cleaned)) {
      return { isValid: true, message: 'Format Kelebaran VALID (Tepat 4 digit)' };
    }
    if (/[a-zA-Z]/.test(cleaned)) {
      return { isValid: false, message: 'Kelebaran tidak boleh mengandung huruf.' };
    }
    if (cleaned.length < 4) {
      return { 
        isValid: false, 
        message: `Digit kurang (${cleaned.length}/4). Harus tepat 4 digit.`, 
        suggestion: cleaned.padEnd(4, '0') 
      };
    }
    return { 
      isValid: false, 
      message: `Digit kelebihan (${cleaned.length}/4). Harus tepat 4 digit.`, 
      suggestion: cleaned.substring(0, 4) 
    };
  };

  const validateThicknessStr = (val: string): ValidationResult => {
    const cleaned = val.trim();
    if (!cleaned) {
      return { isValid: false, message: 'Ketebalan target masih kosong.' };
    }
    // Check dot decimal separator with exactly 2 places
    if (/^\d{1,2}\.\d{2}$/.test(cleaned)) {
      return { isValid: true, message: 'Format Ketebalan VALID (Desimal titik, 2 angka belakang koma)' };
    }
    if (/[a-zA-Z]/.test(cleaned)) {
      return { isValid: false, message: 'Ketebalan tidak boleh mengandung huruf.' };
    }
    if (cleaned.includes(',')) {
      return { 
        isValid: false, 
        message: 'Gunakan tanda titik (.) sebagai pemisah desimal, bukan koma (,).',
        suggestion: cleaned.replace(',', '.')
      };
    }
    if (/^\d+$/.test(cleaned)) {
      return { 
        isValid: false, 
        message: 'Wajib diakhiri desimal .xx (Contoh: 4.00, bukan 4).',
        suggestion: cleaned + '.00'
      };
    }
    return { isValid: false, message: 'Harus 1-2 digit diikuti titik (.) dan tepat 2 angka desimal (Contoh: 2.86).' };
  };

  // --- PARSE TAB-SEPARATED REPORT COPIES ---
  const parsedRows: ParsedRow[] = useMemo(() => {
    if (!bulkTableText.trim()) return [];
    
    const lines = bulkTableText.split('\n');
    return lines.map((line, idx) => {
      const trimmed = line.trim();
      
      // Header check
      const isHeader = !trimmed || 
                       trimmed.includes('STANDAR') || 
                       trimmed.includes('KELEBARAN') || 
                       trimmed.includes('PENGUKURAN') || 
                       trimmed.includes('目标') || 
                       trimmed.includes('实测');

      if (isHeader) {
        return {
          isHeader: true,
          lineIndex: idx,
          raw: line,
          targetWidthStr: '',
          targetThicknessStr: '',
          targetWidth: 0,
          targetThickness: 0,
          rejectCode: '',
          status: '',
          actualThicknessStr: '',
          actualWidthStr: '',
          actualThicknesses: [],
          actualWidths: [],
          errors: [],
          warnings: [],
          isValid: true
        };
      }

      // Split by tab or multiple spaces
      let cols = line.split('\t');
      if (cols.length < 2) {
        cols = line.split(/\s{2,}/); // 2 or more consecutive spaces
      }
      if (cols.length < 2) {
        // Fallback: single spaces if nothing else
        cols = line.split(/\s+/).filter(Boolean);
      }

      cols = cols.map(c => c.trim());

      // Target columns indices for RSS QM spreadsheet copies:
      // Col 0: Target Width (Standar Kelebaran) - e.g. 1248
      // Col 1: Target Thickness (Standar Ketebalan) - e.g. 2.50
      // Col 2: Reject Code (Terkadang kosong)
      // Col 3: Status (Y/N)
      // Col 4: Actual thickness (PENGUKURAN KETEBALAN) - e.g. "2.48 2.47"
      // Col 5: Actual width (PENGUKURAN KELEBARAN) - e.g. "1265 1264"

      const targetWidthStr = cols[0] || '';
      const targetThicknessStr = cols[1] || '';
      
      // Robustly identify status column (Usually Y or N)
      let status = 'N';
      let rejectCode = '';
      let actualThicknessStr = '';
      let actualWidthStr = '';
      
      let statusIdx = -1;
      for (let i = 2; i < cols.length; i++) {
        const c = cols[i];
        if (c && (c.toUpperCase() === 'Y' || c.toUpperCase() === 'N')) {
          statusIdx = i;
          status = c.toUpperCase();
          break;
        }
      }

      if (statusIdx !== -1) {
        rejectCode = cols.slice(2, statusIdx).join(' ');
        actualThicknessStr = cols[statusIdx + 1] || '';
        actualWidthStr = cols[statusIdx + 2] || '';
      } else {
        // Simple fallback matching by typical size
        if (cols.length >= 4) {
          status = cols[3]?.toUpperCase() === 'Y' ? 'Y' : 'N';
          rejectCode = cols[2] || '';
          actualThicknessStr = cols[4] || '';
          actualWidthStr = cols[5] || '';
        }
      }

      const errors: string[] = [];
      const warnings: string[] = [];

      const targetWidth = parseInt(targetWidthStr, 10);
      const targetThickness = parseFloat(targetThicknessStr);

      // Validate Standard Width
      if (isNaN(targetWidth)) {
        errors.push(`Target Kelebaran '${targetWidthStr}' harus berupa angka bulat.`);
      } else if (!/^\d{4}$/.test(targetWidthStr)) {
        errors.push(`Target Kelebaran '${targetWidthStr}' harus tepat 4 digit.`);
      }

      // Validate Standard Thickness
      if (isNaN(targetThickness)) {
        errors.push(`Target Ketebalan '${targetThicknessStr}' harus berupa angka desimal.`);
      } else if (!/^\d{1,2}\.\d{2}$/.test(targetThicknessStr.trim())) {
        errors.push(`Target Ketebalan '${targetThicknessStr}' harus berupa 1-2 digit diikuti desimal titik (.) dan tepat 2 desimal.`);
      }

      // Parse Actual Measurements
      const actualThicknesses: number[] = [];
      const actualWidths: number[] = [];

      if (actualThicknessStr.trim()) {
        const tokens = actualThicknessStr.split(/[\s,;]+/).filter(Boolean);
        tokens.forEach(tok => {
          const val = parseFloat(tok);
          if (!isNaN(val)) {
            actualThicknesses.push(val);
          }
        });
      }

      if (actualWidthStr.trim()) {
        const tokens = actualWidthStr.split(/[\s,;]+/).filter(Boolean);
        tokens.forEach(tok => {
          const val = parseInt(tok, 10);
          if (!isNaN(val)) {
            actualWidths.push(val);
          }
        });
      }

      // Validate Actual Measurements based on Status
      if (status === 'Y') {
        // Thickness actual check
        if (!actualThicknessStr.trim()) {
          errors.push('Status Y aktif, tetapi Kolom PENGUKURAN KETEBALAN kosong.');
        } else {
          const tokens = actualThicknessStr.split(/[\s,;]+/).filter(Boolean);
          tokens.forEach(tok => {
            const val = parseFloat(tok);
            if (isNaN(val)) {
              errors.push(`Ketebalan aktual '${tok}' bukan angka desimal valid.`);
            } else {
              if (!isNaN(targetThickness)) {
                const diff = val - targetThickness;
                if (Math.abs(diff) > thicknessTolerance) {
                  errors.push(
                    `Tebal aktual ${val} melanggar toleransi ±${thicknessTolerance} (deviasi: ${diff > 0 ? '+' : ''}${diff.toFixed(2)} mm dari target ${targetThickness}). Batas: ${(targetThickness - thicknessTolerance).toFixed(2)} s/d ${(targetThickness + thicknessTolerance).toFixed(2)} mm.`
                  );
                }
              }
            }
          });
        }

        // Width actual check
        if (!actualWidthStr.trim()) {
          errors.push('Status Y aktif, tetapi Kolom PENGUKURAN KELEBARAN kosong.');
        } else {
          const tokens = actualWidthStr.split(/[\s,;]+/).filter(Boolean);
          tokens.forEach(tok => {
            const val = parseInt(tok, 10);
            if (isNaN(val)) {
              errors.push(`Kelebaran aktual '${tok}' bukan angka valid.`);
            } else {
              if (!isNaN(targetWidth)) {
                // Width min offset check (always standard - 1 as requested)
                const minWidth = targetWidth - 1;
                if (val < minWidth) {
                  errors.push(
                    `Lebar aktual ${val} di bawah batas minimum ${minWidth} mm.`
                  );
                }

                // Width max offset check (if width tolerance is configured as +10, +12, +14, or +16)
                if (widthMinOffset > 0) {
                  const maxWidth = targetWidth + widthMinOffset;
                  if (val > maxWidth) {
                    errors.push(
                      `Lebar aktual ${val} melebihi batas maksimum ${maxWidth} mm.`
                    );
                  }
                }
              }
            }
          });
        }
      } else {
        // If status is N but we have actuals, flag as error (as requested: "ada pengukuran aktual tapi ditulis N maka error")
        if (actualThicknessStr.trim() || actualWidthStr.trim()) {
          errors.push('Ada data pengukuran aktual tetapi status ditulis N (Non-aktif). Harus ditulis Y.');
        }
      }

      return {
        isHeader: false,
        lineIndex: idx,
        raw: line,
        targetWidthStr,
        targetThicknessStr,
        targetWidth,
        targetThickness,
        rejectCode,
        status,
        actualThicknessStr,
        actualWidthStr,
        actualThicknesses,
        actualWidths,
        errors,
        warnings,
        isValid: errors.length === 0
      };
    });
  }, [bulkTableText, thicknessTolerance, widthMinOffset]);

  // --- FILTERED PARSED ROWS ---
  const filteredRows = useMemo(() => {
    return parsedRows.filter(row => {
      if (row.isHeader) return true; // keep header
      if (filterMode === 'all') return true;
      if (filterMode === 'errors') return !row.isValid;
      if (filterMode === 'valid') return row.isValid;
      if (filterMode === 'y_status') return row.status === 'Y';
      if (filterMode === 'n_status') return row.status === 'N';
      return true;
    });
  }, [parsedRows, filterMode]);

  // --- STATS COUNT ---
  const stats = useMemo(() => {
    const dataRows = parsedRows.filter(r => !r.isHeader);
    const total = dataRows.length;
    const passed = dataRows.filter(r => r.isValid).length;
    const failed = total - passed;
    const yStatus = dataRows.filter(r => r.status === 'Y').length;
    const nStatus = dataRows.filter(r => r.status === 'N').length;
    const accuracy = total > 0 ? Math.round((passed / total) * 100) : 100;

    return { total, passed, failed, yStatus, nStatus, accuracy };
  }, [parsedRows]);

  // --- DEMO TEMPLATES FOR BULK PARSER ---
  const loadDemoTemplate = () => {
    const targetWidths = ['1248', '1200', '1500', '1150', '1000', '1300', '1400', '1600'];
    const targetThicknesses = ['2.50', '3.15', '4.50', '1.80', '4.06', '3.50', '2.86', '5.00'];

    const rowCount = 5 + Math.floor(Math.random() * 4); // 5 to 8 rows
    const lines: string[] = [];

    for (let i = 0; i < rowCount; i++) {
      const wTargetStr = targetWidths[Math.floor(Math.random() * targetWidths.length)];
      const tTargetStr = targetThicknesses[Math.floor(Math.random() * targetThicknesses.length)];
      const wTarget = parseInt(wTargetStr, 10);
      const tTarget = parseFloat(tTargetStr);
      
      const status = Math.random() > 0.25 ? 'Y' : 'N'; // 75% Y, 25% N
      const isRowValid = Math.random() > 0.4; // 60% valid, 40% errors
      
      let actualThkStr = '';
      let actualWdtStr = '';
      
      if (status === 'Y') {
        if (isRowValid) {
          // Thickness close to target (within ±0.05)
          const t1 = (tTarget + (Math.random() * 0.08 - 0.04)).toFixed(2);
          const t2 = (tTarget + (Math.random() * 0.08 - 0.04)).toFixed(2);
          actualThkStr = `${t1} ${t2}`;
          
          // Width close to target (within -1 to +10)
          const w1 = wTarget + Math.floor(Math.random() * 12) - 1; // -1 to +10
          const w2 = wTarget + Math.floor(Math.random() * 12) - 1;
          actualWdtStr = `${w1} ${w2}`;
        } else {
          // Generate an error row!
          const errorType = Math.floor(Math.random() * 4);
          if (errorType === 0) {
            actualThkStr = '';
            actualWdtStr = '';
          } else if (errorType === 1) {
            const t1 = (tTarget + (Math.random() > 0.5 ? 0.12 : -0.12)).toFixed(2);
            const t2 = (tTarget + (Math.random() > 0.5 ? 0.08 : -0.08)).toFixed(2);
            actualThkStr = `${t1} ${t2}`;
            const w1 = wTarget + Math.floor(Math.random() * 8);
            const w2 = wTarget + Math.floor(Math.random() * 8);
            actualWdtStr = `${w1} ${w2}`;
          } else if (errorType === 2) {
            const t1 = (tTarget + (Math.random() * 0.06 - 0.03)).toFixed(2);
            const t2 = (tTarget + (Math.random() * 0.06 - 0.03)).toFixed(2);
            actualThkStr = `${t1} ${t2}`;
            const w1 = wTarget - 5 - Math.floor(Math.random() * 5);
            const w2 = wTarget + 15 + Math.floor(Math.random() * 5);
            actualWdtStr = `${w1} ${w2}`;
          } else {
            actualThkStr = 'ABC';
            actualWdtStr = 'XYZ';
          }
        }
      } else {
        if (!isRowValid && Math.random() > 0.5) {
          actualThkStr = `${tTarget.toFixed(2)}`;
          actualWdtStr = `${wTarget}`;
        }
      }
      
      let finalWTargetStr = wTargetStr;
      let finalTTargetStr = tTargetStr;
      if (!isRowValid && Math.random() > 0.7) {
        if (Math.random() > 0.5) {
          finalWTargetStr = wTargetStr.substring(0, 3);
        } else {
          finalTTargetStr = tTargetStr.replace('.', ',');
        }
      }
      
      lines.push(`${finalWTargetStr}\t${finalTTargetStr}\t\t${status}\t${actualThkStr}\t${actualWdtStr}`);
    }
    
    setBulkTableText(lines.join('\n'));
    setFilterMode('errors');
  };

  // --- AUTO CORRECT ACTION FOR TABLE SPREADSHEET COPIES ---
  const handleAutoCorrectAndCopy = async () => {
    const lines = bulkTableText.split('\n');
    const correctedLines = lines.map((line, idx) => {
      const parsed = parsedRows[idx];
      if (!parsed || parsed.isHeader || parsed.isValid) {
        return line; // keep headers, empty, or already valid lines
      }

      // Re-assemble line columns
      let cols = line.split('\t');
      let separator = '\t';
      if (cols.length < 2) {
        cols = line.split(/\s{2,}/);
        separator = '   ';
      }
      if (cols.length < 2) {
        cols = line.split(/\s+/).filter(Boolean);
        separator = ' ';
      }

      // Check standard width format (must be 4 digits)
      if (!/^\d{4}$/.test(parsed.targetWidthStr)) {
        if (/^\d{1,3}$/.test(parsed.targetWidthStr)) {
          cols[0] = parsed.targetWidthStr.padEnd(4, '0');
        } else if (parsed.targetWidthStr.length > 4) {
          cols[0] = parsed.targetWidthStr.substring(0, 4);
        }
      }

      // Check standard thickness format (must have . and 2 decimals)
      if (!/^\d{1,2}\.\d{2}$/.test(parsed.targetThicknessStr.trim())) {
        const num = parseFloat(parsed.targetThicknessStr);
        if (!isNaN(num)) {
          cols[1] = num.toFixed(2);
        }
      }

      // Correct actual measurements if Y is active
      if (parsed.status === 'Y') {
        // Find status column index in cols
        let statusIdx = cols.findIndex(c => c && c.trim().toUpperCase() === 'Y');
        if (statusIdx !== -1) {
          // Correct actual thicknesses
          if (parsed.actualThicknessStr.trim()) {
            const correctedThks = parsed.actualThicknesses.map(val => {
              const diff = val - parsed.targetThickness;
              if (Math.abs(diff) > thicknessTolerance) {
                // Snap to valid boundary
                return diff > 0 
                  ? (parsed.targetThickness + thicknessTolerance).toFixed(2)
                  : (parsed.targetThickness - thicknessTolerance).toFixed(2);
              }
              return val.toFixed(2);
            });
            cols[statusIdx + 1] = correctedThks.join(' ');
          }

          // Correct actual widths
          if (parsed.actualWidthStr.trim()) {
            const correctedWds = parsed.actualWidths.map(val => {
              const minW = parsed.targetWidth - 1;
              const maxW = parsed.targetWidth + widthMinOffset;
              if (val < minW) {
                return minW.toString(); // snap to minimum
              }
              if (val > maxW) {
                return maxW.toString(); // snap to maximum
              }
              return val.toString();
            });
            cols[statusIdx + 2] = correctedWds.join(' ');
          }
        }
      }

      return cols.join(separator);
    });

    const finalResult = correctedLines.join('\n');
    setBulkTableText(finalResult);
    
    const ok = await copyTextToClipboard(finalResult);
    if (ok) {
      showSuccessFeedback('auto_corrected');
    }
  };

  // --- INTERACTIVE MANUAL TEST RESULT ---
  const interactiveResult = useMemo(() => {
    const widthRes = validateWidthStr(formWidth);
    const thickRes = validateThicknessStr(formThickness);
    
    const errors: string[] = [];
    const actualThicknesses: number[] = [];
    const actualWidths: number[] = [];

    if (!widthRes.isValid) errors.push(widthRes.message);
    if (!thickRes.isValid) errors.push(thickRes.message);

    const targetWidth = parseInt(formWidth, 10);
    const targetThickness = parseFloat(formThickness);

    // Parse Actual Measurements regardless of status so they are visible and validated
    if (formActualThickness.trim()) {
      const tokens = formActualThickness.split(/[\s,;]+/).filter(Boolean);
      tokens.forEach(tok => {
        const val = parseFloat(tok);
        if (!isNaN(val)) {
          actualThicknesses.push(val);
        }
      });
    }

    if (formActualWidth.trim()) {
      const tokens = formActualWidth.split(/[\s,;]+/).filter(Boolean);
      tokens.forEach(tok => {
        const val = parseInt(tok, 10);
        if (!isNaN(val)) {
          actualWidths.push(val);
        }
      });
    }

    if (formStatus === 'Y') {
      if (!formActualThickness.trim()) {
        errors.push('Status Y aktif, tetapi Pengukuran ketebalan aktual kosong.');
      } else {
        const tokens = formActualThickness.split(/[\s,;]+/).filter(Boolean);
        tokens.forEach(tok => {
          const val = parseFloat(tok);
          if (isNaN(val)) {
            errors.push(`Ketebalan aktual '${tok}' bukan angka.`);
          } else {
            if (thickRes.isValid) {
              const diff = val - targetThickness;
              if (Math.abs(diff) > thicknessTolerance) {
                errors.push(`Tebal aktual ${val} melanggar toleransi ±${thicknessTolerance} mm (deviasi: ${diff > 0 ? '+' : ''}${diff.toFixed(2)} mm). Range valid: ${(targetThickness - thicknessTolerance).toFixed(2)} s/d ${(targetThickness + thicknessTolerance).toFixed(2)} mm.`);
              }
            }
          }
        });
      }

      if (!formActualWidth.trim()) {
        errors.push('Status Y aktif, tetapi Pengukuran kelebaran aktual kosong.');
      } else {
        const tokens = formActualWidth.split(/[\s,;]+/).filter(Boolean);
        tokens.forEach(tok => {
          const val = parseInt(tok, 10);
          if (isNaN(val)) {
            errors.push(`Kelebaran aktual '${tok}' bukan angka.`);
          } else {
            if (widthRes.isValid) {
              const minW = targetWidth - 1;
              const maxW = targetWidth + widthMinOffset;
              if (val < minW) {
                errors.push(`Lebar aktual ${val} di bawah batas minimum ${minW} mm (Kelebaran tidak boleh di bawah target ${targetWidth} mm - 1 mm).`);
              }
              if (val > maxW) {
                errors.push(`Lebar aktual ${val} di atas batas maksimum ${maxW} mm (Kelebaran tidak boleh melebihi target ${targetWidth} mm + ${widthMinOffset} mm).`);
              }
            }
          }
        });
      }
    } else {
      // formStatus === 'N'
      if (formActualThickness.trim() || formActualWidth.trim()) {
        errors.push('Ada data pengukuran aktual tetapi status ditulis N (Non-aktif). Harap hapus nilai aktual atau ubah status menjadi Y.');
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
      targetWidth,
      targetThickness,
      actualThicknesses,
      actualWidths
    };
  }, [formWidth, formThickness, formStatus, formActualThickness, formActualWidth, thicknessTolerance, widthMinOffset]);

  const loadInteractiveSample = (w: string, t: string, s: 'Y'|'N', actT: string, actW: string) => {
    setFormWidth(w);
    setFormThickness(t);
    setFormStatus(s);
    setFormActualThickness(actT);
    setFormActualWidth(actW);
  };

  return (
    <div className="space-y-6" id="spec-panel-main-root">
      
      {/* 1. COMPACT HERO BANNER */}
      <div className="bg-white border border-slate-200/80 text-slate-900 rounded-2xl p-5 md:p-6 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
        <div className="space-y-2">
          <h2 className="text-sm font-display font-extrabold text-slate-800 flex items-center gap-2 tracking-tight uppercase">
            <Ruler className="h-4.5 w-4.5 text-indigo-500" />
            PENGECEKAN SPESIFIKASI DIMENSI BAJA
          </h2>
          <p className="text-xs text-slate-500 max-w-3xl leading-relaxed font-medium">
            Verifikasi standar kelebaran dan ketebalan dengan perhitungan deviasi aktual terhadap toleransi batas produksi secara instan.
          </p>
        </div>
      </div>

      {/* 2. TOLERANCE CONTROL CONFIGURATOR (TERPISAH) */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs">
        <div className="flex items-center justify-between gap-3 mb-3.5 pb-3 border-b border-slate-100 flex-wrap">
          <span className="text-xs font-extrabold text-slate-800 uppercase tracking-widest flex items-center gap-2">
            <Scale className="h-4 w-4 text-indigo-500" />
            <span>KONFIGURASI TOLERANSI QM</span>
          </span>
          <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] sm:text-xs px-2.5 py-1 rounded-full font-bold uppercase tracking-wider">
            Aktif: Tebal {thicknessTolerance === 0.05 ? '±5.00mm (<6mm)' : '±10.00mm (>6mm)'} &amp; Lebar -1 s/d +{widthMinOffset}mm
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-3.5 flex flex-col gap-1.5">
            <label htmlFor="thickness-tolerance-select" className="text-[10px] text-slate-600 font-extrabold block uppercase">
              Toleransi Ketebalan
            </label>
            <select
              id="thickness-tolerance-select"
              value={thicknessTolerance}
              onChange={(e) => setThicknessTolerance(parseFloat(e.target.value))}
              className="w-full bg-white text-slate-900 border border-slate-200 rounded-lg p-2 text-xs font-mono font-bold focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 shadow-2xs cursor-pointer"
            >
              <option value={0.05}>±5.00mm (Standar Baja tebal &lt;6mm)</option>
              <option value={0.10}>±10.00mm (Standar Baja tebal &gt;6mm)</option>
            </select>
            <span className="text-[10px] text-slate-400 font-medium">Batas deviasi ketebalan aktual dari standar tebal</span>
          </div>
          <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-3.5 flex flex-col gap-1.5">
            <label htmlFor="width-offset-select" className="text-[10px] text-slate-600 font-extrabold block uppercase">
              Toleransi Kelebaran
            </label>
            <select
              id="width-offset-select"
              value={widthMinOffset}
              onChange={(e) => setWidthMinOffset(parseInt(e.target.value, 10))}
              className="w-full bg-white text-slate-900 border border-slate-200 rounded-lg p-2 text-xs font-mono font-bold focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 shadow-2xs cursor-pointer"
            >
              <option value={10}>-1 s/d +10mm (Standar Pelanggan Yu Lien)</option>
              <option value={12}>-1 s/d +12mm (Standar Baja 4 Kaki)</option>
              <option value={14}>-1 s/d +14mm (Standar Baja 3 Kaki)</option>
              <option value={16}>-1 s/d +16mm (Standar Pelanggan YWI)</option>
            </select>
            <span className="text-[10px] text-slate-400 font-medium">Batas toleransi lebar aktual dari standar lebar</span>
          </div>
        </div>
      </div>

      <div className="space-y-6 animate-in fade-in duration-200" id="bulk-table-container">
          
          {/* PASTE EDITOR CARD */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-2xs space-y-4">
            <div className="flex flex-col gap-3.5 mb-4 pb-3.5 border-b border-slate-100">
              <div className="flex items-center justify-between">
                <div className="text-[11px] font-bold text-slate-400 tracking-widest uppercase flex items-center gap-2">
                  <FileSpreadsheet className="h-4 w-4 text-indigo-500" />
                  <span>DRAFT TEKS TABEL SPESIFIKASI</span>
                </div>
              </div>
            </div>

            {/* ACTION TOOLBAR BUTTONS */}
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 w-full">
              {/* 1. TEMPLATE */}
              <button
                type="button"
                onClick={loadDemoTemplate}
                className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2.5 bg-indigo-50 hover:bg-indigo-100/80 text-indigo-750 font-bold rounded-xl cursor-pointer text-xs transition-all uppercase w-full shadow-2xs hover:shadow-xs active:scale-[0.98]"
                title="Muat data contoh valid sebagai template"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>TEMPLATE</span>
              </button>

              {/* 2. COPY */}
              <button
                type="button"
                onClick={handleCopy}
                disabled={!bulkTableText.trim()}
                className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 hover:border-slate-300 text-slate-700 hover:text-slate-900 font-bold rounded-xl disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer text-xs transition-all uppercase w-full shadow-2xs active:scale-[0.98]"
                title="Salin teks spesifikasi ke clipboard"
              >
                {copied === 'bulk-copy' ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Clipboard className="h-3.5 w-3.5 text-slate-400" />}
                <span>{copied === 'bulk-copy' ? 'COPIED' : 'COPY'}</span>
              </button>

              {/* 3. PASTE */}
              <button
                type="button"
                onClick={handlePaste}
                className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 hover:border-slate-300 text-slate-700 hover:text-slate-900 font-bold rounded-xl cursor-pointer text-xs transition-all uppercase w-full shadow-2xs active:scale-[0.98]"
                title="Tempel teks dari clipboard"
              >
                <ClipboardPaste className="h-3.5 w-3.5 text-slate-400" />
                <span>PASTE</span>
              </button>

              {/* 4. UNDO */}
              <button
                type="button"
                onClick={handleUndo}
                disabled={historyIndex <= 0}
                className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2.5 bg-slate-50 border border-slate-200 hover:bg-slate-100 hover:border-slate-300 text-slate-600 hover:text-slate-800 font-bold rounded-xl disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer text-xs transition-all uppercase w-full active:scale-[0.98]"
                title="Undo (Kembali)"
              >
                <Undo className="h-3.5 w-3.5 text-slate-400" />
                <span>UNDO</span>
              </button>

              {/* 5. REDO */}
              <button
                type="button"
                onClick={handleRedo}
                disabled={historyIndex >= history.length - 1}
                className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2.5 bg-slate-50 border border-slate-200 hover:bg-slate-100 hover:border-slate-300 text-slate-600 hover:text-slate-800 font-bold rounded-xl disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer text-xs transition-all uppercase w-full active:scale-[0.98]"
                title="Redo (Maju)"
              >
                <Redo className="h-3.5 w-3.5 text-slate-400" />
                <span>REDO</span>
              </button>

              {/* 6. RESET */}
              <button
                type="button"
                onClick={() => setBulkTableText('')}
                className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2.5 bg-rose-50 text-rose-700 border border-rose-100 hover:bg-rose-100 hover:text-rose-800 font-bold rounded-xl cursor-pointer text-xs transition-all uppercase w-full active:scale-[0.98]"
                title="Kosongkan teks spesifikasi"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>RESET</span>
              </button>
            </div>

            <div className="relative">
              <textarea
                id="bulk-table-input-textarea"
                rows={8}
                className="w-full p-4 text-xs font-mono border border-slate-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 bg-slate-50/40 text-slate-800 leading-relaxed placeholder-slate-400 transition-all shadow-inner"
                placeholder={"Salin dan tempel baris tabel disini...\nFormat:\n1248   2.50   Y   2.48 2.47   1265 1264"}
                value={bulkTableText}
                onChange={(e) => setBulkTableText(e.target.value)}
              />
            </div>

            {/* Development Notice */}
            <div className="flex justify-end mt-1 text-right">
              <span className="text-[10px] sm:text-[11px] text-slate-400/90 italic font-medium">
                *aplikasi ini masih dalam pengembangan, segera informasikan jika menemukan kesalahan
              </span>
            </div>
          </div>

          {/* PARSING ANALYTICS STATISTICS DASHBOARD */}
          {stats.total > 0 && (
            <div className="grid grid-cols-4 gap-1 sm:gap-2">
              
              {/* 1. ERROR */}
              <div className="bg-white border border-slate-200/85 p-1.5 sm:p-3 rounded-lg sm:rounded-xl flex items-center gap-1 sm:gap-2 shadow-2xs">
                <div className="p-1 sm:p-2 bg-rose-50 text-rose-600 rounded-md sm:rounded-lg shrink-0">
                  <XCircle className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </div>
                <div className="min-w-0">
                  <span className="text-[8px] sm:text-[9px] text-slate-400 font-extrabold uppercase tracking-wider block truncate">Error</span>
                  <span className="text-xs sm:text-base font-black text-rose-700 leading-none">{stats.failed}</span>
                </div>
              </div>

              {/* 2. VALID */}
              <div className="bg-white border border-slate-200/85 p-1.5 sm:p-3 rounded-lg sm:rounded-xl flex items-center gap-1 sm:gap-2 shadow-2xs">
                <div className="p-1 sm:p-2 bg-emerald-50 text-emerald-600 rounded-md sm:rounded-lg shrink-0">
                  <CheckCircle2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </div>
                <div className="min-w-0">
                  <span className="text-[8px] sm:text-[9px] text-slate-400 font-extrabold uppercase tracking-wider block truncate">Valid</span>
                  <span className="text-xs sm:text-base font-black text-emerald-700 leading-none">{stats.passed}</span>
                </div>
              </div>

              {/* 3. TOTAL */}
              <div className="bg-white border border-slate-200/85 p-1.5 sm:p-3 rounded-lg sm:rounded-xl flex items-center gap-1 sm:gap-2 shadow-2xs">
                <div className="p-1 sm:p-2 bg-indigo-50 text-indigo-600 rounded-md sm:rounded-lg shrink-0">
                  <Layers className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </div>
                <div className="min-w-0">
                  <span className="text-[8px] sm:text-[9px] text-slate-400 font-extrabold uppercase tracking-wider block truncate">Total</span>
                  <span className="text-xs sm:text-base font-black text-indigo-750 leading-none">{stats.total}</span>
                </div>
              </div>

              {/* 4. STATUS */}
              <div className="bg-white border border-slate-200/85 p-1.5 sm:p-3 rounded-lg sm:rounded-xl flex items-center gap-1 sm:gap-2 shadow-2xs">
                <div className="p-1 sm:p-2 bg-purple-50 text-purple-600 rounded-md sm:rounded-lg shrink-0">
                  <Gauge className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </div>
                <div className="min-w-0">
                  <span className="text-[8px] sm:text-[9px] text-slate-400 font-extrabold uppercase tracking-wider block truncate">Status</span>
                  <span className="text-[9px] sm:text-xs font-bold text-purple-800 leading-none truncate block">Y:{stats.yStatus} | N:{stats.nStatus}</span>
                </div>
              </div>

            </div>
          )}

          {/* DYNAMIC REPORT VIEWER TABLE */}
          {stats.total > 0 && (
            <div className="bg-white border border-slate-200/80 rounded-2xl shadow-xs overflow-hidden">
              
              {/* RENDERED DATA GRID */}
              <div className="w-full overflow-x-auto sm:overflow-visible">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-100/90 border-b border-slate-200 text-[9px] sm:text-[10px] font-extrabold text-slate-600 uppercase tracking-wider sticky top-0 z-10 backdrop-blur-md">
                      <th className="py-2 sm:py-3 px-1 sm:px-3 w-7 sm:w-14 text-center font-extrabold">
                        NO
                      </th>
                      <th className="py-2 sm:py-3 px-1 sm:px-3 w-16 sm:w-36 font-extrabold">
                        <span className="hidden sm:inline">STANDAR LEBAR</span>
                        <span className="sm:hidden">STD LBR</span>
                      </th>
                      <th className="py-2 sm:py-3 px-1 sm:px-3 w-16 sm:w-36 font-extrabold">
                        <span className="hidden sm:inline">STANDAR TEBAL</span>
                        <span className="sm:hidden">STD TBL</span>
                      </th>
                      <th className="py-2 sm:py-3 px-1 sm:px-3 w-10 sm:w-20 text-center font-extrabold">
                        <span className="hidden sm:inline">STATUS</span>
                        <span className="sm:hidden">STS</span>
                      </th>
                      <th className="py-2 sm:py-3 px-1.5 sm:px-4 font-extrabold">
                        <span className="hidden sm:inline">PENGUKURAN AKTUAL</span>
                        <span className="sm:hidden">AKTUAL</span>
                      </th>
                      <th className="py-2 sm:py-3 px-1.5 sm:px-4 w-20 sm:w-56 text-center font-extrabold relative" id="spec-header-keterangan-filter">
                        <div className="flex items-center justify-center gap-1 sm:gap-1.5">
                          <span className="hidden sm:inline">KETERANGAN</span>
                          <span className="sm:hidden">KET</span>
                          <button
                            type="button"
                            onClick={() => setSpecFilterOpen(!specFilterOpen)}
                            className={`p-0.5 sm:p-1 rounded-md transition-all cursor-pointer ${
                              filterMode !== 'all'
                                ? 'bg-indigo-600 text-white shadow-2xs'
                                : 'hover:bg-slate-200/80 text-slate-500'
                            }`}
                            title="Filter baris tabel spesifikasi"
                          >
                            <Filter className="h-2.5 w-2.5 sm:h-3.5 sm:w-3.5" />
                          </button>
                        </div>

                        {/* Filter Dropdown Popover */}
                        {specFilterOpen && (
                          <div
                            ref={specFilterRef}
                            className="absolute right-1 top-full mt-1.5 w-48 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 z-50 text-left normal-case"
                          >
                            <div className="px-3 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 mb-1">
                              Filter Keterangan
                            </div>
                            
                            {/* Option 1: SEMUA */}
                            <button
                              type="button"
                              onClick={() => {
                                setFilterMode('all');
                                setSpecFilterOpen(false);
                              }}
                              className={`w-full px-3 py-1.5 text-xs flex items-center justify-between font-bold cursor-pointer transition-colors ${
                                filterMode === 'all'
                                  ? 'bg-indigo-50 text-indigo-700 font-extrabold'
                                  : 'text-slate-700 hover:bg-slate-50'
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                <span className="h-2 w-2 rounded-full bg-slate-400"></span>
                                <span>SEMUA</span>
                              </div>
                              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                                {stats.total}
                              </span>
                            </button>

                            {/* Option 2: ERROR */}
                            <button
                              type="button"
                              onClick={() => {
                                setFilterMode('errors');
                                setSpecFilterOpen(false);
                              }}
                              className={`w-full px-3 py-1.5 text-xs flex items-center justify-between font-bold cursor-pointer transition-colors ${
                                filterMode === 'errors'
                                  ? 'bg-rose-50 text-rose-700 font-extrabold'
                                  : 'text-slate-700 hover:bg-slate-50'
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                <span className="h-2 w-2 rounded-full bg-rose-500"></span>
                                <span>ERROR</span>
                              </div>
                              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-rose-100 text-rose-700">
                                {stats.failed}
                              </span>
                            </button>

                            {/* Option 3: VALID */}
                            <button
                              type="button"
                              onClick={() => {
                                setFilterMode('valid');
                                setSpecFilterOpen(false);
                              }}
                              className={`w-full px-3 py-1.5 text-xs flex items-center justify-between font-bold cursor-pointer transition-colors ${
                                filterMode === 'valid'
                                  ? 'bg-emerald-50 text-emerald-700 font-extrabold'
                                  : 'text-slate-700 hover:bg-slate-50'
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
                                <span>VALID</span>
                              </div>
                              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700">
                                {stats.passed}
                              </span>
                            </button>

                            {/* Option 4: STATUS Y */}
                            <button
                              type="button"
                              onClick={() => {
                                setFilterMode('y_status');
                                setSpecFilterOpen(false);
                              }}
                              className={`w-full px-3 py-1.5 text-xs flex items-center justify-between font-bold cursor-pointer transition-colors ${
                                filterMode === 'y_status'
                                  ? 'bg-purple-50 text-purple-700 font-extrabold'
                                  : 'text-slate-700 hover:bg-slate-50'
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                <span className="h-2 w-2 rounded-full bg-purple-500"></span>
                                <span>STATUS Y</span>
                              </div>
                              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-purple-100 text-purple-700">
                                {stats.yStatus}
                              </span>
                            </button>

                            {/* Option 5: STATUS N */}
                            <button
                              type="button"
                              onClick={() => {
                                setFilterMode('n_status');
                                setSpecFilterOpen(false);
                              }}
                              className={`w-full px-3 py-1.5 text-xs flex items-center justify-between font-bold cursor-pointer transition-colors ${
                                filterMode === 'n_status'
                                  ? 'bg-slate-200 text-slate-800 font-extrabold'
                                  : 'text-slate-700 hover:bg-slate-50'
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                <span className="h-2 w-2 rounded-full bg-slate-500"></span>
                                <span>STATUS N</span>
                              </div>
                              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-200 text-slate-700">
                                {stats.nStatus}
                              </span>
                            </button>
                          </div>
                        )}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white font-medium">
                    {filteredRows.map((row, rIdx) => {
                      if (row.isHeader) {
                        return (
                          <tr key={`row-header-${rIdx}`} className="bg-slate-50/50">
                            <td colSpan={6} className="py-2 px-2 sm:px-3 text-[8px] sm:text-[10px] font-bold text-slate-400 uppercase tracking-wide italic select-none truncate">
                              [Baris Header / Keterangan diabaikan] &rarr; <code className="font-mono text-slate-500 text-[8px] sm:text-[10px]">{row.raw.substring(0, 45)}...</code>
                            </td>
                          </tr>
                        );
                      }

                      return (
                        <tr 
                          key={`row-data-${row.lineIndex}`}
                          className={`hover:bg-slate-50/70 transition-colors text-[9px] sm:text-xs leading-relaxed ${
                            row.isValid ? 'bg-white' : 'bg-rose-50/15'
                          }`}
                        >
                          {/* Row Index */}
                          <td className="py-2 sm:py-3.5 px-1 sm:px-3 text-center font-mono font-bold text-slate-400 text-[9px] sm:text-xs">
                            {row.lineIndex + 1}
                          </td>

                          {/* Target Width */}
                          <td className="py-2 sm:py-3.5 px-1 sm:px-3">
                            <div className="flex items-center gap-1 min-w-0">
                              <span className="font-mono text-[9px] sm:text-xs font-bold text-slate-900 bg-slate-100 sm:px-2.5 sm:py-1 px-1 py-0.5 rounded sm:rounded-lg border border-slate-200 truncate">
                                {row.targetWidthStr}
                              </span>
                              {!/^\d{4}$/.test(row.targetWidthStr) && (
                                <AlertTriangle className="h-3 w-3 sm:h-4 sm:w-4 text-rose-500 shrink-0" title="Kelebaran harus berupa 4 digit" />
                              )}
                            </div>
                          </td>

                          {/* Target Thickness */}
                          <td className="py-2 sm:py-3.5 px-1 sm:px-3">
                            <div className="flex items-center gap-1 min-w-0">
                              <span className="font-mono text-[9px] sm:text-xs font-bold text-slate-900 bg-slate-100 sm:px-2.5 sm:py-1 px-1 py-0.5 rounded sm:rounded-lg border border-slate-200 truncate">
                                {row.targetThicknessStr}
                              </span>
                              {!/^\d{1,2}\.\d{2}$/.test(row.targetThicknessStr.trim()) && (
                                <AlertTriangle className="h-3 w-3 sm:h-4 sm:w-4 text-rose-500 shrink-0" title="Pengecekan ketebalan wajib menggunakan tanda titik desimal (.)" />
                              )}
                            </div>
                          </td>

                          {/* Status */}
                          <td className="py-2 sm:py-3.5 px-1 sm:px-3 text-center">
                            <span className={`px-1.5 sm:px-2.5 py-0.5 sm:py-1 rounded-full font-mono text-[8px] sm:text-[11px] font-extrabold tracking-wider uppercase inline-block border ${
                              row.status === 'Y'
                                ? 'bg-purple-50 text-purple-700 border-purple-200'
                                : 'bg-slate-100 text-slate-500 border-slate-200'
                            }`}>
                              {row.status}
                            </span>
                          </td>

                          {/* Actual Measurements */}
                          <td className="py-2 sm:py-3.5 px-1.5 sm:px-4">
                            {row.status === 'Y' ? (
                              <div className="flex flex-col gap-1">
                                <div className="flex items-center gap-1 flex-wrap">
                                  <span className="text-[8px] sm:text-[10px] text-slate-400 font-bold uppercase mr-0.5">T:</span>
                                  {row.actualThicknesses.map((val, tIdx) => {
                                    const diff = val - row.targetThickness;
                                    const outOfRange = Math.abs(diff) > thicknessTolerance;
                                    return (
                                      <span 
                                        key={`thk-${tIdx}`}
                                        className={`font-mono text-[8px] sm:text-[11px] font-bold px-1 sm:px-2 py-0.2 sm:py-0.5 rounded sm:rounded-md border ${
                                          outOfRange 
                                            ? 'bg-rose-50 text-rose-700 border-rose-200 animate-pulse' 
                                            : 'bg-emerald-50 text-emerald-800 border-emerald-100'
                                        }`}
                                      >
                                        {val.toFixed(2)}
                                      </span>
                                    );
                                  })}
                                  {!row.actualThicknessStr.trim() && (
                                    <span className="text-rose-600 font-bold italic text-[8px] sm:text-[10px]">[Thk Kosong]</span>
                                  )}
                                </div>

                                <div className="flex items-center gap-1 flex-wrap">
                                  <span className="text-[8px] sm:text-[10px] text-slate-400 font-bold uppercase mr-0.5">L:</span>
                                  {row.actualWidths.map((val, wIdx) => {
                                    const outOfRange = val < (row.targetWidth - 1) || val > (row.targetWidth + widthMinOffset);
                                    return (
                                      <span 
                                        key={`wd-${wIdx}`}
                                        className={`font-mono text-[8px] sm:text-[11px] font-bold px-1 sm:px-2 py-0.2 sm:py-0.5 rounded sm:rounded-md border ${
                                          outOfRange 
                                            ? 'bg-rose-50 text-rose-700 border-rose-200 animate-pulse' 
                                            : 'bg-emerald-50 text-emerald-800 border-emerald-100'
                                        }`}
                                      >
                                        {val}
                                      </span>
                                    );
                                  })}
                                  {!row.actualWidthStr.trim() && (
                                    <span className="text-rose-600 font-bold italic text-[8px] sm:text-[10px]">[Lbr Kosong]</span>
                                  )}
                                </div>
                              </div>
                            ) : (
                              <span className="text-slate-400 italic text-[8px] sm:text-[11px]">N/A</span>
                            )}
                          </td>

                          {/* Line Status Badge and Detailed Tooltip */}
                          <td className="py-2 sm:py-3.5 px-1.5 sm:px-4">
                            <div className="flex flex-col gap-1 items-start sm:items-center">
                              <div className="flex items-center gap-1">
                                {row.isValid ? (
                                  <span className="text-[8px] sm:text-[11px] text-emerald-700 font-extrabold flex items-center gap-1 bg-emerald-50 border border-emerald-250 px-1.5 sm:px-2.5 py-0.5 sm:py-1 rounded-full select-none">
                                    <Check className="h-2.5 w-2.5 sm:h-3.5 sm:w-3.5" />
                                    <span>VALID</span>
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => toggleRowExpanded(row.lineIndex)}
                                    className="text-[8px] sm:text-[11px] text-rose-700 hover:text-white font-extrabold flex items-center gap-1 bg-rose-50 hover:bg-rose-600 border border-rose-250 hover:border-rose-600 px-1.5 sm:px-2.5 py-0.5 sm:py-1 rounded-full shadow-3xs cursor-pointer transition-all select-none active:scale-95"
                                    title="Klik untuk melihat rincian error"
                                  >
                                    <XCircle className="h-2.5 w-2.5 sm:h-3.5 sm:w-3.5 shrink-0" />
                                    <span>ERROR</span>
                                    {expandedErrorRows[row.lineIndex] ? (
                                      <ChevronUp className="h-2.5 w-2.5 sm:h-3.5 sm:w-3.5 shrink-0 ml-0.5" />
                                    ) : (
                                      <ChevronDown className="h-2.5 w-2.5 sm:h-3.5 sm:w-3.5 shrink-0 ml-0.5" />
                                    )}
                                  </button>
                                )}
                              </div>
                              
                              {/* Error list - only shown if row has errors/warnings and is expanded */}
                              {!row.isValid && expandedErrorRows[row.lineIndex] && (
                                <div className="mt-1.5 bg-rose-50/80 p-2 sm:p-2.5 rounded-lg border border-rose-200/80 max-w-xs sm:max-w-md break-words text-left">
                                  {row.errors.map((err, errIdx) => (
                                    <p key={`err-${errIdx}`} className="text-[8px] sm:text-[11px] text-rose-700 font-bold leading-tight mt-0.5 break-words">
                                      &bull; {err}
                                    </p>
                                  ))}
                                  {row.warnings.map((warn, warnIdx) => (
                                    <p key={`warn-${warnIdx}`} className="text-[8px] sm:text-[11px] text-amber-700 font-bold leading-tight mt-0.5 break-words">
                                      &bull; {warn}
                                    </p>
                                  ))}
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {filteredRows.filter(r => !r.isHeader).length === 0 && (
                <div className="text-center py-12 text-slate-400 text-xs font-semibold">
                  Tidak ada baris data yang cocok dengan kriteria filter "{filterMode}".
                </div>
              )}

            </div>
          )}

        </div>
      </div>
  );
}
