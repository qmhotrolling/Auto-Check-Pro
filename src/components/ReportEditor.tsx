/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useRef, useEffect } from 'react';
import { 
  ShieldAlert, 
  CheckCircle2, 
  AlertTriangle, 
  Clipboard, 
  Check, 
  Sparkles, 
  Edit3, 
  Info,
  Layers,
  FileText,
  RotateCcw,
  Trash2,
  ClipboardPaste,
  Undo,
  Redo,
  XCircle,
  ChevronDown,
  ChevronUp,
  Table as TableIcon,
  Filter,
  Wand2,
  HelpCircle,
  Copy,
  ArrowUp
} from 'lucide-react';
import { 
  ParsedEntry, 
  ParsedReportRow,
  ParsedTableReport,
  parseTableReport,
  autoFixEntry, 
  autoFixFullReport,
  autoFixExcelTableStructure,
  STANDS_DICT, 
  DEFECTS_DICT, 
  POSITIONS_DICT, 
  DETAILS_DICT, 
  LEVELS_DICT 
} from '../utils/parser';
import { copyTextToClipboard } from '../utils/clipboard';

export const generateRandomLog = () => {
  // Diverse valid templates directly taken from all categories in Kamus Referensi (Cacat Tepi, Permukaan, S03/S04, ZQ, BD/PZ/PK, CC, dll.)
  const validTemplates = [
    // CACAT TEPI (DS, OS, B)
    "1\tR02-1\tR02-1 DS T1M H , R20-4 DA 001584 M , R62 TC ZJ M",
    "1\tR02-1\tR02-1 B ZJ M , R20-4 DA 001732 M , R62 TC ZJ M",
    "1\tR04\tR04 DS T2M H , R20-4 DA 001781 M , R62 TC ZJ M",
    "1\tR05\tR05 DS W4Q 100MM ZL , R20-4 DA 001584 M , R02-1 B ZJ M",
    "1\tR05\tR05 DS T3Q 70MM M , R20-4 DA 001868 M , R62 TC ZJ M",
    "1\tR05\tR05 OS T4Q 100MM H YCL , R20-4 DA 001870 M , R62 TC ZJ M",
    "1\tCC\tCC B W20Q 30MM , R20-4 DA 001582 M , R62 TC ZJ M",
    "1\tR06\tR06 OS W4Q H , R20-4 DA 001868 M , R62 TC ZJ M",
    "1\tR30\tR30 DS T1M H , R20-4 DA 001782 M , R62 TC ZJ M",
    "1\tR31\tR31 DS T1M H , R20-4 DA 001582 M , R62 TC ZJ M",
    "1\tR32\tR32 OS W4Q H , R20-4 DA 001731 M , R62 TC ZJ M",
    "1\tR59\tR59 CJX JEJ , R20-4 DA 001781 M , R62 TC ZJ M",
    "1\tS11\tS11 DS 005005 H/SD20MM , R20-4 DA 001868 M , R62 TC ZJ M",

    // CACAT PERMUKAAN & KHUSUS
    "1\tR01-3\tR01-3 DA 001080 BD , R20-4 DA 001584 M , R62 TC ZJ M",
    "1\tR01-1\tR01-1 DA 001050 M/PZ10MM , R20-4 DA 001731 M , R62 TC ZJ M",
    "1\tR03-3\tR03-3 DA 001030 M/PH0.05-0.08MM , R20-4 DA 001782 M , R62 TC ZJ M",
    "1\tR03-1\tR03-1 DA 002040 M/PB0.05MM , R20-4 DA 001868 M , R62 TC ZJ M",
    "1\tR08\tR08 W1Q H , R20-4 DA 001582 M , R62 TC ZJ M",
    "1\tR09\tR09 DA W3M H , R20-4 DA 001732 M , R62 TC ZJ M",
    "1\tR10\tR10 DA W8Q H ZL , R20-4 DA 001781 M , R62 TC ZJ M",
    "1\tR10\tR10 DA W8M H YQC , R20-4 DA 001868 M , R62 TC ZJ M",
    "1\tR11\tR11 DA 002100 H/JD , R20-4 DA 001868 M , R62 TC ZJ M",
    "1\tR13\tR13 BO ZQ1940MM L/JB390MM , R20-4 DA 001584 M , R62 TC ZJ M",
    "1\tR13-1\tR13-1 BO 001234 H/ZQ2200MM , R20-4 DA 001731 M , R62 TC ZJ M",
    "2\tR13-1\tR13-1 BO ZQ2030MM H JEJ , R20-4 DA 001868 M , R62 TC ZJ M",
    "1\tR18-1\tR18-1 TO 001001 M/2C/JB10MM/JYQC , R20-4 DA 001782 M , R62 TC ZJ M",
    "1\tR18\tR18 TO 001001 M/K20MM , R20-4 DA 001582 M , R62 TC ZJ M",
    "2\tR18\tR18 TC 075075 H/K50MM JEJ , R20-4 DA 001582 M , R02-1 B ZJ M , R62 TC ZJ M , R05 DS T/W3Q 130MM YCL",
    "1\tR20-2\tR20-2 DA 003050 H/JD , R20-4 DA 001584 M , R62 TC ZJ M",
    "1\tR20-2\tR20-2 TO 399401 M , R20-4 DA 001868 M , R62 TC ZJ M",
    "1\tR20-4\tR20-4 DA 001732 M , R02-1 B ZJ M , R62 TC ZJ M",
    "1\tR23\tR23 DA 001005 M/ZQ1900MM , R20-4 DA 001781 M , R62 TC ZJ M",
    "1\tR23\tR23 DA 001005 M/JD , R20-4 DA 001731 M , R62 TC ZJ M",
    "1\tR33\tR33 DA 002003 H , R20-4 DA 001582 M , R62 TC ZJ M",
    "1\tR36\tR36 DD 010020 M , R20-4 DA 001782 M , R62 TC ZJ M",
    "1\tR37\tR37 DA 010020 M , R20-4 DA 001868 M , R62 TC ZJ M",
    "1\tR50\tR50-2(X):-10 , R20-4 DA 001731 M , R62 TC ZJ M",
    "1\tR51\tR51 DA 004045 M/JD , R20-4 DA 001584 M , R62 TC ZJ M",
    "1\tR52\tR52 TO 005005 H/JYQC , R20-4 DA 001781 M , R62 TC ZJ M",
    "1\tR52\tR52 TO T1M H , R20-4 DA 001584 M , R02-1 B ZJ M , R62 TC ZJ M",
    "1\tR52\tR52 TO 004004 H , R20-4 DA 001731 M , R62 TC ZJ M",
    "1\tR62\tR62 TC ZJ M , R20-4 DA 001782 M , R02-1 B ZJ M",
    "2\tF16-2\tF16-2 DA 013140 H/PZ0-1MM JEJ 修磨坯，板坯厚度215MM，板坯宽度1548MM , R20-4 DA 001868 M",
    "1\tF18\tF18 DA 012015 M/PZ10MM , R20-4 DA 001731 M , R62 TC ZJ M",
    "2\tS03-2\tS03-2 TC 123126 S/3.1M/K20MM JEJ , R20-4 DA 001868 M , R62 TC ZJ M",
    "3\tR52\tR52 TC 020020 H/K20MM CJX JEJ , S03-2 TC 123126 S/3.2M/K30MM JEJ , R20-4 DA 001868 M , R62 TC ZJ M",
    "3\tS04\tS04 TD 123124 S/1.1M/K30MM JEJ , S03-2 TC 123126 S/3.1M/K20MM JEJ , R20-4 DA 001868 M",
    "1\tS03-2\tS03-2 TO 332333 H/1M/K20MM , R20-4 DA 001782 M , R20-2 TC 328329 M , R02-1 B ZJ M , R62 TC ZJ M",
    "1\tS03-2\tS03-2 BO 357358 H/1M/K20MM , S04 BC 828828 H/0.4M/K10MM , R20-4 DA 001868 M , R62 TC ZJ M",
    "1\tS03-2\tS03-2 BO 227229 H/2.5M/K10MM , S04 TO 613613 M/0.4M/K10MM , R20-4 DA 001870 M , R62 TC ZJ M",
    "2\tS03-1\tS03-1 TC 123143 L/20C/0.3-2.5M/K8-20MM JEJ , R20-4 DA 001584 M , R62 TC ZJ M",
    "2\tS04\tS04 TD 123124 S/1.1M/K30MM JEJ , R20-4 DA 001731 M , R62 TC ZJ M",
    "1\tS04\tS04 BO 800800 H/0.3M/K20MM , R20-4 DA 001868 M , R02-1 B ZJ M , R62 TC ZJ M",
    "2\tS04\tS04 BO 800800 H/0.3M/K50MM JEJ , R20-4 DA 001868 M , R02-1 B ZJ M",
    "1\tS06\tS06 TC 001002 M , R20-4 DA 001782 M , R62 TC ZJ M",
    "1\tD03\tD03 DA 001002 M/JD , R20-4 DA 001582 M , R62 TC ZJ M",
    "1\tD21\tD21 DA 005055 M/JD , R20-4 DA 001732 M , R62 TC ZJ M",
    "1\tD38\tD38 DA 005055 M/JD , R20-4 DA 001868 M , R62 TC ZJ M"
  ];

  // Diverse realistic error templates violating specific rules from Kamus Referensi
  const errorTemplates = [
    "1\tR19\tR19 DA 012015 M/H , R20-4 DA 001870 M , R62 TC ZJ M", // R19 aturan penulisan belum dikeluarkan (otomatis error)
    "1\tR25\tR25 DA 004050 M/H , R20-4 DA 001868 M , R62 TC ZJ M", // R25 aturan penulisan belum dikeluarkan (otomatis error)
    "1\tR57\tR57 DA 010010 M/H , R20-4 DA 001868 M , R62 TC ZJ M", // R57 aturan penulisan belum dikeluarkan (otomatis error)
    "1\tR58\tR58 B T1M H , R20-4 DA 001868 M , R62 TC ZJ M", // R58 aturan penulisan belum dikeluarkan (otomatis error)
    "1\tR60\tR60 OS T1M H , R20-4 DA 001584 M , R62 TC ZJ M", // R60 aturan penulisan belum dikeluarkan (otomatis error)
    "1\tR61\tR61 BO 800800 H , R20-4 DA 001868 M , R62 TC ZJ M", // R61 wajib panjang M dan lebar K...MM (mengikuti S04)
    "1\tR52\tR52 TO 004004 H/1.5M , R20-4 DA 001731 M , R62 TC ZJ M", // R52 dilarang panjang meter M
    "1\tR18\tR18 TO 001001 M/2M , R20-4 DA 001781 M , R62 TC ZJ M", // R18 dilarang panjang meter M
    "1\tR02\tR02 DA 001005 H , R20-4 DA 001584 M , R62 TC ZJ M", // R02 cacat tepi dilarang DA & dilarang 6-digit
    "1\tR06\tR06 DS 004008 M , R20-4 DA 001868 M , R62 TC ZJ M", // R06 cacat tepi dilarang 6-digit
    "1\tS03-2\tS03-2 DA 332333 H/1M/K20MM , R20-4 DA 001782 M , R62 TC ZJ M", // S03-2 dilarang DA (wajib TC/TD/TO/TA/BC/BO/BD/BA)
    "1\tS03-2\tS03-2 BO 227229 H/2.5M/K10MM JEJ , R20-4 DA 001868 M , R62 TC ZJ M", // S03-2 JEJ dilarang jika bukan turun tingkat
    "1\tS03-2\tS03-2 TC 123126 S/1.5M/K20MM , R20-4 DA 001868 M , R62 TC ZJ M", // S03-2 panjang <=3m dilarang tingkat S
    "1\tS04\tS04 BO 800800 H , R20-4 DA 001868 M , R62 TC ZJ M", // S04 wajib panjang M dan lebar K...MM
    "1\tS11\tS11 DA 005005 H/SD20MM , R20-4 DA 001868 M , R62 TC ZJ M", // S11 cacat tepi wajib lokasi DS/OS/B
    "1\tR13\tR13 BO 001234 H/ZQ220MM , R20-4 DA 001731 M , R62 TC ZJ M", // ZQ pada R13 wajib tepat 4 digit MM
    "1\tCC\tCC B W20Q 30MM H , R20-4 DA 001582 M , R62 TC ZJ M", // CC dilarang menyertakan tingkat cacat
    "1\tR36\tR36 DA 010020 M/H , R20-4 DA 001782 M , R62 TC ZJ M", // R36 gelombang tepi wajib lokasi DD/DO/DB
    "1\tR37\tR37 DD 010020 M/H , R20-4 DA 001868 M , R62 TC ZJ M", // R37 gelombang tengah wajib lokasi DA/DC
    "1\tR03\tR03 DA 001030 M/PH0.08-0.05MM , R20-4 DA 001782 M , R62 TC ZJ M", // Rentang tebal harus terkecil ke terbesar
    "1\tF16-2\tF16-2 DA 013140 H/PZ0-1MM , R20-4 DA 001868 M", // F16 wajib JEJ & keterangan Mandarin
    "1\tR05\tR05 DS W4Q , R20-4 DA 001584 M", // R05 wajib ada ukuran MM & ZL/YCL/tingkat
    "2\tR18\tS04 BO 800800 H/0.3M/K20MM , R20-4 DA 001868 M", // Kolom kode cacat tidak sesuai entri utama
    "1\tS03-2\tS03-2 BO 357358 H/K20MM , R20-4 DA 001868 M", // S03 wajib panjang ...M
    "1\tR52\tTO 004004 H , R20-4 DA 001731 M , R62 TC ZJ M", // Hilang kode cacat di entri pertama
    "3\tR52\tR52 TC 020020 H/K20MM CJX JEJ , S03-2 TC 123126 S/3.2M/K30MM , R20-4 DA 001868 M", // Tingkat 3 wajib memiliki 2 JEJ
    "1\tR188\tR188 TO 001001 M , R20-4 DA 001781 M , R62 TC ZJ M", // Kode cacat tidak valid
    "1\tR20-4\tR20-4 DA 00173 M , R62 TC ZJ M", // Meteran tidak valid (hanya 5 digit)
    "1\tR52\tR52 TO 004004 H , R20-4 DA 001731 M R62 TC ZJ M" // Hilang tanda koma pemisah entri
  ];

  const numValid = 4 + Math.floor(Math.random() * 3);
  const numError = 2 + Math.floor(Math.random() * 2);

  const shuffledValid = [...validTemplates].sort(() => 0.5 - Math.random()).slice(0, numValid);
  const shuffledError = [...errorTemplates].sort(() => 0.5 - Math.random()).slice(0, numError);

  const combined = [...shuffledValid, ...shuffledError].sort(() => 0.5 - Math.random());

  return `TINGKAT\tKODE CACAT\tKETERANGAN\n` + combined.join('\n');
};

interface ReportEditorProps {
  rawText: string;
  onChange: (text: string) => void;
  parsedEntries: ParsedEntry[];
  tableReport?: ParsedTableReport;
  isYwi?: boolean;
  onToggleYwi: () => void;
}

export default function ReportEditor({ 
  rawText, 
  onChange, 
  parsedEntries, 
  tableReport: externalTableReport,
  isYwi = false, 
  onToggleYwi 
}: ReportEditorProps) {
  const [selectedEntryId, setSelectedEntryId] = useState<string | null>(null);
  const [selectedRowId, setSelectedRowId] = useState<string | null>(null);
  const [highlightedRowId, setHighlightedRowId] = useState<string | null>(null);
  const [highlightedEntryId, setHighlightedEntryId] = useState<string | null>(null);
  const highlightTimeoutRef = useRef<any>(null);
  const [copied, setCopied] = useState(false);
  const [inspectorCopied, setInspectorCopied] = useState(false);
  const [copiedRowId, setCopiedRowId] = useState<string | null>(null);
  const [copiedEntryId, setCopiedEntryId] = useState<string | null>(null);
  const [errorsMinimized, setErrorsMinimized] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'all' | 'valid' | 'error'>('all');
  const [statusFilterOpen, setStatusFilterOpen] = useState<boolean>(false);
  const statusFilterRef = useRef<HTMLDivElement>(null);
  const [expandedErrorRows, setExpandedErrorRows] = useState<Record<string, boolean>>({});

  const toggleRowErrorExpanded = (rowId: string) => {
    setExpandedErrorRows(prev => ({
      ...prev,
      [rowId]: !prev[rowId]
    }));
  };
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const errorSummaryRef = useRef<HTMLDivElement>(null);

  const handleScrollToErrorSummary = () => {
    if (errorSummaryRef.current) {
      errorSummaryRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setErrorsMinimized(false);
    } else {
      const el = document.getElementById('error-summary-section') || document.getElementById('table-view-section') || document.getElementById('report-input-section');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  // Close filter dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (statusFilterRef.current && !statusFilterRef.current.contains(e.target as Node)) {
        setStatusFilterOpen(false);
      }
    };
    if (statusFilterOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [statusFilterOpen]);

  // Compute local table report if not passed from parent
  const tableReport = useMemo<ParsedTableReport>(() => {
    if (externalTableReport) return externalTableReport;
    return parseTableReport(rawText, isYwi);
  }, [externalTableReport, rawText, isYwi]);

  const dataRows = useMemo(() => {
    return tableReport.rows.filter(r => !r.isHeader);
  }, [tableReport]);

  const totalRows = dataRows.length;
  const validRowsCount = tableReport.validRowsCount;
  const invalidRowsCount = tableReport.invalidRowsCount;
  const totalEntries = tableReport.totalEntriesCount;
  const invalidEntriesCount = tableReport.invalidEntriesCount;

  // Filtered rows based on statusFilter
  const displayedRows = useMemo(() => {
    if (statusFilter === 'valid') return dataRows.filter(r => r.isValid);
    if (statusFilter === 'error') return dataRows.filter(r => !r.isValid);
    return dataRows;
  }, [dataRows, statusFilter]);

  // Selected row & entry logic
  const selectedRow = useMemo(() => {
    if (!selectedRowId && !selectedEntryId) return null;
    if (selectedRowId) {
      return dataRows.find(r => r.id === selectedRowId) || null;
    }
    if (selectedEntryId) {
      return dataRows.find(r => r.entries.some(e => e.id === selectedEntryId)) || null;
    }
    return null;
  }, [dataRows, selectedRowId, selectedEntryId]);

  const selectedEntry = useMemo(() => {
    if (!selectedEntryId) {
      if (selectedRow && selectedRow.entries.length > 0) {
        return selectedRow.entries[0];
      }
      return null;
    }
    return tableReport.allEntries.find(e => e.id === selectedEntryId) || null;
  }, [tableReport.allEntries, selectedEntryId, selectedRow]);

  const selectedEntryIdx = useMemo(() => {
    if (!selectedEntry) return -1;
    return tableReport.allEntries.findIndex(e => e.id === selectedEntry.id);
  }, [tableReport.allEntries, selectedEntry]);

  // History tracking for undo/redo
  const [history, setHistory] = useState<string[]>([rawText]);
  const [historyIndex, setHistoryIndex] = useState<number>(0);
  const lastPushedText = useRef<string>(rawText);
  const debounceTimer = useRef<any>(null);

  const pushToHistory = (text: string, immediate = false) => {
    if (text === lastPushedText.current) return;

    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
      debounceTimer.current = null;
    }

    const performPush = () => {
      const nextHistory = history.slice(0, historyIndex + 1);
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
      debounceTimer.current = setTimeout(performPush, 800);
    }
  };

  useEffect(() => {
    if (rawText !== lastPushedText.current) {
      const isLargeChange = Math.abs(rawText.length - lastPushedText.current.length) > 10 || rawText === '';
      pushToHistory(rawText, isLargeChange);
    }
  }, [rawText]);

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
      onChange(prevText);
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      const nextIndex = historyIndex + 1;
      const nextText = history[nextIndex];
      lastPushedText.current = nextText;
      setHistoryIndex(nextIndex);
      onChange(nextText);
    }
  };

  const handlePaste = async () => {
    try {
      if (navigator.clipboard && typeof navigator.clipboard.readText === 'function') {
        const text = await navigator.clipboard.readText();
        if (text) {
          onChange(text);
          return;
        }
      }
    } catch (err) {
      console.warn("navigator.clipboard.readText failed:", err);
    }
    // If browser clipboard access is restricted, focus the textarea directly
    if (textareaRef.current) {
      textareaRef.current.focus();
      textareaRef.current.select();
    }
  };

  const handleCopy = async () => {
    await copyTextToClipboard(rawText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getHighlightedTextForRow = (row: ParsedReportRow): string => {
    // 1. If an entry in this row is currently highlighted (e.g. from error navigation/search)
    const highlightedEntry = row.entries.find(e => e.id === highlightedEntryId);
    if (highlightedEntry) return highlightedEntry.raw;

    // 2. If an entry in this row is selected by user click
    const selectedEntryInRow = row.entries.find(e => e.id === selectedEntryId);
    if (selectedEntryInRow) return selectedEntryInRow.raw;

    // 3. If there are invalid entries in this row (highlighted red due to validation errors)
    const invalidEntries = row.entries.filter(e => !e.isValid);
    if (invalidEntries.length > 0) {
      return invalidEntries.length === 1 ? invalidEntries[0].raw : invalidEntries.map(e => e.raw).join(' , ');
    }

    // 4. If row has warning entries
    const warningEntries = row.entries.filter(e => e.warnings.length > 0);
    if (warningEntries.length > 0) {
      return warningEntries.length === 1 ? warningEntries[0].raw : warningEntries.map(e => e.raw).join(' , ');
    }

    // 5. Fallback to primary/first defect entry rather than the whole 3-column row
    if (row.entries.length > 0) {
      return row.entries[0].raw;
    }
    return row.keterangan || '';
  };

  const handleCopyRow = async (row: ParsedReportRow) => {
    const textToCopy = getHighlightedTextForRow(row);
    await copyTextToClipboard(textToCopy);
    setCopiedRowId(row.id);
    setTimeout(() => setCopiedRowId(null), 2000);
  };

  const handleCopySelectedEntry = async () => {
    if (!selectedEntry) return;
    await copyTextToClipboard(selectedEntry.raw);
    setInspectorCopied(true);
    setTimeout(() => setInspectorCopied(false), 2000);
  };

  const handleAutoFixAll = () => {
    const fixed = autoFixFullReport(rawText, isYwi);
    if (fixed) {
      onChange(fixed);
    }
  };

  const handleAutoFixRow = (row: ParsedReportRow) => {
    const fixedKeterangan = row.entries.map(e => autoFixEntry(e.raw, isYwi)).join(' , ');
    let tingkat = row.tingkat || '1';
    const hasJEJ = /\bJEJ\b/i.test(fixedKeterangan);
    if (hasJEJ) {
      tingkat = '2';
    }
    let kodeCacat = row.kodeCacat;
    if (!kodeCacat && row.entries.length > 0 && row.entries[0].standCode) {
      kodeCacat = row.entries[0].standCode;
    } else if (!kodeCacat) {
      kodeCacat = 'R18';
    }

    const fixedLine = `${tingkat}\t${kodeCacat}\t${fixedKeterangan}`;
    
    // Replace the exact line in rawText
    const lines = rawText.split(/\r?\n/);
    if (lines[row.lineIndex] !== undefined) {
      lines[row.lineIndex] = fixedLine;
      onChange(lines.join('\n'));
    }
  };

  const handleApplyQuickFixEntry = (entryId: string, currentRaw: string) => {
    const fixed = autoFixEntry(currentRaw, isYwi);
    
    // Find row and replace entry inside that row
    const targetRow = dataRows.find(r => r.entries.some(e => e.id === entryId));
    if (targetRow) {
      const fixedEntries = targetRow.entries.map(e => (e.id === entryId ? fixed : e.raw));
      const fixedKeterangan = fixedEntries.join(' , ');
      let tingkat = targetRow.tingkat || '1';
      const hasJEJ = /\bJEJ\b/i.test(fixedKeterangan);
      if (hasJEJ) {
        tingkat = '2';
      }
      const kodeCacat = targetRow.kodeCacat || (targetRow.entries[0]?.standCode || 'R18');
      const fixedLine = `${tingkat}\t${kodeCacat}\t${fixedKeterangan}`;

      const lines = rawText.split(/\r?\n/);
      if (lines[targetRow.lineIndex] !== undefined) {
        lines[targetRow.lineIndex] = fixedLine;
        onChange(lines.join('\n'));
      }
    } else {
      // Fallback for single text replace
      const replaced = rawText.replace(currentRaw, fixed);
      onChange(replaced);
    }
  };

  const handleAutofixTableStructure = () => {
    if (!rawText.trim()) return;
    const fixed = autoFixExcelTableStructure(rawText, isYwi);
    onChange(fixed);
  };

  const handleSelectEntry = (entry: ParsedEntry, row: ParsedReportRow) => {
    setSelectedEntryId(entry.id);
    setSelectedRowId(row.id);
  };

  const handleSelectRow = (row: ParsedReportRow) => {
    setSelectedRowId(row.id);
    const firstInvalid = row.entries.find(e => !e.isValid);
    if (firstInvalid) {
      setSelectedEntryId(firstInvalid.id);
    } else if (row.entries.length > 0) {
      setSelectedEntryId(row.entries[0].id);
    } else {
      setSelectedEntryId(null);
    }
  };

  const handleNavigateToRow = (row: ParsedReportRow) => {
    // If the target row was filtered out, reset status filter so it becomes visible
    if ((statusFilter === 'valid' && !row.isValid) || (statusFilter === 'error' && row.isValid)) {
      setStatusFilter('all');
    }
    setSelectedRowId(row.id);
    if (!row.isValid) {
      setExpandedErrorRows(prev => ({ ...prev, [row.id]: true }));
    }
    
    const invalidEntry = row.entries.find(e => !e.isValid);
    if (invalidEntry) {
      setSelectedEntryId(invalidEntry.id);
      setHighlightedEntryId(invalidEntry.id);
    } else if (row.entries.length > 0) {
      setSelectedEntryId(row.entries[0].id);
      setHighlightedEntryId(row.entries[0].id);
    } else {
      setSelectedEntryId(null);
      setHighlightedEntryId(null);
    }

    setHighlightedRowId(row.id);
    if (highlightTimeoutRef.current) {
      clearTimeout(highlightTimeoutRef.current);
    }
    highlightTimeoutRef.current = setTimeout(() => {
      setHighlightedRowId(null);
      setHighlightedEntryId(null);
    }, 4500);

    setTimeout(() => {
      const rowEl = document.getElementById(`table-row-${row.id}`);
      if (rowEl) {
        rowEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 80);
  };

  return (
    <div className="space-y-6">
      {/* 1. COMPACT HERO BANNER */}
      <div className="bg-white border border-slate-200/80 text-slate-900 rounded-2xl p-4 md:p-5 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <h2 className="text-xs sm:text-sm font-display font-extrabold text-slate-800 flex items-center gap-2 tracking-tight uppercase">
            <FileText className="h-4 w-4 text-indigo-500" />
            PENGECEKAN LAPORAN TABEL QM RSS
          </h2>
          <p className="text-xs text-slate-500 max-w-4xl leading-relaxed font-medium">
            Pengecekan pengetikan laporan Quality Management Hot Rolling RSS, memeriksa dan memvalidasi penulisan kode cacat, lokasi, panjang meteran, dan tingkat cacat secara otomatis.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="report-editor-root">
        
        {/* LEFT COLUMN: Input & Table View (7 cols) */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          
          {/* Text Area Card */}
          <div className="bg-white border border-slate-200/85 rounded-2xl shadow-xs p-5 flex flex-col h-fit">
            <div className="flex flex-col gap-3.5 mb-4 pb-3.5 border-b border-slate-100">
              <div className="flex items-center justify-between">
                <div className="text-[11px] font-bold text-slate-400 tracking-widest uppercase flex items-center gap-2">
                  <TableIcon className="h-4 w-4 text-indigo-500" />
                  <span>DRAFT TABEL LAPORAN</span>
                </div>
                
                {/* TOGGLE YWI */}
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={onToggleYwi}
                    className={`relative inline-flex items-center h-6.5 w-15 shrink-0 cursor-pointer rounded-full transition-colors duration-200 ease-in-out focus:outline-none shadow-xs ${
                      isYwi ? 'bg-emerald-600' : 'bg-rose-600'
                    }`}
                    title={isYwi ? 'Pengecekan YWI Aktif (Cacat R18, R52, S04)' : 'Pengecekan YWI Non-Aktif'}
                  >
                    <span
                      className={`absolute left-0.5 top-0.5 h-5.5 w-5.5 transform rounded-full bg-white shadow-md transition-transform duration-200 ease-in-out flex items-center justify-center ${
                        isYwi ? 'translate-x-8.5' : 'translate-x-0'
                      }`}
                    />
                    <span className={`w-full text-[9px] font-extrabold uppercase text-center select-none text-white ${
                      isYwi ? 'pr-5.5 pl-1' : 'pl-5.5 pr-1'
                    }`}>
                      {isYwi ? 'YWI' : 'OFF'}
                    </span>
                  </button>
                </div>
              </div>

              {/* ACTION TOOLBAR BUTTONS */}
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 w-full">
                {/* 1. TEMPLATE */}
                <button
                  type="button"
                  onClick={() => onChange(generateRandomLog())}
                  className="inline-flex items-center justify-center gap-1.5 px-2 py-2.5 bg-indigo-50 hover:bg-indigo-100/80 text-indigo-750 font-bold rounded-xl cursor-pointer text-xs transition-all uppercase w-full shadow-2xs hover:shadow-xs active:scale-[0.98]"
                  title="Klik untuk memuat data template random (kombinasi valid dan error)"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>TEMPLATE</span>
                </button>
  
                {/* 2. COPY */}
                <button
                  type="button"
                  onClick={handleCopy}
                  disabled={!rawText.trim()}
                  className="inline-flex items-center justify-center gap-1.5 px-2 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 hover:border-slate-300 text-slate-700 hover:text-slate-900 font-bold rounded-xl disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer text-xs transition-all uppercase w-full shadow-2xs active:scale-[0.98]"
                  title="Salin seluruh isi tabel ke clipboard"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Clipboard className="h-3.5 w-3.5 text-slate-400" />}
                  <span>{copied ? 'COPIED' : 'COPY'}</span>
                </button>
  
                {/* 3. PASTE */}
                <button
                  type="button"
                  onClick={handlePaste}
                  className="inline-flex items-center justify-center gap-1.5 px-2 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 hover:border-slate-300 text-slate-700 hover:text-slate-900 font-bold rounded-xl cursor-pointer text-xs transition-all uppercase w-full shadow-2xs active:scale-[0.98]"
                  title="Tempel tabel dari clipboard (Excel / Spreadsheet)"
                >
                  <ClipboardPaste className="h-3.5 w-3.5 text-slate-400" />
                  <span>PASTE</span>
                </button>
  
                {/* 4. UNDO */}
                <button
                  type="button"
                  onClick={handleUndo}
                  disabled={historyIndex <= 0}
                  className="inline-flex items-center justify-center gap-1.5 px-2 py-2.5 bg-slate-50 border border-slate-200 hover:bg-slate-100 hover:border-slate-300 text-slate-600 hover:text-slate-800 font-bold rounded-xl disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer text-xs transition-all uppercase w-full active:scale-[0.98]"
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
                  className="inline-flex items-center justify-center gap-1.5 px-2 py-2.5 bg-slate-50 border border-slate-200 hover:bg-slate-100 hover:border-slate-300 text-slate-600 hover:text-slate-800 font-bold rounded-xl disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer text-xs transition-all uppercase w-full active:scale-[0.98]"
                  title="Redo (Maju)"
                >
                  <Redo className="h-3.5 w-3.5 text-slate-400" />
                  <span>REDO</span>
                </button>
  
                {/* 6. RESET */}
                <button
                  type="button"
                  onClick={() => onChange('')}
                  className="inline-flex items-center justify-center gap-1.5 px-2 py-2.5 bg-rose-50 text-rose-700 border border-rose-100 hover:bg-rose-100 hover:text-rose-800 font-bold rounded-xl cursor-pointer text-xs transition-all uppercase w-full active:scale-[0.98]"
                  title="Reset/Hapus semua isi teks"
                >
                  <Trash2 className="h-3.5 w-3.5 text-rose-500" />
                  <span>RESET</span>
                </button>
              </div>
            </div>

            {/* TEXTAREA INPUT */}
            <textarea
              id="report-textarea"
              ref={textareaRef}
              className="w-full h-44 p-3.5 text-xs sm:text-sm font-mono border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/15 focus:border-indigo-500 bg-slate-50/25 text-slate-800 leading-relaxed placeholder-slate-400 transition-all shadow-inner"
              placeholder={"Salin dan tempel tabel laporan di sini (wajib memuat kolom TINGKAT, KODE CACAT, KETERANGAN).\nContoh:\n2\tR18\tR18 TC 075075 H/K50MM JEJ , R20-\n4\tDA\t001582 M, R02-1 B ZJ M, R62 TC ZJ M"}
              value={rawText}
              onChange={(e) => onChange(e.target.value)}
            />

            {/* Development Notice */}
            <div className="flex justify-end mt-1 text-right">
              <span className="text-[10px] sm:text-[11px] text-slate-400/90 italic font-medium">
                *aplikasi ini masih dalam pengembangan, segera informasikan jika menemukan kesalahan
              </span>
            </div>

            {/* Summary Stat Badges */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-3.5 pt-3.5 border-t border-slate-100 text-xs font-bold">
              <div className={`p-2.5 rounded-xl border text-center transition-all flex flex-col items-center justify-center ${
                invalidRowsCount > 0
                  ? 'bg-rose-50 text-rose-700 border-rose-200 font-extrabold animate-pulse'
                  : 'bg-slate-50 text-slate-600 border-slate-200/70'
              }`}>
                <span className="text-[9px] uppercase tracking-wider text-slate-400 font-bold">Baris Error</span>
                <span className="text-sm font-black">{invalidRowsCount}</span>
              </div>

              <div className="p-2.5 rounded-xl border bg-emerald-50 text-emerald-700 border-emerald-100 text-center flex flex-col items-center justify-center">
                <span className="text-[9px] uppercase tracking-wider text-emerald-600/80 font-bold">Baris Valid</span>
                <span className="text-sm font-black">{validRowsCount}</span>
              </div>

              <div className="p-2.5 rounded-xl border bg-slate-50 text-slate-700 border-slate-200 text-center flex flex-col items-center justify-center">
                <span className="text-[9px] uppercase tracking-wider text-slate-400 font-bold">Total Baris</span>
                <span className="text-sm font-black">{totalRows}</span>
              </div>

              <div className="p-2.5 rounded-xl border bg-indigo-50 text-indigo-700 border-indigo-100 text-center flex flex-col items-center justify-center">
                <span className="text-[9px] uppercase tracking-wider text-indigo-500 font-bold">Total Cacat</span>
                <span className="text-sm font-black">{totalEntries}</span>
              </div>
            </div>

            {/* Warning Banner if not a valid 3-column table */}
            {rawText.trim() && !tableReport.isTableFormat && (
              <div className="mt-3.5 p-3.5 bg-amber-50/90 border border-amber-200 rounded-xl text-xs flex flex-col gap-2.5 text-amber-900 shadow-2xs">
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="h-4.5 w-4.5 text-amber-600 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="font-extrabold text-amber-950">Peringatan Format Tabel:</p>
                    <p className="text-[11px] text-amber-800 leading-relaxed font-medium">
                      Teks yang Anda tempelkan belum menggunakan struktur tabel 3 kolom (<strong>TINGKAT</strong>, <strong>KODE CACAT</strong>, dan <strong>KETERANGAN</strong>).
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-amber-200/70 flex items-center justify-center">
                  <button
                    type="button"
                    id="btn-autofix-excel-table"
                    onClick={handleAutofixTableStructure}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg text-xs transition-all shadow-xs cursor-pointer active:scale-[0.98]"
                    title="Otomatis melengkapi kolom Tingkat dan Kode Cacat"
                  >
                    <Wand2 className="h-3.5 w-3.5" />
                    <span>Autofix Tabel Excel</span>
                  </button>
                </div>
              </div>
            )}

            {/* List of Incorrect Format Entries */}
            {invalidRowsCount > 0 && (
              <div 
                ref={errorSummaryRef}
                id="error-summary-section"
                className="mt-4 p-3.5 bg-rose-50/70 border border-rose-100 rounded-xl text-xs space-y-2 scroll-mt-20"
              >
                <div className="font-bold text-rose-800 flex items-center justify-between gap-1.5 uppercase tracking-wider text-[11px]">
                  <div className="flex items-center gap-1.5">
                    <XCircle className="h-4 w-4 text-rose-650 flex-none animate-bounce" />
                    <span>DITEMUKAN {invalidRowsCount} BARIS BERMASALAH</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setErrorsMinimized(!errorsMinimized)}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white border border-rose-200 hover:bg-rose-100 text-rose-800 text-[10px] font-bold uppercase transition-all cursor-pointer select-none focus:outline-none"
                    title={errorsMinimized ? "Tampilkan Semua Error" : "Sembunyikan Detail Error"}
                  >
                    {errorsMinimized ? (
                      <>
                        <span>Tampilkan</span>
                        <ChevronDown className="h-3 w-3" />
                      </>
                    ) : (
                      <>
                        <span>Sembunyikan</span>
                        <ChevronUp className="h-3 w-3" />
                      </>
                    )}
                  </button>
                </div>

                {!errorsMinimized && (
                  <div className="flex flex-col gap-2 divide-y divide-rose-100/65 pl-1 max-h-52 overflow-y-auto scrollbar-thin">
                    {dataRows
                      .filter(r => !r.isValid)
                      .map((row) => {
                        const invalidEntries = row.entries.filter(e => !e.isValid);
                        const displayWriting = invalidEntries.length > 0
                          ? invalidEntries.map(e => e.raw).join(' , ')
                          : (row.keterangan || row.entries.map(e => e.raw).join(' , ') || 'Format bermasalah');

                        return (
                          <div
                            key={row.id}
                            className="pt-2.5 first:pt-0 flex items-center justify-between gap-3 group hover:bg-rose-100/50 p-2 rounded-xl transition-all"
                          >
                            <button
                              type="button"
                              onClick={() => handleNavigateToRow(row)}
                              className="flex-1 text-left flex items-start gap-2.5 cursor-pointer min-w-0"
                              title={`Klik untuk menginspeksi Baris ${row.rowIndex}: ${displayWriting}`}
                            >
                              <span className="w-2 h-2 rounded-full bg-rose-500 group-hover:scale-125 transition-transform shrink-0 mt-1.5" />
                              <div className="flex flex-col min-w-0 gap-0.5">
                                <span className="text-[11px] text-rose-850 font-mono font-bold bg-white/90 border border-rose-200/90 px-2 py-0.5 rounded-md truncate max-w-lg shadow-2xs">
                                  {displayWriting}
                                </span>
                                <span className="text-[10px] text-rose-600 font-semibold pl-0.5">
                                  Baris #{row.rowIndex} (Tingkat {row.tingkat || '-'} / {row.kodeCacat || '-'})
                                </span>
                              </div>
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleNavigateToRow(row);
                              }}
                              className="text-[10px] text-rose-700 hover:text-rose-900 font-mono font-bold bg-white hover:bg-rose-50 active:scale-95 border border-rose-300 hover:border-rose-400 px-3 py-1.5 rounded-lg shadow-2xs shrink-0 cursor-pointer transition-all"
                              title={`Menuju ke Tabel Laporan dan sorot Baris ${row.rowIndex}`}
                            >
                              <span>Lihat</span>
                            </button>
                          </div>
                        );
                      })}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* MAIN VISUALIZATION: TABLE VIEW */}
          <div className="bg-white border border-slate-200/80 rounded-2xl shadow-xs overflow-hidden flex flex-col">
            {/* Header */}
            <div className="bg-slate-50/70 border-b border-slate-200/70 px-3 sm:px-4.5 py-2.5 sm:py-3.5 flex items-center justify-between gap-2 sm:gap-3 flex-wrap">
              <div>
                <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-widest flex items-center gap-1.5 sm:gap-2">
                  <TableIcon className="h-4 w-4 text-indigo-500 shrink-0" />
                  <span>TABEL LAPORAN PENGECEKAN</span>
                </h3>
                <span className="text-[10px] text-slate-500 block mt-0.5 font-medium">
                  Klik nomor baris atau salah satu token cacat untuk melihat anatomi kode dan kamus
                </span>
              </div>

              {statusFilter !== 'all' && (
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <span className="text-[10px] sm:text-[11px] font-semibold text-slate-500">
                    Filter: <span className="font-bold uppercase text-indigo-600">{statusFilter}</span> ({displayedRows.length}/{totalRows})
                  </span>
                  <button
                    type="button"
                    onClick={() => setStatusFilter('all')}
                    className="text-[9px] sm:text-[10px] text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 font-bold px-1.5 sm:px-2 py-0.5 rounded-md cursor-pointer transition-all"
                  >
                    Reset
                  </button>
                </div>
              )}
            </div>

            {/* TABLE VIEW */}
            <div className="overflow-x-auto scrollbar-thin max-h-[580px]">
              {dataRows.length === 0 ? (
                <div className="py-16 text-center text-xs text-slate-400 font-medium space-y-2">
                  <TableIcon className="h-8 w-8 text-slate-300 mx-auto" />
                  <p>Belum ada data tabel terdeteksi.</p>
                  <p className="text-[11px] text-slate-400">Silakan copy tabel dari Excel/spreadsheet lalu paste di draft atas.</p>
                </div>
              ) : displayedRows.length === 0 ? (
                <div className="py-16 text-center text-xs text-slate-500 font-medium space-y-2.5">
                  <Filter className="h-7 w-7 text-slate-300 mx-auto" />
                  <p className="font-semibold text-slate-700">
                    Tidak ada baris dengan status <span className="font-bold uppercase text-indigo-600">{statusFilter}</span>.
                  </p>
                  <button
                    type="button"
                    onClick={() => setStatusFilter('all')}
                    className="text-[11px] text-indigo-600 hover:text-indigo-800 underline font-bold cursor-pointer"
                  >
                    Tampilkan Semua Baris ({totalRows})
                  </button>
                </div>
              ) : (
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-100/80 text-slate-600 uppercase text-[9px] sm:text-[10px] tracking-wider border-b border-slate-200 sticky top-0 z-10 backdrop-blur-md">
                      <th className="py-2 sm:py-2.5 px-1 sm:px-3 font-extrabold w-7 sm:w-12 text-center">NO</th>
                      <th className="py-2 sm:py-2.5 px-1 sm:px-3 font-extrabold w-10 sm:w-24 text-center">
                        <span className="hidden sm:inline">TINGKAT</span>
                        <span className="sm:hidden">TK</span>
                      </th>
                      <th className="py-2 sm:py-2.5 px-1 sm:px-3 font-extrabold w-12 sm:w-28 text-center">
                        <span className="hidden sm:inline">KODE CACAT</span>
                        <span className="sm:hidden">KODE</span>
                      </th>
                      <th className="py-2 sm:py-2.5 px-1.5 sm:px-4 font-extrabold">
                        <span className="hidden sm:inline">KETERANGAN (RINCIAN CACAT)</span>
                        <span className="sm:hidden">KETERANGAN</span>
                      </th>
                      <th className="py-2 sm:py-2.5 px-1 sm:px-3 font-extrabold w-16 sm:w-72 text-center relative">
                        <div className="relative inline-flex items-center justify-center gap-1 sm:gap-1.5" ref={statusFilterRef}>
                          <span className="hidden sm:inline">STATUS</span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setStatusFilterOpen(!statusFilterOpen);
                            }}
                            className={`p-0.5 sm:p-1 rounded-md transition-all cursor-pointer flex items-center gap-0.5 sm:gap-1 ${
                              statusFilter !== 'all' 
                                ? 'bg-indigo-600 text-white shadow-xs ring-1 ring-indigo-400 font-bold' 
                                : 'text-slate-400 hover:text-slate-700 hover:bg-slate-200/60'
                            }`}
                            title="Filter Status (Klik untuk memilih SEMUA / VALID / ERROR)"
                          >
                            <Filter className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                            {statusFilter !== 'all' && (
                              <span className="text-[8px] sm:text-[9px] font-mono uppercase font-bold tracking-tight">
                                {statusFilter}
                              </span>
                            )}
                          </button>

                          {/* Dropdown Popup */}
                          {statusFilterOpen && (
                            <div className="absolute top-full right-0 mt-1.5 w-36 sm:w-44 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 z-30 text-left normal-case">
                              <div className="px-3 py-1 text-[10px] font-extrabold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                                Filter Status
                              </div>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setStatusFilter('all');
                                  setStatusFilterOpen(false);
                                }}
                                className={`w-full px-3 py-2 text-xs font-bold flex items-center justify-between cursor-pointer hover:bg-slate-50 transition-colors ${
                                  statusFilter === 'all' ? 'text-indigo-600 bg-indigo-50/50' : 'text-slate-700'
                                }`}
                              >
                                <div className="flex items-center gap-2">
                                  <span className="w-2 h-2 rounded-full bg-slate-400" />
                                  <span>SEMUA</span>
                                </div>
                                <span className="font-mono text-[10px] text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded-md font-bold">
                                  {totalRows}
                                </span>
                              </button>

                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setStatusFilter('valid');
                                  setStatusFilterOpen(false);
                                }}
                                className={`w-full px-3 py-2 text-xs font-bold flex items-center justify-between cursor-pointer hover:bg-emerald-50/50 transition-colors ${
                                  statusFilter === 'valid' ? 'text-emerald-700 bg-emerald-50' : 'text-slate-700'
                                }`}
                              >
                                <div className="flex items-center gap-2">
                                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                                  <span>VALID</span>
                                </div>
                                <span className="font-mono text-[10px] text-emerald-700 bg-emerald-100/70 px-1.5 py-0.5 rounded-md font-bold">
                                  {validRowsCount}
                                </span>
                              </button>

                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setStatusFilter('error');
                                  setStatusFilterOpen(false);
                                }}
                                className={`w-full px-3 py-2 text-xs font-bold flex items-center justify-between cursor-pointer hover:bg-rose-50/50 transition-colors ${
                                  statusFilter === 'error' ? 'text-rose-700 bg-rose-50' : 'text-slate-700'
                                }`}
                              >
                                <div className="flex items-center gap-2">
                                  <span className="w-2 h-2 rounded-full bg-rose-500" />
                                  <span>ERROR</span>
                                </div>
                                <span className="font-mono text-[10px] text-rose-700 bg-rose-100/70 px-1.5 py-0.5 rounded-md font-bold">
                                  {invalidRowsCount}
                                </span>
                              </button>
                            </div>
                          )}
                        </div>
                      </th>
                      <th className="py-2 sm:py-2.5 px-0.5 sm:px-3 font-extrabold w-7 sm:w-16 text-center text-[9px] sm:text-[10px]">AKSI</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {displayedRows.map((row) => {
                        const isRowSelected = selectedRow?.id === row.id;
                        const isRowHighlighted = highlightedRowId === row.id;
                        const isGrade2 = row.tingkat === '2' || row.tingkat === 'BD';
                        const isGrade1 = row.tingkat === '1';
                        const hasTingkatError = row.errors.some(err => err.toLowerCase().includes('tingkat'));
                        const hasKodeCacatError = row.errors.some(err => err.toLowerCase().includes('kode cacat'));
                        const allRowErrors = [...row.errors, ...row.entries.flatMap(e => e.errors)];

                        return (
                          <tr
                            key={row.id}
                            id={`table-row-${row.id}`}
                            onClick={() => handleSelectRow(row)}
                            className={`transition-all duration-300 cursor-pointer group ${
                              isRowHighlighted
                                ? 'bg-rose-100/90 ring-4 ring-rose-500/80 shadow-md animate-pulse'
                                : isRowSelected
                                  ? 'bg-indigo-50/70 ring-2 ring-indigo-500/20 ring-inset'
                                  : !row.isValid
                                    ? 'bg-rose-50/25 hover:bg-rose-50/40'
                                    : 'hover:bg-indigo-50/30'
                            }`}
                          >
                            {/* NO */}
                            <td className="py-2 sm:py-3 px-1 sm:px-3 text-center align-top font-mono font-bold text-[10px] sm:text-xs text-slate-400 group-hover:text-indigo-600">
                              {row.rowIndex}
                            </td>

                            {/* TINGKAT */}
                            <td className="py-2 sm:py-3 px-0.5 sm:px-3 text-center align-top">
                              <span className={`inline-flex items-center justify-center px-1 sm:px-2 py-0.5 sm:py-1 rounded sm:rounded-lg font-mono text-[10px] sm:text-[11px] leading-tight font-bold border shadow-2xs ${
                                hasTingkatError
                                  ? 'bg-rose-50 text-rose-800 border-rose-300 ring-2 ring-rose-400/80 font-black animate-pulse'
                                  : isGrade2 
                                    ? 'bg-amber-50 text-amber-800 border-amber-200' 
                                    : isGrade1
                                      ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                                      : 'bg-slate-100 text-slate-700 border-slate-200'
                              }`}>
                                {row.tingkat || '?'}
                              </span>
                            </td>

                            {/* KODE CACAT */}
                            <td className="py-2 sm:py-3 px-0.5 sm:px-3 text-center align-top">
                              <span className={`inline-flex items-center justify-center px-1 sm:px-2 py-0.5 sm:py-1 rounded sm:rounded-lg font-mono text-[10px] sm:text-[11px] leading-tight font-bold border shadow-2xs ${
                                hasKodeCacatError
                                  ? 'bg-rose-50 text-rose-800 border-rose-300 ring-2 ring-rose-400/80 font-black animate-pulse'
                                  : 'bg-slate-100 text-slate-800 border-slate-200 group-hover:border-indigo-300'
                              }`}>
                                {row.kodeCacat || '?'}
                              </span>
                            </td>

                            {/* KETERANGAN (INTERACTIVE DEFECT CHIPS) */}
                            <td className="py-2 sm:py-3 px-1 sm:px-4 align-top">
                              <div className="flex flex-wrap items-center gap-1 sm:gap-1.5">
                                {row.entries.map((entry, eIdx) => {
                                  const isEntrySelected = selectedEntry?.id === entry.id;
                                  const isEntryHighlighted = highlightedEntryId === entry.id;
                                  let chipColor = 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300';
                                  
                                  if (!entry.isValid) {
                                    chipColor = 'bg-rose-50 text-rose-700 border-rose-300 hover:bg-rose-100 font-bold';
                                  } else if (entry.warnings.length > 0) {
                                    chipColor = 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100 font-medium';
                                  } else if (isEntrySelected) {
                                    chipColor = 'bg-indigo-600 text-white border-indigo-600 shadow-xs font-bold';
                                  }

                                  return (
                                    <button
                                      key={entry.id}
                                      type="button"
                                      id={`table-entry-${entry.id}`}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleSelectEntry(entry, row);
                                      }}
                                      className={`px-1.5 sm:px-2 py-0.5 sm:py-1 rounded sm:rounded-lg font-mono text-[10px] sm:text-[11px] leading-tight border transition-all cursor-pointer shadow-2xs flex items-center gap-0.5 sm:gap-1 ${chipColor} ${
                                        isEntryHighlighted
                                          ? 'ring-4 ring-rose-500 ring-offset-2 animate-bounce font-black shadow-md'
                                          : isEntrySelected
                                            ? 'ring-2 ring-indigo-400 ring-offset-1 font-bold'
                                            : ''
                                      }`}
                                      title={`Klik untuk menginspeksi: ${entry.raw}`}
                                    >
                                      {!entry.isValid && <XCircle className="h-2.5 w-2.5 sm:h-3 sm:w-3 text-rose-600 shrink-0" />}
                                      <span className="break-all">{entry.raw}</span>
                                    </button>
                                  );
                                })}
                              </div>
                            </td>

                            {/* STATUS */}
                            <td className="py-2 sm:py-3 px-0.5 sm:px-3 align-top text-center">
                              {row.isValid ? (
                                <div className="flex flex-col items-center justify-center gap-0.5 sm:gap-1">
                                  <span className="inline-flex items-center gap-0.5 sm:gap-1 px-1 sm:px-2.5 py-0.5 rounded-full text-[9px] sm:text-[10px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                    <Check className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                                    <span>VALID</span>
                                  </span>
                                  {row.warnings.length > 0 && (
                                    <div className="w-full text-[9px] sm:text-[10px] text-amber-700 font-medium text-left mt-0.5 sm:mt-1 space-y-0.5">
                                      {row.warnings.map((warn, wIdx) => (
                                        <div key={wIdx} className="flex items-start gap-1">
                                          <span className="text-amber-500 font-bold shrink-0">•</span>
                                          <span>{warn}</span>
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              ) : (
                                <div className="flex flex-col items-center justify-center gap-1 sm:gap-1.5 text-left">
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      toggleRowErrorExpanded(row.id);
                                    }}
                                    className="inline-flex items-center gap-0.5 sm:gap-1 px-1 sm:px-2.5 py-0.5 rounded-full text-[9px] sm:text-[10px] font-extrabold bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white border border-rose-250 hover:border-rose-600 shadow-3xs cursor-pointer transition-all select-none active:scale-95"
                                    title="Klik untuk melihat rincian error"
                                  >
                                    <XCircle className="h-2.5 w-2.5 sm:h-3 sm:w-3 shrink-0" />
                                    <span>ERROR</span>
                                    {expandedErrorRows[row.id] ? (
                                      <ChevronUp className="h-2.5 w-2.5 sm:h-3 sm:w-3 shrink-0 ml-0.5" />
                                    ) : (
                                      <ChevronDown className="h-2.5 w-2.5 sm:h-3 sm:w-3 shrink-0 ml-0.5" />
                                    )}
                                  </button>

                                  {expandedErrorRows[row.id] && (
                                    <div className="w-full mt-1 bg-rose-50/70 p-1 sm:p-2 rounded-lg border border-rose-100/80 text-[9px] sm:text-[11px] text-rose-700 font-medium space-y-1 text-left animate-in fade-in duration-150 break-words">
                                      {allRowErrors.map((err, errIdx) => (
                                        <div key={errIdx} className="flex items-start gap-1 leading-snug">
                                          <span className="text-rose-500 font-bold shrink-0 mt-0.5">•</span>
                                          <span className="break-words">{err}</span>
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              )}
                            </td>

                            {/* ACTIONS */}
                            <td className="py-2 sm:py-3 px-0.5 sm:px-3 text-center align-top">
                              <div className="flex items-center justify-center gap-1" onClick={(e) => e.stopPropagation()}>
                                <button
                                  type="button"
                                  onClick={handleScrollToErrorSummary}
                                  className="p-1 sm:p-1.5 rounded sm:rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600 hover:text-indigo-600 hover:border-indigo-300 transition-all cursor-pointer"
                                  title="Kembali ke atas (DITEMUKAN BARIS BERMASALAH)"
                                >
                                  <ArrowUp className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleCopyRow(row)}
                                  className="p-1 sm:p-1.5 rounded sm:rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
                                  title={`Salin teks cacat terhighlight: "${getHighlightedTextForRow(row)}"`}
                                >
                                  {copiedRowId === row.id ? (
                                    <Check className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-emerald-600" />
                                  ) : (
                                    <Copy className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                                  )}
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Inspector Detail Panel (5 cols) */}
        <div className="lg:col-span-5">
          {selectedEntry || selectedRow ? (
            <div className="bg-white border border-slate-200/80 rounded-2xl shadow-xs p-5 md:p-6 flex flex-col gap-4.5 sticky top-24 lg:max-h-[calc(100vh-140px)] lg:overflow-y-auto scrollbar-thin" id="inspector-card">
              {/* Header */}
              <div className="flex flex-col gap-2.5 border-b border-slate-100 pb-3.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                    <Layers className="h-3.5 w-3.5 text-indigo-500" />
                    Inspektur Entri Laporan
                  </h3>
                  {selectedRow && (
                    <span className="text-[10px] font-bold px-2 py-0.5 bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-md">
                      Baris #{selectedRow.rowIndex} (Tingkat {selectedRow.tingkat || '-'} / {selectedRow.kodeCacat || '-'})
                    </span>
                  )}
                </div>

                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <span className="font-mono font-bold text-slate-900 text-xs sm:text-sm block bg-slate-50 border border-slate-100 rounded-lg px-2.5 py-1.5 shadow-2xs leading-relaxed break-all">
                      {selectedEntry ? selectedEntry.raw : selectedRow?.keterangan}
                    </span>
                  </div>
                  <div className="flex flex-col gap-1.5 items-stretch flex-shrink-0 w-20 ml-2">
                    <button 
                      type="button"
                      onClick={() => {
                        setSelectedEntryId(null);
                        setSelectedRowId(null);
                      }}
                      className="text-[10px] uppercase text-slate-500 hover:text-slate-800 border border-slate-200 hover:bg-slate-100 py-1 rounded-lg cursor-pointer transition-colors font-bold shadow-2xs text-center"
                    >
                      Tutup
                    </button>
                    {selectedEntry && (
                      <button
                        type="button"
                        onClick={handleCopySelectedEntry}
                        className="text-[10px] uppercase text-indigo-650 hover:text-indigo-750 border border-indigo-200 hover:bg-indigo-50/50 py-1 rounded-lg cursor-pointer transition-colors font-bold shadow-2xs flex items-center justify-center gap-1"
                        title="Salin kode entri tunggal ini"
                      >
                        {inspectorCopied ? (
                          <>
                            <Check className="h-3 w-3 text-emerald-600 flex-none" />
                            <span className="text-emerald-600 font-bold">Disalin</span>
                          </>
                        ) : (
                          <>
                            <Clipboard className="h-3 w-3 flex-none" />
                            <span>Salin</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Row-Level Errors inside Inspector */}
              {selectedRow && selectedRow.errors.length > 0 && (
                <div className="p-3.5 bg-rose-50/80 border border-rose-100 rounded-xl text-xs space-y-1.5">
                  <div className="font-bold text-rose-800 flex items-center gap-1.5 uppercase tracking-wider text-[10px]">
                    <ShieldAlert className="h-4 w-4 text-rose-650" />
                    ERROR BARIS TABEL:
                  </div>
                  <ul className="list-disc pl-4 text-rose-700/95 space-y-1.5 font-medium">
                    {selectedRow.errors.map((err, i) => (
                      <li key={`sel-row-err-${i}`}>{err}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Defect Entry Error alerts inside Inspector */}
              {selectedEntry && selectedEntry.errors.length > 0 && (
                <div className="p-3.5 bg-rose-50/80 border border-rose-100 rounded-xl text-xs space-y-1.5">
                  <div className="font-bold text-rose-800 flex items-center gap-1.5 uppercase tracking-wider text-[10px]">
                    <ShieldAlert className="h-4 w-4 text-rose-650" />
                    ERROR CACAT (Wajib Diperbaiki):
                  </div>
                  <ul className="list-disc pl-4 text-rose-700/95 space-y-1.5 font-medium">
                    {selectedEntry.errors.map((err, i) => (
                      <li key={`sel-entry-err-${i}`}>{err}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Warnings inside Inspector */}
              {((selectedRow && selectedRow.warnings.length > 0) || (selectedEntry && selectedEntry.warnings.length > 0)) && (
                <div className="p-3.5 bg-amber-50/80 border border-amber-100 rounded-xl text-xs space-y-1.5">
                  <div className="font-bold text-amber-800 flex items-center gap-1.5 uppercase tracking-wider text-[10px]">
                    <AlertTriangle className="h-4 w-4 text-amber-600" />
                    Catatan / Rekomendasi:
                  </div>
                  <ul className="list-disc pl-4 text-amber-750 space-y-1.5 font-medium">
                    {selectedRow?.warnings.map((warn, i) => (
                      <li key={`row-w-${i}`}>{warn}</li>
                    ))}
                    {selectedEntry?.warnings.map((warn, i) => (
                      <li key={`entry-w-${i}`}>{warn}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Auto Fix Button inside Inspector */}
              {selectedEntry && selectedEntry.raw !== autoFixEntry(selectedEntry.raw, isYwi) && (
                <div className="p-4 bg-gradient-to-r from-amber-50/80 to-amber-100/30 text-slate-800 rounded-2xl text-xs flex flex-col gap-3 border border-amber-100/60 shadow-2xs">
                  <div>
                    <div className="font-bold text-amber-800 uppercase tracking-widest text-[9px]">Tersedia Perbaikan Instan:</div>
                    <div className="font-mono text-xs text-slate-500 mt-1.5 break-all">
                      Sebelum: <span className="line-through">{selectedEntry.raw}</span>
                    </div>
                    <div className="font-mono text-xs text-emerald-700 mt-0.5 break-all font-bold">
                      Sesudah: {autoFixEntry(selectedEntry.raw, isYwi)}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleApplyQuickFixEntry(selectedEntry.id, selectedEntry.raw)}
                    className="bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white font-bold py-1.5 px-3 rounded-xl border border-emerald-600 shadow-xs text-xs flex items-center justify-center gap-1 transition-all cursor-pointer w-full"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Terapkan Koreksi Cacat</span>
                  </button>
                </div>
              )}

              {/* Token-by-Token Anatomical Breakdown */}
              {selectedEntry && (
                <div className="space-y-3">
                  <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                    <Layers className="h-3.5 w-3.5 text-indigo-500" />
                    Anatomi Kode & Arti Kamus:
                  </h4>

                  <div className="space-y-3">
                    {(() => {
                      const detailTokenIndices = selectedEntry.tokens
                        .map((t, i) => (t.type === 'detail' ? i : -1))
                        .filter(i => i !== -1);

                      return selectedEntry.tokens.map((token, idx) => {
                        let roleName = 'Tidak Diketahui';
                        let dictionaryValue = 'Nilai tidak sesuai format standar pengerolan.';
                        let badgeColor = 'bg-slate-50 text-slate-700 border border-slate-200';

                        const tokenText = token?.text || '';
                        const tUpper = tokenText.toUpperCase();

                        if (token.type === 'stand') {
                           roleName = 'Kode Cacat';
                           const baseCode = tUpper.split('-')[0];
                           const dictEntry = STANDS_DICT[tUpper] || STANDS_DICT[baseCode];
                           dictionaryValue = dictEntry?.desc || 'Struktur kode cacat valid (misal: R=Rougher, S=Sizer/Shear, F=F-Sizer, D=Defect-Edge), tetapi nomor kode ini tidak terdaftar di database standar.';
                           badgeColor = 'bg-indigo-50 text-indigo-700 border border-indigo-100 font-bold';
                        } else if (token.type === 'defect') {
                           roleName = 'Kode Lokasi';
                           dictionaryValue = DEFECTS_DICT[tUpper]?.desc || 'Kode lokasi pengerolan tidak standar.';
                           badgeColor = 'bg-amber-50 text-amber-800 border border-amber-100 font-bold';
                        } else if (token.type === 'id') {
                           roleName = 'METERAN';
                           if (tUpper === 'ZJ') {
                             dictionaryValue = 'Chock Installation / Operator Roll Change. Menandakan perakitan bantalan roll baru.';
                           } else if (/^\d+$/.test(tUpper)) {
                             dictionaryValue = `Cacat ditemukan pada meteran ${tUpper}`;
                           } else if (tUpper.startsWith('T')) {
                             dictionaryValue = `Dimensi ketebalan nominal pelat baja (Thickness): ${tUpper.substring(1)}`;
                           } else if (tUpper.startsWith('W')) {
                             dictionaryValue = `Dimensi lebar nominal pelat baja (Width): ${tUpper.substring(1)}`;
                           } else {
                             dictionaryValue = `Spesifikasi segmen khusus: ${tUpper}`;
                           }
                           badgeColor = 'bg-purple-50 text-purple-700 border border-purple-150';
                        } else if (token.type === 'detail') {
                           const detailTokenIndex = detailTokenIndices.indexOf(idx);
                           if (detailTokenIndices.length === 2) {
                             roleName = detailTokenIndex === 0 ? 'TINGKAT CACAT' : 'DETAIL CACAT';
                           } else {
                             roleName = tokenText.startsWith('/') ? 'DETAIL CACAT' : 'TINGKAT CACAT';
                           }

                           const parts = tUpper.split('/');
                           const explanationParts: string[] = [];
                           
                           parts.forEach((p) => {
                             const pUpper = (p || '').toUpperCase();
                             if (['H', 'L', 'M', 'S'].includes(pUpper)) {
                               const lvl = LEVELS_DICT[pUpper];
                               explanationParts.push(`Tingkat Keparahan: ${pUpper} (${lvl || pUpper})`);
                             } else if (/^\d+(\.\d+)?(-(\d+(\.\d+)?))?M$/i.test(pUpper)) {
                               explanationParts.push(`Panjang Cacat: ${pUpper}`);
                             } else {
                               let dictKey = '';
                               if (pUpper.startsWith('K')) dictKey = 'K';
                               else if (pUpper.startsWith('JB')) dictKey = 'JB';
                               else if (pUpper.startsWith('ZQ')) dictKey = 'ZQ';
                               else if (pUpper.startsWith('SD')) dictKey = 'SD';
                               else if (pUpper.endsWith('C') && /^\d+C$/.test(pUpper)) dictKey = 'C';
                               else if (pUpper.startsWith('PZ')) dictKey = 'PZ';
                               else if (pUpper.startsWith('PK')) dictKey = 'PK';
                               else if (pUpper.startsWith('PB')) dictKey = 'PB';
                               else if (pUpper.startsWith('PH')) dictKey = 'PH';
                               else if (DETAILS_DICT[pUpper]) dictKey = pUpper;

                               if (dictKey && DETAILS_DICT[dictKey]) {
                                 const fullDesc = DETAILS_DICT[dictKey];
                                 const label = fullDesc.split('(')[0].trim();
                                 explanationParts.push(`${label}: ${pUpper}`);
                               } else {
                                 explanationParts.push(`Rincian: ${pUpper}`);
                               }
                             }
                           });
                           
                           dictionaryValue = explanationParts.join('; ');
                           badgeColor = roleName === 'TINGKAT CACAT' 
                             ? 'bg-rose-50 text-rose-700 border border-rose-150 font-bold' 
                             : 'bg-emerald-50 text-emerald-700 border border-emerald-150 font-bold';
                        } else if (token.type === 'remark') {
                           roleName = 'Keterangan Tambahan';
                           if (tUpper.startsWith('YQC')) {
                             const meterMatch = tUpper.match(/^YQC(\d+)M$/i);
                             if (meterMatch) {
                               dictionaryValue = `Diperbaiki dengan cara dipotong sepanjang ${meterMatch[1]} meter.`;
                             } else {
                               dictionaryValue = 'Diperbaiki dengan cara dipotong.';
                             }
                           } else {
                             dictionaryValue = `Keterangan status tambahan atau remarks operasional: ${tUpper}`;
                           }
                           badgeColor = 'bg-slate-50 text-slate-650 border border-slate-200';
                        }

                        return (
                          <div key={`token-${idx}-${tokenText}`} className="p-3 border border-slate-100 bg-slate-50/50 rounded-xl flex flex-col gap-1 text-xs hover:bg-slate-50 transition-colors">
                            <div className="flex items-center justify-between">
                              <span className="font-mono font-bold text-slate-800 bg-white border border-slate-200/80 px-2 py-0.5 rounded-lg shadow-2xs">
                                {tokenText}
                              </span>
                              <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold tracking-wider uppercase ${badgeColor}`}>
                                {roleName}
                              </span>
                            </div>
                            <p className="text-slate-500 text-[11px] leading-relaxed mt-1.5 font-semibold">
                              {dictionaryValue}
                            </p>
                            {token.warning && (
                              <p className="text-amber-700 text-[10px] font-semibold mt-1">
                                ⚠ {token.warning}
                              </p>
                            )}
                            {token.error && (
                              <p className="text-rose-650 text-[10px] font-semibold mt-1">
                                ❌ {token.error}
                              </p>
                            )}
                          </div>
                        );
                      });
                    })()}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white border border-dashed border-slate-200 rounded-2xl p-8 text-center sticky top-24 shadow-2xs" id="inspector-placeholder">
              <div className="bg-slate-50 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3.5 border border-slate-100">
                <Info className="h-5 w-5 text-slate-450" />
              </div>
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-widest">Tidak ada baris terpilih</h4>
              <p className="text-xs text-slate-500 mt-2 max-w-xs mx-auto leading-relaxed font-semibold">
                Silakan klik salah satu baris tabel atau token cacat di sebelah kiri untuk melihat inspeksi anatomi kode, arti kamus, rincian kesalahan, dan perbaikan instan.
              </p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
