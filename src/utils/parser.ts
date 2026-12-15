/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface ParsedToken {
  text: string;
  isValid: boolean;
  type: 'stand' | 'defect' | 'id' | 'detail' | 'remark' | 'unknown';
  error?: string;
  warning?: string;
  suggestion?: string;
}

export interface ParsedEntry {
  id: string;
  raw: string;
  isValid: boolean;
  isSystemCode: boolean;
  tokens: ParsedToken[];
  errors: string[];
  warnings: string[];
  standCode?: string;
  defectCode?: string;
  idCode?: string;
  details?: string;
  remarks?: string;
  severityLevel?: 'H' | 'L' | 'M' | 'S' | 'BD';
  rowIndex?: number;
  rowId?: string;
  // Metadata for analytical charts
  parsedData?: {
    stand: string;
    defect: string;
    isEdgeDefect: boolean;
    locationCode: string; // e.g. OS, DS, B, DA, DC, DD, DO, DB, TA, BA, TC, TD, TO, BC, BD, BO
    severityLevel?: 'H' | 'L' | 'M' | 'S' | 'BD'; // H, L, M, S, BD
    position: 'H' | 'M' | 'L' | 'S' | 'Unknown'; // mapped for backwards compatibility
    length?: number; // length in meters if parsed
    crackSize?: string; // e.g. "K20MM"
    isZJ: boolean;
  };
}

export interface ParsedReportRow {
  id: string;
  rowIndex: number; // 1-based index for display
  lineIndex: number; // 0-based original line index
  rawLine: string;
  isHeader: boolean;
  tingkat: string; // Col 1: e.g. "1", "2", "3"
  kodeCacat: string; // Col 2: e.g. "R18", "R52", "S03-2", "S04"
  keterangan: string; // Col 3: defect items chain
  entries: ParsedEntry[];
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

export interface ParsedTableReport {
  hasHeader: boolean;
  isTableFormat: boolean;
  rows: ParsedReportRow[];
  allEntries: ParsedEntry[];
  totalRows: number;
  validRowsCount: number;
  invalidRowsCount: number;
  totalEntriesCount: number;
  validEntriesCount: number;
  invalidEntriesCount: number;
  tableErrors: string[];
}

export const PENDING_RULE_CODES = new Set(['R19', 'R25', 'R57', 'R58', 'R60']);

export function isPendingRuleCode(code: string): boolean {
  if (!code) return false;
  const base = code.split('-')[0].toUpperCase().trim();
  return PENDING_RULE_CODES.has(base);
}

// References for validation and tooltips
export const STANDS_DICT: Record<string, { name: string; desc: string }> = {
  'R01': { name: 'Kelebaran buruk', desc: 'Kelebaran buruk (R01-1, R01-2, R01-3)' },
  'R02': { name: 'Kerusakan bagian tepi', desc: 'Kerusakan bagian tepi (R02-1, R02-2, R02-3)' },
  'R03': { name: 'Ketebalan buruk', desc: 'Ketebalan buruk (R03-1, R03-2, R03-3)' },
  'R04': { name: 'Kerusakan transportasi', desc: 'Kerusakan transportasi' },
  'R05': { name: 'Skoliosis, penggulungan buruk', desc: 'Skoliosis, penggulungan buruk' },
  'CC': { name: 'CC', desc: 'Kode CC (mengganti kode cacat R05)' },
  'R06': { name: 'Roll baja longgar', desc: 'Roll baja longgar' },
  'R08': { name: 'Ekor buruk', desc: 'Ekor buruk' },
  'R09': { name: 'Lipatan', desc: 'Lipatan' },
  'R10': { name: 'Bekas gerigi', desc: 'Bekas gerigi' },
  'R11': { name: 'Goresan hot rolling', desc: 'Goresan hot rolling' },
  'R13': { name: 'Bekas roll', desc: 'Bekas roll (R13-1, R13-2, R13-3)' },
  'R18': { name: 'Rolling objek asing', desc: 'Rolling objek asing (R18, R18-1)' },
  'R19': { name: 'Rolling kulit besi oksida', desc: 'Rolling kulit besi oksida (Aturan penulisan valid akan menyusul saat aturan baru dikeluarkan)' },
  'R20': { name: 'Bekas pengelupasan kulit oksida', desc: 'Bekas pengelupasan kulit oksida (R20-2, R20-3, R20-4)' },
  'R23': { name: 'Objek lampiran', desc: 'Objek lampiran' },
  'R25': { name: 'Bagian tepi terlipat, jahitan', desc: 'Bagian tepi terlipat, jahitan (Aturan penulisan valid akan menyusul saat aturan baru dikeluarkan)' },
  'R30': { name: 'Tepi berbulu', desc: 'Tepi berbulu' },
  'R31': { name: 'Retakan sifat kontinu', desc: 'Retakan sifat kontinu' },
  'R32': { name: 'Retakan tepi putus-putus', desc: 'Retakan tepi putus-putus' },
  'R33': { name: 'Lubang hot rolling', desc: 'Lubang hot rolling' },
  'R36': { name: 'Gelombang tepi', desc: 'Gelombang tepi' },
  'R37': { name: 'Gelombang central', desc: 'Gelombang central' },
  'R50': { name: 'Tipe pelat buruk', desc: 'Tipe pelat buruk (R50-1, R50-2, R50-3, R50-4)' },
  'R51': { name: 'Bekas lecet', desc: 'Bekas lecet' },
  'R52': { name: 'Bekas LUKA', desc: 'Bekas LUKA' },
  'R57': { name: 'Bekas jepitan', desc: 'Bekas jepitan (Aturan penulisan valid akan menyusul saat aturan baru dikeluarkan)' },
  'R58': { name: 'Bentuk persegi delapan', desc: 'Bentuk persegi delapan (Aturan penulisan valid akan menyusul saat aturan baru dikeluarkan)' },
  'R59': { name: 'DIAMETER DALAM', desc: 'DIAMETER DALAM' },
  'R60': { name: 'Gulungan bentuk telur', desc: 'Gulungan bentuk telur (Aturan penulisan valid akan menyusul saat aturan baru dikeluarkan)' },
  'R61': { name: 'Bekas Bantalan Penyangga Hot Rolling', desc: 'Bekas Bantalan Penyangga Hot Rolling (Format penulisan mengikuti S04)' },
  'R62': { name: 'Bekas tanda hitam gulungan', desc: 'Bekas tanda hitam gulungan' },
  'F16': { name: 'Dimensi slab baja tidak mencukupi', desc: 'Lebar atau tebal slab baja tidak mencukupi (F16-1, F16-2)' },
  'F18': { name: 'Lebar slab baja abnormal', desc: 'Lebar slab baja abnormal' },
  'S03': { name: 'Sabuk hitam', desc: 'Sabuk hitam (S03-1, S03-2)' },
  'S04': { name: 'Baja pengelupasan besar', desc: 'Baja pengelupasan besar' },
  'S06': { name: 'Permukaan Bekas Gerinding', desc: 'Permukaan Bekas Gerinding' },
  'S11': { name: 'Retak pembuatan baja', desc: 'Retak pembuatan baja' },
  'D03': { name: 'Pemotongan Sisi Tidak Rata', desc: 'Pemotongan Sisi Tidak Rata' },
  'D21': { name: 'Cacat baja', desc: 'Cacat baja' },
  'D38': { name: 'Cacat tepi baja', desc: 'Cacat tepi baja' },
};

export const STAND_SUB_DEFECTS: Record<string, string[]> = {
  'R01': ['R01-1', 'R01-2', 'R01-3'],
  'R02': ['R02-1', 'R02-2', 'R02-3'],
  'R03': ['R03-1', 'R03-2', 'R03-3'],
  'R13': ['R13-1', 'R13-2', 'R13-3'],
  'R18': ['R18', 'R18-1'],
  'R20': ['R20-2', 'R20-3', 'R20-4'],
  'R50': ['R50-1', 'R50-2', 'R50-3', 'R50-4'],
  'F16': ['F16-1', 'F16-2'],
  'S03': ['S03-1', 'S03-2'],
};

export const DEFECTS_DICT: Record<string, { name: string; desc: string }> = {
  'OS': { name: 'Operator Side', desc: 'Operator Side (Cacat Tepi)' },
  'DS': { name: 'Drive Side', desc: 'Drive Side (Cacat Tepi)' },
  'B': { name: 'Kedua Sisi', desc: 'Kedua Sisi (Cacat Tepi)' },
  'DA': { name: 'Seluruh Permukaan Atas Bawah', desc: 'Seluruh Permukaan Atas Bawah (Cacat Permukaan)' },
  'DC': { name: 'Atas bawah bagian tengah', desc: 'Atas bawah bagian tengah (Cacat Permukaan)' },
  'DD': { name: 'Atas bawah bagian DS', desc: 'Atas bawah bagian DS (Cacat Permukaan)' },
  'DO': { name: 'Atas bawah bagian OS', desc: 'Atas bawah bagian OS (Cacat Permukaan)' },
  'DB': { name: 'Atas bawah kedua sisi', desc: 'Atas bawah kedua sisi / DS & OS (Cacat Permukaan)' },
  'TA': { name: 'Seluruh Permukaan Atas', desc: 'Seluruh Permukaan Atas (Cacat Permukaan)' },
  'BA': { name: 'Seluruh Permukaan Bawah', desc: 'Seluruh Permukaan Bawah (Cacat Permukaan)' },
  'TC': { name: 'Atas bagian tengah', desc: 'Atas bagian tengah (Cacat Permukaan)' },
  'TD': { name: 'Atas bagian DS', desc: 'Atas bagian DS (Cacat Permukaan)' },
  'TO': { name: 'Atas bagian OS', desc: 'Atas bagian OS (Cacat Permukaan)' },
  'BC': { name: 'Bawah Tengah', desc: 'Bawah Tengah (Cacat Permukaan)' },
  'BD': { name: 'Bawah bagian DS', desc: 'Bawah bagian DS (Cacat Permukaan)' },
  'BO': { name: 'Bawah bagian OS', desc: 'Bawah bagian OS (Cacat Permukaan)' },
};

export const POSITIONS_DICT: Record<string, string> = {
  // Cacat Tepi Saja
  'OS': 'Operator Side',
  'DS': 'Drive Side',
  'B': 'Kedua Sisi',
  
  // Cacat Permukaan Saja
  'DA': 'Seluruh Permukaan Atas Bawah',
  'DC': 'Atas bawah bagian tengah',
  'DD': 'Atas bawah bagian DS',
  'DO': 'Atas bawah bagian OS',
  'DB': 'Atas bawah kedua sisi',
  'TA': 'Seluruh Permukaan Atas',
  'BA': 'Seluruh Permukaan Bawah',
  'TC': 'Atas bagian tengah',
  'TD': 'Atas bagian DS',
  'TO': 'Atas bagian OS',
  'BC': 'Bawah Tengah',
  'BD': 'Bawah bagian DS',
  'BO': 'Bawah bagian OS',
};

export const LEVELS_DICT: Record<string, string> = {
  'H': 'Parah',
  'L': 'Ringan',
  'M': 'Sedang',
  'S': 'Serius',
};

export const DETAILS_DICT: Record<string, string> = {
  'K': 'Kelebaran / Ukuran Cacat (misal: K20MM berarti Kelebaran Cacat 20mm)',
  'JD': 'Cacat berkelanjutan (khusus R23, R11, R20-2, R51, D03, D21, D38)',
  'JB': 'Jarak Samping (Pinggiran sambungan menekuk / melipat, misal: JB10MM)',
  'ZQ': 'Siklus (khusus R13, R23, misal: ZQ1900MM)',
  'SD': 'Kedalaman (khusus S11, misal: SD20MM)',
  'C': 'Jumlah Cacat (misal: 2C, 6C, 30C)',
  'BD': 'Gelombang (khusus untuk cacat R01 dan R03 jika bergelombang)',
  'PZ': 'Kelebaran baja menyempit (khusus untuk cacat R01, F16, F18)',
  'PK': 'Kelebaran baja melebar (khusus untuk cacat R01, F16, F18)',
  'PB': 'Ketebalan baja menipis (khusus untuk cacat R03)',
  'PH': 'Ketebalan baja menebal (khusus untuk cacat R03)',
  'ZL': 'Masuk perbaikan (ditulis setelah tingkat keparahan)',
  'CJX': 'Masuk Striping (ditulis setelah tingkat keparahan)',
  'YCL': 'Diperbaiki tanpa dipotong (ditulis setelah tingkat keparahan)',
  'YQC': 'diperbaiki dengan cara dipotong (ditulis setelah tingkat keparahan)',
  'JYQC': 'Masuk perbaikan dan dipotong (khusus R18, S04, R61, R52, wajib digabung dengan tingkat keparahan, misal: H/JYQC)',
  'JEJ': 'Masuk tingkat 2 (ditulis setelah tingkat keparahan)',
};

export const REMARKS_DICT: Record<string, string> = {
  'PENGECEKAN KUALITAS': 'Keterangan pengecekan kualitas produksi di ujung rangkaian kode cacat',
  'KAMERA ERROR': 'Catatan sistem kamera visual mengalami gangguan deteksi',
  'KAMERA BURAM': 'Catatan sistem kamera visual buram',
  'PERGANTIAN ROLLER': 'Keterangan pergantian atau penggantian roll penggilingan',
  'PENGECEKAN ROLLER': 'Catatan dilakukannya inspeksi/pemeriksaan pada bagian roller',
  'INSPEKSI TIDAK DIANGKAT': 'Catatan bahwa hasil pemeriksaan/inspeksi ditiadakan / tidak diangkat ke perbaikan',
  '宽度偏上限': 'Lebar pelat mendekati batas toleransi atas (Chinese: 宽度偏上限)',
  '通条宽度偏上限': 'Lebar keseluruhan batang mendekati batas toleransi atas (Chinese: 通条宽度偏上限)',
  '宽度偏下限': 'Lebar pelat mendekati batas toleransi bawah (Chinese: 宽度偏下限)',
  '通条宽度偏下限': 'Lebar keseluruhan batang mendekati batas toleransi bawah (Chinese: 通条宽度偏下限)',
  '宽度偏上限 ,(保侧压生产)': 'Lebar mendekati batas atas dengan jaminan produksi tekanan samping (Chinese: 宽度偏上限 ,(保侧压生产))'
};

export const VALID_REMARKS_SET = new Set([
  'LDW:1MM',
  'LDW:2MM',
  'LDW:3MM',
  'LDW:4MM',
  'LDW:5MM',
  'LDW:6MM',
  'LDW:7MM',
  'LDW:8MM',
  'LDW:9MM',
  'PENGECEKAN KUALITAS',
  'KAMERA ERROR',
  'KAMERA BURAM',
  'PERGANTIAN ROLLER',
  'PENGECEKAN ROLLER',
  'INSPEKSI TIDAK DIANGKAT',
  '宽度偏上限',
  '通条宽度偏上限',
  '宽度偏下限',
  '通条宽度偏下限',
  '宽度偏上限 ,(保侧压生产)',
]);

export function isValidLdwRemark(text: string): boolean {
  if (!text) return false;
  return /^LDW:[1-9]MM$/i.test(text.trim());
}

/**
 * Swaps range values if they are reversed (e.g. PZ3-2MM -> PZ2-3MM, 3-1M -> 1-3M)
 */
export function fixRangeOrdering(rangeStr: string): string {
  const regex = /^([A-Z/]+)?(\d+(?:\.\d+)?)-(\d+(?:\.\d+)?)([A-Z]+)?$/i;
  const match = rangeStr.match(regex);
  if (match) {
    const prefix = match[1] || '';
    const startVal = parseFloat(match[2]);
    const endVal = parseFloat(match[3]);
    const suffix = match[4] || '';
    if (startVal > endVal) {
      return `${prefix}${endVal}-${startVal}${suffix}`;
    }
  }
  return rangeStr;
}

export function validateF16Format(raw: string): string | null {
  const trimmed = raw.trim();
  
  // If it doesn't match the F16 prefix, don't validate it here
  if (!/^F16-[12]\b/i.test(trimmed)) return null;

  // 1. Check exact prefix capitalization and spacing
  if (!/^F16-[12]\s/.test(trimmed)) {
    return 'Kode Cacat F16 harus menggunakan huruf kapital (F16-1 atau F16-2) dan dipisahkan dengan spasi tunggal.';
  }

  // 2. Locate JEJ to split between core part and Chinese remark
  const jejIndex = trimmed.toUpperCase().indexOf('JEJ');
  if (jejIndex === -1) {
    return 'Kode JEJ wajib ditulis dengan huruf kapital ("JEJ") pada cacat F16.';
  }

  const corePart = trimmed.substring(0, jejIndex + 3).trim();
  let chinesePart = trimmed.substring(jejIndex + 3).trim();
  
  // Strip any optional comma separator between JEJ and Chinese part for backward compatibility
  if (chinesePart.startsWith(',') || chinesePart.startsWith('，')) {
    chinesePart = chinesePart.substring(1).trim();
  }

  if (!chinesePart) {
    return 'Format F16 tidak lengkap. Keterangan Mandarin tidak ditemukan setelah JEJ.';
  }

  // 3. Verify corePart spacing (must be single spaces, no multiple spaces)
  if (/\s{2,}/.test(corePart)) {
    return 'Bagian kode F16 tidak boleh mengandung spasi ganda. Gunakan spasi tunggal.';
  }

  const coreTokens = corePart.split(' ');
  if (coreTokens.length !== 5) {
    return `Bagian kode F16 harus terdiri dari 5 elemen dipisahkan spasi tunggal (contoh: "F16-2 DA 013140 H/PZ0-1MM JEJ"). Terbaca ${coreTokens.length} elemen.`;
  }

  const [kode, lokasi, meteran, detail, jej] = coreTokens;

  // - Kode check: F16-1 or F16-2
  if (kode !== 'F16-1' && kode !== 'F16-2') {
    return `Kode F16 tidak valid ("${kode}"). Hanya diperbolehkan "F16-1" atau "F16-2" dengan huruf kapital.`;
  }

  // - Lokasi check: must be DA
  if (lokasi !== 'DA') {
    return `Kode lokasi/posisi F16 tidak valid ("${lokasi}"). Hanya diperbolehkan "DA".`;
  }

  // - Meteran check: 6 digits
  if (!/^\d{6}$/.test(meteran)) {
    return `Meteran F16 tidak valid ("${meteran}"). Harus berupa 6 digit angka (contoh: 013140).`;
  }

  // - Detail check: [tingkat cacat]/[detail][digit-digit]MM
  // tingkat cacat hanya boleh H, detail hanya boleh PZ dan PK, dan di ikuti angka terkecil-terbesar dan disambung MM
  if (!/^H\/(PZ|PK)\d+-\d+MM$/.test(detail)) {
    if (!detail.startsWith('H/')) {
      return `Tingkat cacat F16 tidak valid ("${detail}"). Harus diawali dengan "H/" (contoh: H/PZ0-1MM).`;
    }
    const sub = detail.substring(2);
    if (!sub.startsWith('PZ') && !sub.startsWith('PK')) {
      return `Detail cacat F16 tidak valid ("${detail}"). Hanya diperbolehkan "PZ" atau "PK" (contoh: H/PZ0-1MM).`;
    }
    if (!/MM$/.test(detail)) {
      return `Detail cacat F16 tidak valid ("${detail}"). Harus diakhiri dengan "MM" (contoh: H/PZ0-1MM).`;
    }
    return `Format detail cacat F16 tidak valid ("${detail}"). Harus diakhiri dengan angka terkecil-terbesar dan "MM" (contoh: H/PZ0-1MM atau H/PK0-2MM).`;
  }

  // Validate range ordering for PZ/PK (must be lowest to highest)
  const detailRangeMatch = detail.match(/^H\/(PZ|PK)(\d+)-(\d+)MM$/i);
  if (detailRangeMatch) {
    const low = parseInt(detailRangeMatch[2], 10);
    const high = parseInt(detailRangeMatch[3], 10);
    if (low > high) {
      return `Format detail cacat F16 tidak valid ("${detail}"). Rentang angka harus dari terendah ke tertinggi (contoh: H/${detailRangeMatch[1]}${high}-${low}MM, bukan H/${detailRangeMatch[1]}${low}-${high}MM).`;
    }
  }

  // - JEJ check: must be JEJ
  if (jej !== 'JEJ') {
    return `Kode JEJ wajib ditulis dengan huruf kapital ("JEJ").`;
  }

  // 4. Validate Chinese Part
  // Must match exactly: "修磨坯，板坯厚度215MM，板坯宽度1548MM"
  if (!chinesePart.startsWith('修磨坯，板坯厚度')) {
    return `Keterangan Mandarin F16 harus diawali dengan persis "修磨坯，板坯厚度" (ditemukan: "${chinesePart}").`;
  }

  const afterThicknessText = chinesePart.substring('修磨坯，板坯厚度'.length);
  const thicknessMatch = afterThicknessText.match(/^(\d+)(MM)?/);
  if (!thicknessMatch) {
    return 'Nilai ketebalan Mandarin tidak ditemukan atau tidak berupa angka.';
  }
  
  const thicknessVal = thicknessMatch[1];
  if (thicknessVal.length !== 3) {
    return `Ketebalan Mandarin wajib berupa 3 digit angka (ditemukan: "${thicknessVal}" - ${thicknessVal.length} digit).`;
  }
  
  const thicknessUnit = thicknessMatch[2];
  if (thicknessUnit !== 'MM') {
    return `Satuan ketebalan Mandarin wajib menggunakan "MM" kapital (ditemukan: "${thicknessUnit || ''}").`;
  }

  const afterThickness = afterThicknessText.substring(thicknessMatch[0].length);
  if (!afterThickness.startsWith('，板坯宽度')) {
    return `Keterangan Mandarin F16 harus dilanjutkan dengan "，板坯宽度" setelah ketebalan (ditemukan: "${afterThickness}").`;
  }

  const afterWidthText = afterThickness.substring('，板坯宽度'.length);
  const widthMatch = afterWidthText.match(/^(\d+)(MM)?/);
  if (!widthMatch) {
    return 'Nilai lebar Mandarin tidak ditemukan atau tidak berupa angka.';
  }

  const widthVal = widthMatch[1];
  if (widthVal.length !== 4) {
    return `Lebar Mandarin wajib berupa 4 digit angka (ditemukan: "${widthVal}" - ${widthVal.length} digit).`;
  }

  const widthUnit = widthMatch[2];
  if (widthUnit !== 'MM') {
    return `Satuan lebar Mandarin wajib menggunakan "MM" kapital (ditemukan: "${widthUnit || ''}").`;
  }

  const leftover = afterWidthText.substring(widthMatch[0].length);
  if (leftover.length > 0) {
    return `Keterangan Mandarin F16 tidak boleh mengandung karakter tambahan setelah lebar ("${leftover}").`;
  }

  return null;
}

export function isValidFRollerRemark(remark: string): boolean {
  let cleaned = remark.trim().toUpperCase();
  if (!cleaned) return false;
  
  // Strip optional prefix "PERGANTIAN ROLLER " or "PENGECEKAN ROLLER "
  cleaned = cleaned.replace(/^(?:(?:PERGANTIAN|PENGECEKAN)\s+ROLLER\s+)/i, '').trim();

  // Split by comma
  const parts = cleaned.split(',');
  if (parts.length === 0) return false;
  
  // Each part can be F followed by digit 1-8, optionally followed by hyphen and optionally F and digit 1-8.
  // Examples: F1, F5-F8, F1-8, F1-F8, F5-8, F1,F2,F5
  const singlePattern = /^(F[1-8])(-F?[1-8])?$/;
  return parts.every(part => singlePattern.test(part.trim()));
}

export function isValidKameraRemark(remark: string): boolean {
  const cleaned = remark.trim().toUpperCase().replace(/\s+/g, ' ');
  if (!cleaned) return false;
  
  // Pattern to match KAMERA followed optionally by indices (digits separated by slashes), then ERROR or BURAM
  const cameraPattern = /^KAMERA(\s+\d+(?:\/\d+)*)?\s+(ERROR|BURAM)$/;
  return cameraPattern.test(cleaned);
}

export function isR50SystemPattern(text: string): boolean {
  const cleaned = text.trim();
  // Match standard standalone R50-1, R50-2, R50-3, R50-4
  if (/^R50-[1234]$/i.test(cleaned)) {
    return true;
  }
  // Match R50-1(X):[+-]?[digits] or R50-2(X):[+-]?[digits]
  if (/^R50-[12]\s*\(X\)\s*:\s*[+-]?\d+$/i.test(cleaned)) {
    return true;
  }
  // Match R50-3(T):[+-]?[digits]
  if (/^R50-3\s*\(T\)\s*:\s*[+-]?\d+$/i.test(cleaned)) {
    return true;
  }
  return false;
}

export function extractYwiMeter(t3: string): number | null {
  const t3Upper = t3.toUpperCase();
  if (/^([TW]|T\/W)\d+(\.\d+)?(M|Q)?$/i.test(t3Upper)) {
    const match = t3Upper.match(/(?:[TW]|T\/W)(\d+(?:\.\d+)?)/i);
    if (match) {
      return parseFloat(match[1]);
    }
  } else if (/^\d{6}$/.test(t3Upper)) {
    // Extract the end meter (the last 3 digits)
    const endMeterStr = t3Upper.substring(3, 6);
    return parseInt(endMeterStr, 10);
  } else if (/^\d+$/.test(t3Upper)) {
    return parseInt(t3Upper, 10);
  }
  return null;
}

export interface TrailingRemarkItem {
  text: string;
  rawText: string;
  separator: string;
  isValid: boolean;
  error?: string;
  warning?: string;
  separatorError?: string;
}

export interface ExtractedRemarksResult {
  core: string;
  remarks: TrailingRemarkItem[];
  remark: string | null;
  remarkError: string | null;
}

export function validateSingleRemarkText(rawRemark: string): {
  text: string;
  isValid: boolean;
  error?: string;
  warning?: string;
} {
  const trimmed = rawRemark.trim();
  if (!trimmed) {
    return { text: '', isValid: false, error: 'Keterangan tidak boleh kosong.' };
  }

  let cleaned = trimmed;
  let trailingDot = '';
  if (cleaned.endsWith('.')) {
    trailingDot = '.';
    cleaned = cleaned.slice(0, -1).trim();
  }

  const cleanedUpper = cleaned.toUpperCase();

  // 1. Exact match in VALID_REMARKS_SET
  for (const r of VALID_REMARKS_SET) {
    if (r.toUpperCase() === cleanedUpper || r === cleaned) {
      const isCasingDiff = r.toUpperCase() === cleanedUpper && r !== cleaned && !/[\u4e00-\u9fa5]/.test(r);
      return {
        text: r + trailingDot,
        isValid: true,
        warning: isCasingDiff ? `Gunakan huruf kapital untuk "${r}"` : undefined
      };
    }
  }

  // 2. Dynamic LDW:NMM (N adalah angka 1 s/d 9)
  if (/^LDW:/i.test(cleaned)) {
    const normalizedLdw = cleaned.replace(/^LDW:\s*/i, 'LDW:').toUpperCase();
    if (isValidLdwRemark(normalizedLdw)) {
      const isCasingDiff = cleaned !== normalizedLdw;
      return {
        text: normalizedLdw + trailingDot,
        isValid: true,
        warning: isCasingDiff ? 'Gunakan huruf kapital untuk format "LDW:NMM" (contoh: LDW:2MM)' : undefined
      };
    } else {
      return {
        text: trimmed,
        isValid: false,
        error: `Format keterangan "${trimmed}" tidak valid. Format harus "LDW:NMM" dengan N adalah angka dari 1-9 (contoh: LDW:2MM).`
      };
    }
  }

  // 3. Dynamic KAMERA remarks (e.g. KAMERA ERROR, KAMERA 1/2 BURAM)
  if (isValidKameraRemark(cleaned)) {
    const normalizedKamera = cleaned.toUpperCase().replace(/\s+/g, ' ');
    return {
      text: normalizedKamera + trailingDot,
      isValid: true,
      warning: cleaned !== normalizedKamera ? 'Gunakan huruf kapital untuk catatan kamera' : undefined
    };
  }

  // 4. Dynamic F-Roller remarks (F1-F8, F1,F2, etc.)
  if (isValidFRollerRemark(cleaned)) {
    const normalizedF = cleaned.toUpperCase();
    return {
      text: normalizedF + trailingDot,
      isValid: true,
      warning: cleaned !== normalizedF ? 'Gunakan huruf kapital untuk kode roller F' : undefined
    };
  }

  // 5. Special Chinese remarks
  if (cleaned.includes('修磨坯') || cleaned.includes('保侧压生产') || cleaned.includes('宽度偏')) {
    return {
      text: cleaned + trailingDot,
      isValid: true
    };
  }

  return {
    text: trimmed,
    isValid: false,
    error: `Keterangan "${trimmed}" tidak terdaftar di Kamus Referensi Keterangan.`
  };
}

export function extractTrailingRemarks(rawEntry: string): ExtractedRemarksResult {
  const trimmed = rawEntry.trim();
  if (!trimmed) {
    return { core: '', remarks: [], remark: null, remarkError: null };
  }

  // Protect '宽度偏上限 ,(保侧压生产)' which contains an internal comma
  const placeholderSpec = '___BAOCEYASHENGCHAN___';
  let protectedText = trimmed.replace(/宽度偏上限\s*[,，]?\s*\(保侧压生产\)(\.)?/gi, () => {
    return `宽度偏上限${placeholderSpec}`;
  });

  // Protect F roller remarks with internal commas: e.g. F1,F5-F8 or F1,F2,F5 or PERGANTIAN ROLLER F1,F5-F8
  // The comma between rollers (e.g. between F1 and F5) is a connection, NOT a remark separator!
  const fRollerCommaPlaceholder = '___F_ROLLER_COMMA___';
  const fRollerRegex = /\b(?:(?:PERGANTIAN|PENGECEKAN)\s+ROLLER\s+)?F[1-8](?:-F?[1-8])?(?:\s*,\s*F[1-8](?:-F?[1-8])?)+\b/gi;
  protectedText = protectedText.replace(fRollerRegex, (matched) => {
    return matched.replace(/,/g, fRollerCommaPlaceholder);
  });

  // Find all comma occurrences (English or Chinese) and capture surrounding whitespace
  const segments: string[] = [];
  const separators: string[] = [];
  const regex = /(\s*[,，]\s*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(protectedText)) !== null) {
    segments.push(protectedText.substring(lastIndex, match.index));
    separators.push(match[0]);
    lastIndex = regex.lastIndex;
  }
  segments.push(protectedText.substring(lastIndex));

  // If no comma found at all
  if (separators.length === 0) {
    const restoredCore = protectedText
      .replace(new RegExp(placeholderSpec, 'g'), ' ,(保侧压生产)')
      .replace(new RegExp(fRollerCommaPlaceholder, 'g'), ',')
      .trim();
    return { core: restoredCore, remarks: [], remark: null, remarkError: null };
  }

  // Restore placeholder in segments
  const restoredSegments = segments.map(s => 
    s.replace(new RegExp(placeholderSpec, 'g'), ' ,(保侧压生产)')
     .replace(new RegExp(fRollerCommaPlaceholder, 'g'), ',')
     .trim()
  );

  // Determine if segment 0 is defect core
  const firstTokens = restoredSegments[0].split(/\s+/).filter(Boolean);
  const isFirstSegmentDefect = firstTokens.length > 0 && (
    isStandPattern(firstTokens[0]) ||
    (firstTokens[0].toUpperCase() in STANDS_DICT) ||
    /^[RS]\d{2}/i.test(firstTokens[0]) ||
    /^F\d{2}/i.test(firstTokens[0]) ||
    firstTokens[0].toUpperCase() === 'CC'
  );

  let core = '';
  let remarkSegments: string[] = [];
  let remarkSeparators: string[] = [];

  if (isFirstSegmentDefect) {
    core = restoredSegments[0];
    remarkSegments = restoredSegments.slice(1);
    remarkSeparators = separators;
  } else {
    // If segment 0 is not a defect (e.g. standalone remark line like "LDW:2MM , KAMERA ERROR")
    core = '';
    remarkSegments = restoredSegments;
    remarkSeparators = ['', ...separators];
  }

  const remarks: TrailingRemarkItem[] = [];

  for (let i = 0; i < remarkSegments.length; i++) {
    const rawRemark = remarkSegments[i];
    const sep = remarkSeparators[i];

    if (!rawRemark) continue;

    // Validate separator: must be ' , ' or ' ， '
    let separatorError: string | undefined = undefined;
    if (sep) {
      if (sep !== ' , ' && sep !== ' ， ') {
        separatorError = `Pemisah keterangan "${rawRemark}" wajib menggunakan spasi koma spasi ( ' , ' ). Ditemukan pemisah: "${sep}".`;
      }
    }

    const val = validateSingleRemarkText(rawRemark);
    const isValid = val.isValid && !separatorError;

    remarks.push({
      text: val.text,
      rawText: rawRemark,
      separator: sep || ' , ',
      isValid,
      error: val.error,
      warning: val.warning,
      separatorError
    });
  }

  const firstError = remarks.find(r => r.error || r.separatorError);
  const remarkText = remarks.map(r => r.text || r.rawText).join(' , ');
  const remarkError = firstError ? (firstError.separatorError || firstError.error || null) : null;

  return {
    core: core || (isFirstSegmentDefect ? restoredSegments[0] : ''),
    remarks,
    remark: remarks.length > 0 ? remarkText : null,
    remarkError
  };
}

export function extractTrailingRemark(rawEntry: string): { core: string; remark: string | null; remarkError: string | null } {
  const res = extractTrailingRemarks(rawEntry);
  return {
    core: res.core || rawEntry.trim(),
    remark: res.remark,
    remarkError: res.remarkError
  };
}

export function isEdgeDefect(defectCode: string): boolean {
  if (!defectCode) return false;
  return ['OS', 'DS', 'B'].includes(defectCode.toUpperCase());
}

export function isEdgeStand(standCode: string): boolean {
  if (!standCode) return false;
  const baseCode = standCode.split('-')[0].toUpperCase();
  return ['R02', 'R04', 'R05', 'R06', 'R30', 'R31', 'R32', 'R58', 'R60', 'S11', 'CC'].includes(baseCode);
}

/**
 * Normalizes full-width commas and cleans up raw string separators
 */
export function normalizeReportString(input: string): string {
  return input
    .replace(/，/g, ' , ') // Convert Chinese comma to space-comma-space
    .replace(/,/g, ' , ')  // Ensure spaces around commas for uniform splitting
    .replace(/\n/g, ' , ') // Convert newlines to commas
    .replace(/ +/g, ' ');  // Reduce multiple spaces
}

/**
 * Checks if a token represents a Stand Code (now Kode Cacat)
 */
export function isStandPattern(text: string): boolean {
  return /^(?:[RSFD]\d{1,2}|CC)(-[A-Z0-9]+)?$/i.test(text);
}

/**
 * Checks if a token represents a Defect Code (now Kode Lokasi)
 */
export function isDefectPattern(text: string): boolean {
  return /^[A-Z]{1,3}$/i.test(text);
}

/**
 * Checks if a token represents a detail/parameter pattern
 */
export function isDetailToken(text: string): boolean {
  if (text.startsWith('/')) return true;
  if (text.includes('/')) return true;
  const upper = text.toUpperCase();
  return (
    /^\d+C$/i.test(upper) ||
    /^\d+(\.\d+)?(-(\d+(\.\d+)?))?M$/i.test(upper) ||
    /^K\d+(-\d+)?MM$/i.test(upper) ||
    /^JB\d+(-\d+)?MM$/i.test(upper) ||
    /^\d+MM$/i.test(upper) ||
    /^JD$/i.test(upper) ||
    /^SD\d+(-\d+)?MM$/i.test(upper) ||
    /^ZQ\d{4}MM$/i.test(upper) ||
    /^BD$/i.test(upper) ||
    /^(PZ|PK|PB|PH)\d+(\.\d+)?(-(\d+(\.\d+)?))?MM$/i.test(upper) ||
    /^JYQC$/i.test(upper)
  );
}

/**
 * Validates a single entry item
 */
export function parseEntry(
  rawEntry: string, 
  index: number, 
  isYwi: boolean = false, 
  customId?: string,
  hasSiblingCjx: boolean = false
): ParsedEntry {
  const trimmed = rawEntry.trim();
  const id = customId || `entry-${index}-${Math.random().toString(36).slice(2, 9)}`;

  const entry: ParsedEntry = {
    id,
    raw: trimmed,
    isValid: true,
    isSystemCode: false,
    tokens: [],
    errors: [],
    warnings: [],
  };

  if (!trimmed) {
    entry.isValid = false;
    entry.errors.push('Data kosong');
    return entry;
  }

  // 1. STRICT F16 CHECK
  if (/^F16-[12]\b/i.test(trimmed)) {
    const f16Error = validateF16Format(trimmed);
    if (f16Error) {
      entry.isValid = false;
      entry.errors.push(f16Error);
      
      const rawTokens = trimmed.split(/\s+/).filter(Boolean);
      rawTokens.forEach((t) => {
        entry.tokens.push({
          text: t,
          isValid: false,
          type: 'unknown',
          error: f16Error,
        });
      });
      return entry;
    }
  }

  // 1.1. SPECIAL R59 FORMAT: Only one valid format "R59 CJX JEJ"
  if (/^R59(?:-[A-Z0-9]+)?\b/i.test(trimmed)) {
    const r59Tokens = trimmed.split(/\s+/).filter(Boolean);
    const upperStr = trimmed.toUpperCase().replace(/\s+/g, ' ');

    if (upperStr === 'R59 CJX JEJ') {
      entry.isValid = true;
      entry.standCode = 'R59';
      entry.remarks = 'CJX JEJ';
      entry.parsedData = {
        stand: 'R59',
        defect: 'CJX',
        isEdgeDefect: false,
        locationCode: 'CJX',
        isZJ: false,
        position: 'Unknown'
      };

      if (trimmed !== 'R59 CJX JEJ') {
        entry.warnings.push('Gunakan huruf kapital dengan spasi standar untuk format "R59 CJX JEJ"');
      }

      entry.tokens = [
        { text: r59Tokens[0], isValid: true, type: 'stand' },
        { text: r59Tokens[1], isValid: true, type: 'remark' },
        { text: r59Tokens[2], isValid: true, type: 'remark' },
      ];
      return entry;
    } else {
      entry.isValid = false;
      entry.standCode = 'R59';
      const errMsg = 'Hanya ada satu format penulisan valid untuk kode cacat R59 yaitu "R59 CJX JEJ".';
      entry.errors.push(errMsg);

      r59Tokens.forEach((t, idx) => {
        if (idx === 0 && /^R59$/i.test(t)) {
          entry.tokens.push({ text: t, isValid: true, type: 'stand' });
        } else {
          entry.tokens.push({ text: t, isValid: false, type: 'unknown', error: errMsg });
        }
      });
      return entry;
    }
  }

  // 1.2. Standalone LDW check (e.g. "LDW:2MM")
  if (isValidLdwRemark(trimmed)) {
    entry.isSystemCode = true;
    entry.isValid = true;
    if (trimmed !== trimmed.toUpperCase()) {
      entry.warnings.push('Gunakan huruf kapital untuk format "LDW:NMM" (contoh: LDW:2MM)');
    }
    entry.tokens.push({
      text: trimmed.toUpperCase(),
      isValid: true,
      type: 'remark',
    });
    return entry;
  }

  // Check for Shift/System Control entries like "F1-F8 ，截止06.00" or "F1,F2-F8"
  let shiftBase = trimmed;
  let hasCutoffSuffix = false;
  const cutoffIndex = trimmed.search(/(?:截止|JZ)/i);
  if (cutoffIndex !== -1) {
    shiftBase = trimmed.substring(0, cutoffIndex).replace(/[\s，,]+/g, '').trim();
    hasCutoffSuffix = true;
  }
  
  const isSystemPattern = isValidFRollerRemark(shiftBase) || (hasCutoffSuffix && isValidFRollerRemark(shiftBase));
  const isR50Pattern = isR50SystemPattern(trimmed);
  if (isSystemPattern || isR50Pattern) {
    entry.isSystemCode = true;
    entry.isValid = true;

    // Check casing of F prefix or R50 prefix
    if (trimmed !== trimmed.toUpperCase()) {
      if (isR50Pattern) {
        entry.warnings.push('Gunakan huruf kapital untuk kode R50');
      } else {
        entry.warnings.push('Gunakan huruf kapital untuk kode shift (F1-F8)');
      }
    }

    const words = trimmed.split(/\s+/);
    words.forEach((w) => {
      entry.tokens.push({
        text: w,
        isValid: true,
        type: 'remark',
      });
    });
    return entry;
  }

  // 2. EXTRACT TRAILING REMARK
  const { core, remarks: extractedRemarks, remark, remarkError } = extractTrailingRemarks(trimmed);

  // Tokenize by whitespaces
  const rawTokens = core.split(/\s+/).filter(Boolean);

  // Handle standalone remarks line (e.g. "LDW:2MM , KAMERA ERROR")
  if (rawTokens.length === 0 && extractedRemarks.length > 0) {
    entry.isSystemCode = true;
    entry.isValid = !extractedRemarks.some(r => !r.isValid);
    extractedRemarks.forEach((rem, idx) => {
      if (idx > 0) {
        entry.tokens.push({
          text: ',',
          isValid: !rem.separatorError,
          type: 'remark',
          error: rem.separatorError || undefined,
        });
      }
      entry.tokens.push({
        text: rem.text || rem.rawText,
        isValid: rem.isValid,
        type: 'remark',
        error: rem.error || rem.separatorError || undefined,
        warning: rem.warning || undefined,
      });
      if (rem.separatorError) {
        entry.errors.push(rem.separatorError);
      }
      if (rem.error) {
        entry.errors.push(rem.error);
      }
      if (rem.warning) {
        entry.warnings.push(rem.warning);
      }
    });
    entry.remarks = extractedRemarks.map(r => r.text || r.rawText).join(' , ');
    return entry;
  }

  // Determine defect code presence
  let hasDefectCode = true;
  if (rawTokens.length > 0) {
    const t1Upper = rawTokens[0].toUpperCase();
    const isR08OrR09 = t1Upper === 'R08' || t1Upper.startsWith('R08-') || t1Upper === 'R09' || t1Upper.startsWith('R09-');
    if (isR08OrR09 && rawTokens.length > 1) {
      const nextTokenUpper = rawTokens[1].toUpperCase();
      const isNextDefect = isDefectPattern(rawTokens[1]);
      const isKnown = nextTokenUpper in DEFECTS_DICT;
      if (!isNextDefect || !isKnown) {
        hasDefectCode = false;
      }
    }
  }

  const minRequiredTokens = hasDefectCode ? 4 : 3;
  if (rawTokens.length < minRequiredTokens) {
    entry.isValid = false;
    entry.errors.push(`Format tidak lengkap (Ditemukan ${rawTokens.length} kata, minimal wajib memiliki ${minRequiredTokens} kata untuk struktur baru: Kode Cacat, Lokasi, Meteran, dan Tingkat Cacat)`);
    
    // Add dummy token evaluations to help with highlights
    rawTokens.forEach((t, i) => {
      let type: ParsedToken['type'] = 'unknown';
      if (i === 0) type = 'stand';
      else if (i === 1 && hasDefectCode) type = 'defect';
      else if (i === 2 || (i === 1 && !hasDefectCode)) type = 'id';
      entry.tokens.push({
        text: t,
        isValid: false,
        type,
        error: `Bagian dari entri tidak lengkap: ${t}`
      });
    });

    if (extractedRemarks.length > 0) {
      extractedRemarks.forEach((rem) => {
        entry.tokens.push({
          text: ',',
          isValid: !rem.separatorError,
          type: 'remark',
          error: rem.separatorError || undefined,
        });
        entry.tokens.push({
          text: rem.text || rem.rawText,
          isValid: rem.isValid,
          type: 'remark',
          error: rem.error || rem.separatorError || undefined,
          warning: rem.warning || undefined,
        });
        if (rem.separatorError) {
          entry.errors.push(rem.separatorError);
        }
        if (rem.error) {
          entry.errors.push(rem.error);
        }
        if (rem.warning) {
          entry.warnings.push(rem.warning);
        }
      });
    }
    return entry;
  }

  // Unified index assignments based on whether defect code is omitted
  const standIdx = 0;
  const defectIdx = hasDefectCode ? 1 : -1;
  const idIdx = hasDefectCode ? 2 : 1;
  const levelIdx = hasDefectCode ? 3 : 2;

  let detailIdx = -1;
  let firstRemarkIdx = -1;

  let singleLength: number | null = null;
  let isRangeLength = false;
  let hasMultipleCount = false;
  let countValue = 1;
  let hasLengthPart = false;
  let hasCrackPart = false;
  let isRangeCrack = false;
  let lengthMax: number | null = null;
  let lengthMin: number | null = null;

  const nextIdx = levelIdx + 1;
  if (nextIdx < rawTokens.length) {
    const nextToken = rawTokens[nextIdx];
    if (isDetailToken(nextToken)) {
      detailIdx = nextIdx;
      if (nextIdx + 1 < rawTokens.length) {
        firstRemarkIdx = nextIdx + 1;
      }
    } else {
      firstRemarkIdx = nextIdx;
    }
  }

  // 1. STAND CODE (Token 1)
  const t1 = rawTokens[standIdx];
  const t1Upper = t1.toUpperCase();
  const isT1Stand = isStandPattern(t1);
  const standToken: ParsedToken = {
    text: t1,
    isValid: isT1Stand,
    type: 'stand',
  };

  if (!isT1Stand) {
    standToken.error = `Format kode Cacat salah ("${t1}"). Harus diawali 'R', 'S', 'F', atau 'D' diikuti angka, misal S03-2 atau R20-4.`;
    entry.errors.push(standToken.error);
    entry.isValid = false;
  } else {
    entry.standCode = t1Upper;
    const baseCode = t1Upper.split('-')[0];
    
    let isKnown = false;
    let customError: string | null = null;

    if (PENDING_RULE_CODES.has(baseCode)) {
      standToken.error = `Aturan penulisan valid untuk kode cacat "${t1Upper}" akan menyusul saat aturan baru dikeluarkan. Penginputan kode cacat ini otomatis memicu error validasi.`;
      standToken.isValid = false;
      entry.errors.push(standToken.error);
      entry.isValid = false;
    } else if (baseCode in STAND_SUB_DEFECTS) {
      const allowedSub = STAND_SUB_DEFECTS[baseCode];
      if (allowedSub.includes(t1Upper)) {
        isKnown = true;
      } else {
        if (baseCode === 'R18') {
          customError = `Kode Cacat "${t1Upper}" tidak valid. Cacat R18 hanya boleh ditulis sebagai R18 biasa atau R18-1.`;
        } else {
          customError = `Kode Cacat "${t1Upper}" tidak valid. Cacat ${baseCode} wajib menggunakan salah satu sub-cacat yang valid: ${allowedSub.join(', ')}.`;
        }
      }
    } else {
      isKnown = t1Upper in STANDS_DICT;
    }

    if (!PENDING_RULE_CODES.has(baseCode)) {
      if (!isKnown) {
        standToken.error = customError || `Kode Cacat "${t1Upper}" tidak terdaftar di database standar produksi RSS Hot Rolling.`;
        standToken.isValid = false;
        entry.errors.push(standToken.error);
        entry.isValid = false;
      } else {
        // Check casing
        if (t1 !== t1Upper) {
          standToken.warning = `Gunakan huruf kapital: "${t1Upper}"`;
          standToken.suggestion = t1Upper;
          entry.warnings.push(`Huruf kecil pada kode Cacat: ubah "${t1}" menjadi "${t1Upper}"`);
        }
      }
    }
  }
  entry.tokens.push(standToken);

  // 2. DEFECT CODE / LOKASI (Token 2)
  if (hasDefectCode && defectIdx !== -1) {
    const t2 = rawTokens[defectIdx];
    const t2Upper = t2.toUpperCase();
    const isT2Defect = isDefectPattern(t2);
    const defectToken: ParsedToken = {
      text: t2,
      isValid: isT2Defect,
      type: 'defect',
    };

    if (!isT2Defect) {
      defectToken.error = `Format kode lokasi salah ("${t2}"). Harus berupa huruf 1-3 karakter, misal TC, BC, DS, OS.`;
      entry.errors.push(defectToken.error);
      entry.isValid = false;
    } else {
      const isKnown = t2Upper in DEFECTS_DICT;
      if (!isKnown) {
        defectToken.error = `Kode lokasi "${t2Upper}" tidak terdaftar di kamus referensi QM. Pilihan standar: ${Object.keys(DEFECTS_DICT).join(', ')}`;
        defectToken.isValid = false;
        entry.errors.push(defectToken.error);
        entry.isValid = false;
      } else {
        entry.defectCode = t2Upper;
        
        // S03-2 allows TC, TD, TO, TA, BC, BO, BD, BA
        const isS032 = entry.standCode === 'S03-2' || entry.standCode?.startsWith('S03-2-');
        const allowedS032Positions = ['TC', 'TD', 'TO', 'TA', 'BC', 'BO', 'BD', 'BA'];

        // S04 and R61 allow TC, TD, TO, TA, BC, BO, BD, BA, and also DA
        const isS04OrR61 = entry.standCode === 'S04' || entry.standCode?.startsWith('S04-') || entry.standCode === 'R61' || entry.standCode?.startsWith('R61-');
        const allowedS04Positions = ['TC', 'TD', 'TO', 'TA', 'BC', 'BO', 'BD', 'BA', 'DA'];
        
        // F16-1 and F16-2 only allow DA
        const isF16_1Or2 = entry.standCode === 'F16-1' || entry.standCode === 'F16-2';

        // R37 (Gelombang central) must use DA or DC
        const isR37 = entry.standCode === 'R37' || entry.standCode?.startsWith('R37-');
        const allowedR37Positions = ['DA', 'DC'];

        // R36 (Gelombang tepi) must use DD, DO, or DB
        const isR36 = entry.standCode === 'R36' || entry.standCode?.startsWith('R36-');
        const allowedR36Positions = ['DD', 'DO', 'DB'];

        // All Edge defects (including R05, R02, R04, R06, R30, R31, R32, R58, R60, S11, CC) must use DS, OS, B
        const baseStand = entry.standCode ? entry.standCode.split('-')[0].toUpperCase() : '';
        const isEdgeDefectStand = ['R02', 'R04', 'R05', 'R06', 'R30', 'R31', 'R32', 'R58', 'R60', 'S11', 'CC'].includes(baseStand);
        const allowedEdgePositions = ['DS', 'OS', 'B'];

        // Surface defects must use surface positions
        const isSurfaceDefectStand = !isEdgeDefectStand;
        const allowedSurfacePositions = ['DA', 'DC', 'DD', 'DO', 'DB', 'TA', 'BA', 'TC', 'TD', 'TO', 'BC', 'BD', 'BO'];

        if (isS032 && !allowedS032Positions.includes(t2Upper)) {
          defectToken.error = `Cacat ${entry.standCode} hanya boleh memakai kode posisi ${allowedS032Positions.join(', ')}.`;
          defectToken.isValid = false;
          entry.errors.push(defectToken.error);
          entry.isValid = false;
        } else if (isS04OrR61 && !allowedS04Positions.includes(t2Upper)) {
          defectToken.error = `Cacat ${entry.standCode} hanya boleh memakai kode posisi ${allowedS04Positions.join(', ')}.`;
          defectToken.isValid = false;
          entry.errors.push(defectToken.error);
          entry.isValid = false;
        } else if (isF16_1Or2 && t2Upper !== 'DA') {
          defectToken.error = `Cacat F16-1 dan F16-2 wajib menggunakan kode posisi/lokasi "DA" (ditemukan: "${t2Upper}").`;
          defectToken.isValid = false;
          entry.errors.push(defectToken.error);
          entry.isValid = false;
        } else if (isR37 && !allowedR37Positions.includes(t2Upper)) {
          defectToken.error = `Cacat R37 (Gelombang central) wajib menggunakan kode lokasi/posisi "DA" atau "DC" (ditemukan: "${t2Upper}").`;
          defectToken.isValid = false;
          entry.errors.push(defectToken.error);
          entry.isValid = false;
        } else if (isR36 && !allowedR36Positions.includes(t2Upper)) {
          defectToken.error = `Cacat R36 (Gelombang tepi) wajib menggunakan kode lokasi/posisi "DD", "DO", atau "DB" (ditemukan: "${t2Upper}").`;
          defectToken.isValid = false;
          entry.errors.push(defectToken.error);
          entry.isValid = false;
        } else if (isEdgeDefectStand && !allowedEdgePositions.includes(t2Upper)) {
          defectToken.error = `Cacat tepi ${entry.standCode} wajib menggunakan kode posisi/lokasi "DS" (Drive Side), "OS" (Operator Side), atau "B" (Kedua Sisi) (ditemukan: "${t2Upper}").`;
          defectToken.isValid = false;
          entry.errors.push(defectToken.error);
          entry.isValid = false;
        } else if (isSurfaceDefectStand && !allowedSurfacePositions.includes(t2Upper)) {
          defectToken.error = `Cacat permukaan ${entry.standCode} wajib menggunakan kode posisi/lokasi cacat permukaan (DA, DC, DD, DO, DB, TA, BA, TC, TD, TO, BC, BD, BO) (ditemukan: "${t2Upper}").`;
          defectToken.isValid = false;
          entry.errors.push(defectToken.error);
          entry.isValid = false;
        } else if (t2 !== t2Upper) {
          defectToken.warning = `Gunakan huruf kapital: "${t2Upper}"`;
          defectToken.suggestion = t2Upper;
          entry.warnings.push(`Huruf kecil pada kode lokasi: ubah "${t2}" menjadi "${t2Upper}"`);
        }
      }
    }
    entry.tokens.push(defectToken);
  }

  // 3. METERAN / ID CODE (Token 3)
  const t3 = rawTokens[idIdx];
  const t3Upper = t3.toUpperCase();
  const idToken: ParsedToken = {
    text: t3,
    isValid: true,
    type: 'id',
  };

  const isZJ = t3Upper === 'ZJ';
  const isM = t3Upper === 'M';
  const isNumericCoil = /^\d+$/.test(t3);
  const isThicknessSpec = /^([TW]|T\/W)\d+(\.\d+)?M$/i.test(t3);
  const isGradeSpec = /^([TW]|T\/W)\d+Q$/i.test(t3);
  const isZQSpec = /^ZQ\d+MM$/i.test(t3);

  const isValidID = isZJ || isM || isNumericCoil || isThicknessSpec || isGradeSpec || isZQSpec;

  if (!isValidID) {
    idToken.error = `Format identitas gulungan/roll/meteran salah ("${t3}"). Harus berupa nomor seri/meteran 6 digit (misal: 123456) atau kode "ZJ".`;
    idToken.isValid = false;
    entry.errors.push(idToken.error);
    entry.isValid = false;
  } else {
    entry.idCode = t3Upper;
    
    // Strict ZJ only allowed on R62 and R02-1 check
    if (isZJ) {
      const isAllowedForZJ = entry.standCode === 'R62' || entry.standCode === 'R02-1';
      if (!isAllowedForZJ) {
        idToken.error = `Kode meteran "ZJ" hanya berlaku untuk cacat R62 dan R02-1 (ditemukan pada cacat ${entry.standCode || 'Unknown'}).`;
        idToken.isValid = false;
        entry.errors.push(idToken.error);
        entry.isValid = false;
      }
    }

    // Enforce Cacat Tepi meteran rules (no 6-digit numeric, only T/W with Q/M)
    // Note: Only for general edge defects (excluding R05 and S11 which have their own rules)
    const baseStandForId = entry.standCode ? entry.standCode.split('-')[0].toUpperCase() : '';
    const isGenEdgeDefectForId = ['R02', 'R04', 'R06', 'R30', 'R31', 'R32', 'R58', 'R60'].includes(baseStandForId);

    if (isGenEdgeDefectForId) {
      if (isNumericCoil) {
        idToken.error = `Format cacat tepi ${entry.standCode} tidak boleh menggunakan format meteran 6-digit. Hanya bisa menggunakan format T (kepala), W (ekor), atau T/W (kepala & ekor) dengan keterangan Q (lingkaran) dan M (meter) (misal: T1M, W4Q, T/W3Q).`;
        idToken.isValid = false;
        entry.errors.push(idToken.error);
        entry.isValid = false;
      } else if (!isThicknessSpec && !isGradeSpec) {
        const isZJAllowed = isZJ && (entry.standCode === 'R02-1' || entry.standCode?.startsWith('R02-1-'));
        if (!isZJAllowed) {
          idToken.error = `Cacat tepi ${entry.standCode} wajib menggunakan format T (kepala), W (ekor), atau T/W (kepala & ekor) dengan keterangan Q (lingkaran) atau M (meter) (misal: T1M, W4Q, T/W3Q).`;
          idToken.isValid = false;
          entry.errors.push(idToken.error);
          entry.isValid = false;
        }
      }
    }

    // Strict 6-digit meteran check if it is numeric
    if (isNumericCoil && !isGenEdgeDefectForId) {
      if (t3.length !== 6) {
        idToken.error = `Penulisan lokasi meteran wajib 6 digit (3 angka pertama sampai 3 angka terakhir, misal: 123456). Ditemukan ${t3.length} digit: "${t3}".`;
        idToken.isValid = false;
        entry.errors.push(idToken.error);
        entry.isValid = false;
      } else {
        const startMeter = parseInt(t3.substring(0, 3), 10);
        const endMeter = parseInt(t3.substring(3, 6), 10);
        if (startMeter > endMeter) {
          idToken.error = `3 angka pertama meteran ("${t3.substring(0, 3)}") harus lebih kecil atau sama dengan 3 angka terakhir ("${t3.substring(3, 6)}") (misal: 123456).`;
          idToken.isValid = false;
          entry.errors.push(idToken.error);
          entry.isValid = false;
        }
      }
    }

    if (t3 !== t3Upper) {
      idToken.warning = `Gunakan huruf kapital: "${t3Upper}"`;
      idToken.suggestion = t3Upper;
      entry.warnings.push(`Huruf kecil pada kode identitas: ubah "${t3}" menjadi "${t3Upper}"`);
    }
  }
  entry.tokens.push(idToken);

  // 4. TINGKAT CACAT / SEVERITY LEVEL (Token 4)
  const isR05 = entry.standCode === 'R05' || entry.standCode?.startsWith('R05-');
  const isCC = entry.standCode === 'CC' || entry.standCode?.startsWith('CC-');
  const isR05OrCC = isR05 || isCC;
  const hasLevel = !isR05OrCC;
  let r05HasLevel = false;
  let r05LevelVal = '';

  const t4 = rawTokens[levelIdx];
  let levelPart = '';
  let detailPart = '';
  let isT4ValidLevel = false;

  const isR01 = entry.standCode === 'R01' || entry.standCode?.startsWith('R01-');
  const isR03 = entry.standCode === 'R03' || entry.standCode?.startsWith('R03-');
  const allowedLevels = (isR01 || isR03) ? ['L', 'M', 'H', 'S', 'BD'] : ['L', 'M', 'H', 'S'];

  if (hasLevel) {
    if (t4) {
      const slashIdx = t4.indexOf('/');
      if (slashIdx !== -1) {
        levelPart = t4.substring(0, slashIdx);
        detailPart = t4.substring(slashIdx); // starts with '/'
      } else {
        levelPart = t4;
      }
    }
    const levelPartUpper = levelPart.toUpperCase();
    isT4ValidLevel = allowedLevels.includes(levelPartUpper);
  } else {
    // For R05 or CC, there's no level. The entire t4 is the detail part.
    if (t4) {
      detailPart = t4;
    }
    if (isR05 && rawTokens.length > 4 && ['L', 'M', 'H', 'S'].includes(rawTokens[4].toUpperCase())) {
      r05HasLevel = true;
      r05LevelVal = rawTokens[4].toUpperCase();
      entry.severityLevel = r05LevelVal as any;
    }
  }

  // Check if there is a separate detail token (meaning they used space before detail, e.g. "H /JD" or "H JD")
  let hasSeparateDetail = false;
  let separateDetailToken = '';
  const sepNextIdx = levelIdx + 1;
  if (sepNextIdx < rawTokens.length) {
    const nextToken = rawTokens[sepNextIdx];
    if (isDetailToken(nextToken) || nextToken.startsWith('/')) {
      hasSeparateDetail = true;
      separateDetailToken = nextToken;
    }
  }

  if (hasSeparateDetail && hasLevel) {
    const isJYQCSeparated = /^JYQC$/i.test(separateDetailToken.replace(/^\//, ''));
    if (isJYQCSeparated) {
      if (detailPart) {
        detailPart += '/' + separateDetailToken.replace(/^\//, '').toUpperCase();
      } else {
        detailPart = '/' + separateDetailToken.replace(/^\//, '').toUpperCase();
      }
    } else {
      // Flag format error as the old spaced format is now invalid
      const errorMsg = `Format penulisan rincian detail salah. Parameter detail wajib disambung langsung pada tingkat cacat dengan garis miring tanpa spasi (contoh: "${levelPart}${separateDetailToken.startsWith('/') ? '' : '/'}${separateDetailToken}" bukan "${levelPart} ${separateDetailToken}").`;
      entry.errors.push(errorMsg);
      entry.isValid = false;
      
      detailPart = separateDetailToken;
    }
  }

  if (hasSeparateDetail) {
    firstRemarkIdx = levelIdx + 2;
  } else {
    firstRemarkIdx = levelIdx + 1;
  }

  if (isR05 && r05HasLevel) {
    firstRemarkIdx = 5;
  }

  if (hasLevel) {
    const levelToken: ParsedToken = {
      text: levelPart,
      isValid: isT4ValidLevel,
      type: 'detail', // Keep type 'detail' to preserve compatible styles/visualizer
    };

    if (!isT4ValidLevel) {
      levelToken.error = `Format tingkat cacat salah ("${levelPart}"). Hanya boleh bernilai: ${allowedLevels.join(', ')}.`;
      entry.errors.push(levelToken.error);
      entry.isValid = false;
    } else {
      const levelPartUpper = levelPart.toUpperCase();
      entry.severityLevel = levelPartUpper as any;
      
      // Check specific limits
      const isS032 = entry.standCode === 'S03-2' || entry.standCode?.startsWith('S03-2-');
      const isS04OrR61 = entry.standCode === 'S04' || entry.standCode?.startsWith('S04-') || entry.standCode === 'R61' || entry.standCode?.startsWith('R61-');
      if (isS032) {
        const allowed = ['H', 'S'];
        if (!allowed.includes(levelPartUpper)) {
          levelToken.error = `Tingkat cacat S03-2 hanya boleh memakai tingkat keparahan H atau S (ditemukan: "${levelPartUpper}").`;
          levelToken.isValid = false;
          entry.errors.push(levelToken.error);
          entry.isValid = false;
        }
      } else if (isS04OrR61) {
        const allowed = ['M', 'H', 'S'];
        if (!allowed.includes(levelPartUpper)) {
          levelToken.error = `Tingkat cacat ${entry.standCode} hanya boleh memakai tingkat keparahan M, H, atau S (ditemukan: "${levelPartUpper}").`;
          levelToken.isValid = false;
          entry.errors.push(levelToken.error);
          entry.isValid = false;
        }
      }

      if (levelPart !== levelPartUpper) {
        levelToken.warning = `Gunakan huruf kapital: "${levelPartUpper}"`;
        levelToken.suggestion = levelPartUpper;
        entry.warnings.push(`Huruf kecil pada tingkat cacat: ubah "${levelPart}" menjadi "${levelPartUpper}"`);
      }
    }
    entry.tokens.push(levelToken);
  }

  // 5. DETAILS / POSITIONS AND PARAMETERS (Token 5)
  if (detailPart) {
    const detailToken: ParsedToken = {
      text: detailPart,
      isValid: true,
      type: 'detail',
    };

    const hasLeadingSlash = detailPart.startsWith('/');
    if (!hasLeadingSlash && !isR05OrCC) {
      detailToken.error = `Format rincian/detail salah ("${detailPart}"). Harus diawali dengan tanda garis miring '/' (contoh: "/1M/K20MM" atau "/JD").`;
      detailToken.isValid = false;
      entry.errors.push(detailToken.error);
      entry.isValid = false;
    } else {
      const detailCore = hasLeadingSlash ? detailPart.substring(1).toUpperCase() : detailPart.toUpperCase();
      const parts = detailCore.split('/');
      
      let allPartsValid = true;
      const partErrors: string[] = [];

      singleLength = null;
      isRangeLength = false;
      hasMultipleCount = false;
      countValue = 1;
      hasLengthPart = false;
      hasCrackPart = false;
      isRangeCrack = false;
      lengthMax = null;
      lengthMin = null;

      parts.forEach((part) => {
        if (!part) return;

        const isCount = /^\d+C$/i.test(part);
        const isLength = /^\d+(\.\d+)?(-(\d+(\.\d+)?))?M$/i.test(part);
        const isCrack = /^K\d+(-\d+)?MM$/i.test(part);
        const isJointBending = /^JB\d+(-\d+)?MM$/i.test(part);
        const isMMUnit = /^\d+MM$/i.test(part);
        const isJD = /^JD$/i.test(part);
        const isSD = /^SD\d+(-\d+)?MM$/i.test(part);
        const isZQ = /^ZQ\d{4}MM$/i.test(part);
        const isBD = /^BD$/i.test(part);
        const isCustomSpec = /^(PZ|PK|PB|PH)\d+(\.\d+)?(-(\d+(\.\d+)?))?MM$/i.test(part);
        const isJYQC = /^JYQC$/i.test(part);

        const isCrackPrefix = /^K$/i.test(part);
        const isCrackTypo = /^K\d+(-\d+)?$/i.test(part);
        const isJBPrefix = /^JB$/i.test(part);
        const isJBTypo = /^JB\d+(-\d+)?$/i.test(part);
        const isSDPrefix = /^SD$/i.test(part);
        const isSDTypo = /^SD\d+(-\d+)?$/i.test(part);
        const isZQPrefix = /^ZQ$/i.test(part);
        const isZQTypoNoMM = /^ZQ\d+$/i.test(part);
        const isZQWithMMButNot4Digits = /^ZQ\d+MM$/i.test(part) && !/^ZQ\d{4}MM$/i.test(part);

        const isThisPartValid = isCount || isLength || isCrack || isJointBending || isMMUnit || isJD || isSD || isZQ || isBD || isCustomSpec || isJYQC;

        if (isThisPartValid) {
          if (isJYQC) {
            const baseStand = entry.standCode ? entry.standCode.split('-')[0].toUpperCase() : '';
            const isJYQCAllowed = isYwi && ['R18', 'S04', 'R61', 'R52'].includes(baseStand);
            if (!isJYQCAllowed) {
              if (!isYwi) {
                partErrors.push(`Kode tambahan "JYQC" hanya diperbolehkan pada pengecekan YWI.`);
              } else {
                partErrors.push(`Kode detail "JYQC" hanya diperbolehkan khusus untuk cacat R18, S04, R61, dan R52.`);
              }
              allPartsValid = false;
            } else if (hasSiblingCjx) {
              partErrors.push(`Pada pengecekan YWI, jika salah satu cacat sudah mencantumkan "CJX", maka cacat lainnya tidak perlu lagi ditambahkan "JYQC" (cukup ditulis sampai tingkat cacat saja).`);
              allPartsValid = false;
            }
          }
          if (isLength) {
            const isS03OrS04OrR61 = entry.standCode === 'S03' || entry.standCode?.startsWith('S03-') ||
                                    entry.standCode === 'S04' || entry.standCode?.startsWith('S04-') ||
                                    entry.standCode === 'R61' || entry.standCode?.startsWith('R61-');
            if (!isS03OrS04OrR61) {
              partErrors.push(`Penulisan panjang cacat (...M) hanya diperbolehkan untuk cacat S03, S04, dan R61.`);
              allPartsValid = false;
            }
          }
          if (isCrack) {
            const isAllowedForCrack = entry.standCode === 'S03' || entry.standCode?.startsWith('S03-') ||
                                      entry.standCode === 'S04' || entry.standCode?.startsWith('S04-') ||
                                      entry.standCode === 'R61' || entry.standCode?.startsWith('R61-') ||
                                      entry.standCode === 'R52' || entry.standCode?.startsWith('R52-') ||
                                      entry.standCode === 'R18' || entry.standCode?.startsWith('R18-');
            if (!isAllowedForCrack) {
              partErrors.push(`Penulisan lebar cacat (K...MM) hanya diperbolehkan untuk cacat S03, S04, R61, R52, dan R18.`);
              allPartsValid = false;
            }
          }
          if (isBD) {
            partErrors.push(`Kode detail "BD" (Gelombang) sekarang tidak diperbolehkan sebagai rincian. Gunakan kode BD langsung sebagai tingkat cacat (misal: "R01-3 DA 001080 BD" atau "R03-1 DA 001080 BD").`);
            allPartsValid = false;
          }
          if (isCustomSpec) {
            const specCode = part.substring(0, 2).toUpperCase();
            const isR03 = entry.standCode === 'R03' || entry.standCode?.startsWith('R03-');
            const isR01 = entry.standCode === 'R01' || entry.standCode?.startsWith('R01-');
            const isF16 = entry.standCode === 'F16' || entry.standCode?.startsWith('F16-');
            const isF18 = entry.standCode === 'F18' || entry.standCode?.startsWith('F18-');

            if (specCode === 'PZ' || specCode === 'PK') {
              if (!isR01 && !isF16 && !isF18) {
                partErrors.push(`Kode detail "${specCode}" hanya diperbolehkan khusus untuk cacat R01, F16, dan F18.`);
                allPartsValid = false;
              }
            } else if (specCode === 'PB' || specCode === 'PH') {
              if (!isR03) {
                partErrors.push(`Kode detail "${specCode}" hanya diperbolehkan khusus untuk cacat R03.`);
                allPartsValid = false;
              }
            }

            // Validate range ordering for custom spec details
            const rangeMatch = part.match(/^(PZ|PK|PB|PH)(\d+(?:\.\d+)?)-(\d+(?:\.\d+)?)MM$/i);
            if (rangeMatch) {
              const low = parseFloat(rangeMatch[2]);
              const high = parseFloat(rangeMatch[3]);
              if (low > high) {
                partErrors.push(`Format rentang detail ${specCode} terbalik (terkecil harus di depan, misal: "${specCode}${high}-${low}MM", bukan "${specCode}${low}-${high}MM").`);
                allPartsValid = false;
              }
            }
          }
          if (isSD) {
            const isS11 = entry.standCode === 'S11' || entry.standCode?.startsWith('S11-');
            if (!isS11) {
              partErrors.push(`Kode detail "SD" (Kedalaman) hanya diperbolehkan khusus untuk cacat S11.`);
              allPartsValid = false;
            }
          }
          if (isZQ) {
            const isR13OrR23 = entry.standCode === 'R13' || entry.standCode?.startsWith('R13-') || 
                               entry.standCode === 'R23' || entry.standCode?.startsWith('R23-');
            if (!isR13OrR23) {
              partErrors.push(`Kode detail "ZQ" (Siklus) hanya diperbolehkan khusus untuk cacat R13 and R23.`);
              allPartsValid = false;
            }
          }
          if (isMMUnit) {
            if (!isR05OrCC) {
              partErrors.push(`Kode detail ukuran milimeter langsung (tanpa prefix, misal: "90MM") hanya diperbolehkan khusus untuk cacat R05 atau CC.`);
              allPartsValid = false;
            }
          }
          if (isJD) {
            const allowedJDStands = ['R23', 'R11', 'R20-2', 'R51', 'D03', 'D21', 'D38'];
            const isStandAllowedForJD = allowedJDStands.some(allowed => 
              entry.standCode === allowed || entry.standCode?.startsWith(allowed + '-')
            );
            if (!isStandAllowedForJD) {
              partErrors.push(`Kode detail "JD" (Cacat berkelanjutan) hanya diperbolehkan khusus untuk cacat R23, R11, R20-2, R51, D03, D21, dan D38.`);
              allPartsValid = false;
            }
          }

          // Gather metrics for validations
          if (isCount) {
            const countMatch = /^(\d+)C$/i.exec(part);
            if (countMatch) {
              countValue = parseInt(countMatch[1], 10);
              if (countValue > 1) {
                hasMultipleCount = true;
              }
            }
          }

          if (isLength) {
            const lengthRangeMatch = /^(\d+(\.\d+)?)-(\d+(\.\d+)?)M$/i.exec(part);
            if (lengthRangeMatch) {
              hasLengthPart = true;
              isRangeLength = true;
              const startVal = parseFloat(lengthRangeMatch[1]);
              const endVal = parseFloat(lengthRangeMatch[3]);
              lengthMin = Math.min(startVal, endVal);
              lengthMax = Math.max(startVal, endVal);
              if (startVal > endVal) {
                partErrors.push(`Format rentang panjang cacat terbalik (terpendek harus di depan, misal: "0.4-2.9M").`);
                allPartsValid = false;
              }
            } else {
              hasLengthPart = true;
              const singleM = /^(\d+(\.\d+)?)M$/i.exec(part);
              if (singleM) {
                singleLength = parseFloat(singleM[1]);
                lengthMax = singleLength;
                lengthMin = singleLength;
              }
            }
          }

          if (isCrack) {
            const crackRangeMatch = /^K(\d+)-(\d+)MM$/i.exec(part);
            if (crackRangeMatch) {
              hasCrackPart = true;
              isRangeCrack = true;
              const startVal = parseInt(crackRangeMatch[1], 10);
              const endVal = parseInt(crackRangeMatch[2], 10);
              if (startVal > endVal) {
                partErrors.push(`Format rentang kelebaran K terbalik (terkecil harus di depan, misal: "K10-20MM").`);
                allPartsValid = false;
              }
            } else {
              hasCrackPart = true;
            }
          }

          if (isJointBending) {
            const jbRangeMatch = /^JB(\d+)-(\d+)MM$/i.exec(part);
            if (jbRangeMatch) {
              const startVal = parseInt(jbRangeMatch[1], 10);
              const endVal = parseInt(jbRangeMatch[2], 10);
              if (startVal > endVal) {
                partErrors.push(`Format rentang jarak samping JB terbalik (terkecil harus di depan, misal: "JB10-20MM").`);
                allPartsValid = false;
              }
            }
          }

          if (isSD) {
            const sdRangeMatch = /^SD(\d+)-(\d+)MM$/i.exec(part);
            if (sdRangeMatch) {
              const startVal = parseInt(sdRangeMatch[1], 10);
              const endVal = parseInt(sdRangeMatch[2], 10);
              if (startVal > endVal) {
                partErrors.push(`Format rentang kedalaman SD terbalik (terkecil harus di depan, misal: "SD10-20MM").`);
                allPartsValid = false;
              }
            }
          }

        } else {
          allPartsValid = false;
          if (isCrackPrefix) {
            partErrors.push(`Kode detail "K" wajib dilengkapi nilai ukuran kelebaran (misal: "K20MM").`);
          } else if (isCrackTypo) {
            partErrors.push(`Cacat penulisan kode Kelebaran K: "${part}" kurang satuan "MM" (misal: "${part.toUpperCase()}MM").`);
          } else if (isJBPrefix) {
            partErrors.push(`Kode detail "JB" wajib dilengkapi nilai jarak samping (misal: "JB10MM").`);
          } else if (isJBTypo) {
            partErrors.push(`Cacat penulisan kode Jarak Samping JB: "${part}" kurang satuan "MM" (misal: "${part.toUpperCase()}MM").`);
          } else if (isSDPrefix) {
            partErrors.push(`Kode detail "SD" wajib dilengkapi nilai kedalaman (misal: "SD20MM").`);
          } else if (isSDTypo) {
            partErrors.push(`Cacat penulisan kode Kedalaman SD: "${part}" kurang satuan "MM" (misal: "${part.toUpperCase()}MM").`);
          } else if (isZQPrefix) {
            partErrors.push(`Kode detail "ZQ" wajib dilengkapi 4 digit nilai siklus dan satuan "MM" (misal: "ZQ1900MM").`);
          } else if (isZQTypoNoMM) {
            partErrors.push(`Cacat penulisan kode Lebar/Siklus ZQ: "${part}" kurang satuan "MM" (misal: "${part.toUpperCase()}MM").`);
          } else if (isZQWithMMButNot4Digits) {
            partErrors.push(`Kode ZQ wajib berupa 4 digit angka diikuti "MM" (misal: "ZQ1900MM").`);
          } else {
            partErrors.push(`Bagian parameter "${part}" tidak dikenali formatnya.`);
          }
        }
      });

      // Check mandatory S03, S04, and R61 length and width
      const isS03OrS04 = entry.standCode?.startsWith('S03') || entry.standCode?.startsWith('S04') || entry.standCode?.startsWith('R61');
      if (isS03OrS04) {
        if (!hasLengthPart || !hasCrackPart) {
          partErrors.push(`Penulisan cacat ${entry.standCode} wajib mencantumkan panjang (misal: 1M) dan lebar/kelebaran cacat (misal: K20MM).`);
          allPartsValid = false;
        }
      }

      // Recurring event check: if count > 1, any specified length/width details must be ranges
      if (countValue > 1) {
        const isR52OrR18_detail = entry.standCode === 'R52' || entry.standCode?.startsWith('R52-') ||
                                  entry.standCode === 'R18' || entry.standCode?.startsWith('R18-');
        if (hasLengthPart && !isRangeLength) {
          partErrors.push(`Jika terdapat lebih dari 1 kemunculan (misal: "${countValue}C"), maka detail tambahan panjang cacat wajib memiliki rentang selisih terpendek dan terpanjang (misal: "0.5-2M" bukan "${singleLength !== null ? singleLength + 'M' : ''}").`);
          allPartsValid = false;
        }
        if (hasCrackPart && !isRangeCrack && !isR52OrR18_detail) {
          partErrors.push(`Jika terdapat lebih dari 1 kemunculan (misal: "${countValue}C"), maka detail tambahan lebar cacat wajib memiliki rentang selisih terpendek dan terpanjang (misal: "K8-10MM" atau "K10-20MM" bukan "K20MM").`);
          allPartsValid = false;
        }
      }

      // Check meteran difference consistency
      if (entry.idCode && /^\d{6}$/.test(entry.idCode)) {
        const startMeter = parseInt(entry.idCode.substring(0, 3), 10);
        const endMeter = parseInt(entry.idCode.substring(3, 6), 10);
        const diff = endMeter - startMeter;

        const isS03OrS04 = entry.standCode?.startsWith('S03') || entry.standCode?.startsWith('S04') || entry.standCode?.startsWith('R61');
        const isR52OrR18 = entry.standCode === 'R52' || entry.standCode?.startsWith('R52-') ||
                            entry.standCode === 'R18' || entry.standCode?.startsWith('R18-');

        if (isS03OrS04) {
          if (diff > 0) {
            if (hasMultipleCount) {
              // S03/S04/R61 with multiple count (C)
              if (!isRangeLength) {
                partErrors.push(`Cacat ${entry.standCode} dengan jumlah kemunculan "${countValue}C" wajib mencantumkan rentang panjang cacat, bukan panjang tunggal (misal: "0.5-1.5M").`);
                allPartsValid = false;
              } else {
                const minSum = lengthMin + lengthMax + (countValue - 2) * lengthMin;
                const rentangMin = Math.ceil(minSum);
                const isAccumulatedValid = diff >= rentangMin;
                
                if (!isAccumulatedValid) {
                  partErrors.push(`Untuk cacat ${entry.standCode} dengan rentang meteran ${diff} meter dan detail ${countValue}C dengan panjang ${lengthMin}-${lengthMax}M, total akumulasi panjang cacat diperkirakan minimal ${minSum.toFixed(1)}M, sehingga rentang meteran wajib bernilai minimal ${rentangMin} meter.`);
                  allPartsValid = false;
                }
              }
            } else {
              // S03/S04 without multiple count (C)
              if (singleLength !== null && !isRangeLength) {
                const roundedSingleLength = Math.round(singleLength);
                const isDiffValid = (diff === roundedSingleLength || diff === roundedSingleLength - 1);
                if (!isDiffValid) {
                  partErrors.push(`Cacat ${entry.standCode} dengan rentang meteran ${diff} meter dan panjang tunggal ${singleLength}M tidak cocok. Jika panjang cacat tunggal (${roundedSingleLength} meter) tidak sama atau terlalu jauh dari rentang meteran (${diff} meter), maka wajib ditambahkan detail jumlah cacat C (misal: "${entry.standCode} ${entry.defectCode || 'TC'} ${entry.idCode} H/3C/0.5-1.5M/K10-20MM").`);
                  allPartsValid = false;
                }
              } else {
                partErrors.push(`Cacat ${entry.standCode} yang memiliki rentang meteran ${diff} meter wajib mencantumkan panjang cacat tunggal yang sesuai (misal: "${diff}M") atau detail jumlah cacat C.`);
                allPartsValid = false;
              }
            }
          }
        } else if (isR52OrR18) {
          if (diff > 0) {
            if (!hasMultipleCount) {
              partErrors.push(`Cacat ${entry.standCode} jika meterannya memiliki rentang jarak (${diff} meter) maka wajib ditambahkan detail jumlah cacat C (misal: "2C" atau "3C", contoh: "${entry.standCode} ${entry.defectCode || 'TC'} ${entry.idCode} H/2C").`);
              allPartsValid = false;
            }
          }
        } else {
          // General check for other defects
          if (singleLength !== null && !isRangeLength && !hasMultipleCount) {
            const roundedLength = Math.round(singleLength);
            const minDiff = Math.max(0, roundedLength - 2);
            const maxDiff = roundedLength + 1;
            const isDiffValid = (diff >= minDiff && diff <= maxDiff);
            
            if (!isDiffValid) {
              partErrors.push(`Selisih meteran (${diff} meter) terlalu jauh dari panjang cacat ${singleLength}M (seharusnya selisihnya berkisar antara ${minDiff} sampai ${maxDiff} meter, misal meteran ditulis: ${entry.idCode.substring(0, 3)}${String(startMeter + roundedLength).padStart(3, '0')}).`);
              allPartsValid = false;
            }
          }

          // Check multiple counts missing check for other defects
          const isTargetForMultiDefect = entry.standCode === 'R52' || entry.standCode?.startsWith('R52-') ||
                                         entry.standCode?.startsWith('S03') || entry.standCode?.startsWith('S04') ||
                                         entry.standCode?.startsWith('R61');
          if (isTargetForMultiDefect && diff > 0 && !hasMultipleCount) {
            let isMismatchedSingleLength = false;
            if (singleLength !== null && !isRangeLength) {
              const roundedLength = Math.round(singleLength);
              if (diff > roundedLength) {
                isMismatchedSingleLength = true;
              }
            }
            const isNoLengthSpecified = singleLength === null && !isRangeLength;
            
            if (isMismatchedSingleLength || isNoLengthSpecified) {
              partErrors.push(`Cacat ${entry.standCode} yang muncul lebih dari 1 kali (tersebar di beberapa meteran dengan selisih ${diff} meter) wajib mencantumkan jumlah cacat, misal: "2C", "6C", atau "30C" (misal: ${entry.standCode} ${entry.defectCode ? entry.defectCode + ' ' : ''}${entry.idCode} H/3C).`);
              allPartsValid = false;
            }
          }
        }
      }

      if (!allPartsValid) {
        detailToken.error = `Format parameter rincian tidak valid ("${detailPart}"). ${partErrors.join(' ')}`;
        entry.errors.push(detailToken.error);
        entry.isValid = false;
        detailToken.isValid = false;
      } else {
        entry.details = detailCore;
        const detailPartUpper = detailPart.toUpperCase();
        if (detailPart !== detailPartUpper) {
          detailToken.warning = `Gunakan huruf kapital: "${detailPartUpper}"`;
          detailToken.suggestion = detailPartUpper;
          entry.warnings.push(`Huruf kecil dalam parameter rincian: ubah "${detailPart}" menjadi "${detailPartUpper}"`);
        }
      }
    }
    entry.tokens.push(detailToken);

    if (isR05 && r05HasLevel) {
      const r05LevelToken: ParsedToken = {
        text: rawTokens[4],
        isValid: true,
        type: 'detail',
      };
      if (rawTokens[4] !== r05LevelVal) {
        r05LevelToken.warning = `Gunakan huruf kapital: "${r05LevelVal}"`;
        r05LevelToken.suggestion = r05LevelVal;
        entry.warnings.push(`Huruf kecil pada tingkat cacat: ubah "${rawTokens[4]}" menjadi "${r05LevelVal}"`);
      }
      entry.tokens.push(r05LevelToken);
    }
  }

  // 6. ADDITIONAL REMARKS / STATUS (Token 6 and onwards)
  const allowedRemarks = ['ZL', 'CJX', 'YCL', 'YQC', 'JEJ'];
  if (isR05) {
    allowedRemarks.push('M');
  }
  const baseStandForJYQC = entry.standCode ? entry.standCode.split('-')[0].toUpperCase() : '';
  const isJYQCAllowed = isYwi && ['R18', 'S04', 'R61', 'R52'].includes(baseStandForJYQC);
  if (isJYQCAllowed) {
    allowedRemarks.push('JYQC');
  }
  const parsedRemarks: string[] = [];
  const isF16 = entry.standCode === 'F16-1' || entry.standCode === 'F16-2';

  let remarkIdx = firstRemarkIdx;
  if (remarkIdx !== -1) {
    while (remarkIdx < rawTokens.length) {
      const tr = rawTokens[remarkIdx];
      const trUpper = tr.toUpperCase();
      const remarkToken: ParsedToken = {
        text: tr,
        isValid: true,
        type: 'remark',
      };

      const isF16Allowed = isF16 && (
        tr === ',' ||
        tr === '，' ||
        /[\u4e00-\u9fa5]/.test(tr) ||
        remarkIdx >= 5
      );

      const isYQCWithMeter = /^YQC(\d+M)?$/i.test(trUpper);
      const isKnownRemark = allowedRemarks.includes(trUpper) || isYQCWithMeter || isF16Allowed;
      if (!isKnownRemark) {
        remarkToken.isValid = false;
        if (trUpper === 'JYQC') {
          if (!isYwi) {
            remarkToken.error = `Keterangan tambahan "JYQC" hanya diperbolehkan pada pengecekan YWI.`;
          } else if (hasSiblingCjx) {
            remarkToken.error = `Pada pengecekan YWI, jika salah satu cacat sudah mencantumkan "CJX", maka cacat lainnya tidak perlu lagi ditambahkan "JYQC" (cukup ditulis sampai tingkat cacat saja).`;
          } else {
            remarkToken.error = `Keterangan tambahan "JYQC" wajib ditulis setelah garis miring "/" dan disambung dengan tingkat cacat atau detail tambahan lainnya (contoh: "H/JYQC" atau "H/2C/JYQC").`;
          }
        } else {
          remarkToken.error = isR05OrCC
            ? `Keterangan tambahan "${tr}" tidak valid. Pilihan standar setelah rincian/tingkat keparahan: ZL, CJX, YCL, YQC, JEJ, M.`
            : `Keterangan tambahan "${tr}" tidak valid. Pilihan standar setelah rincian/tingkat keparahan: ZL, CJX, YCL, YQC, JEJ.`;
        }
        entry.errors.push(remarkToken.error);
        entry.isValid = false;
      } else {
        if (trUpper === 'JYQC' && hasSiblingCjx) {
          remarkToken.isValid = false;
          remarkToken.error = `Pada pengecekan YWI, jika salah satu cacat sudah mencantumkan "CJX", maka cacat lainnya tidak perlu lagi ditambahkan "JYQC" (cukup ditulis sampai tingkat cacat saja).`;
          entry.errors.push(remarkToken.error);
          entry.isValid = false;
        }
        parsedRemarks.push(isF16Allowed ? tr : trUpper);
        if (!isF16Allowed && tr !== trUpper) {
          remarkToken.warning = `Gunakan huruf kapital: "${trUpper}"`;
          remarkToken.suggestion = trUpper;
          entry.warnings.push(`Huruf kecil pada keterangan tambahan: ubah "${tr}" menjadi "${trUpper}"`);
        }
      }
      entry.tokens.push(remarkToken);
      remarkIdx++;
    }
  }

  if (parsedRemarks.length > 0) {
    entry.remarks = parsedRemarks.join(' ');
  }

  if (extractedRemarks.length > 0) {
    extractedRemarks.forEach((rem) => {
      entry.tokens.push({
        text: ',',
        isValid: !rem.separatorError,
        type: 'remark',
        error: rem.separatorError || undefined,
      });
      entry.tokens.push({
        text: rem.text || rem.rawText,
        isValid: rem.isValid,
        type: 'remark',
        error: rem.error || rem.separatorError || undefined,
        warning: rem.warning || undefined,
      });
      if (rem.separatorError) {
        entry.isValid = false;
        entry.errors.push(rem.separatorError);
      }
      if (rem.error) {
        entry.isValid = false;
        entry.errors.push(rem.error);
      }
      if (rem.warning) {
        entry.warnings.push(rem.warning);
      }
    });

    const fullRemarksText = extractedRemarks.map(r => r.text || r.rawText).join(' , ');
    if (entry.remarks) {
      entry.remarks += ` , ${fullRemarksText}`;
    } else {
      entry.remarks = fullRemarksText;
    }
  }

  // 7. OVERARCHING CONSTRAINTS AND ENFORCEMENT OF DICTIONARY RULES
  if (isR01) {
    if (entry.severityLevel === 'BD') {
      // Wave type: no details allowed
      if (entry.details) {
        entry.errors.push(`Cacat R01 jenis gelombang (tingkat keparahan BD) tidak boleh memiliki rincian detail (ditemukan: "${entry.details}").`);
        entry.isValid = false;
      }
    } else if (['L', 'M', 'H', 'S'].includes(entry.severityLevel || '')) {
      // Ordinary type: must have details, and must have PZ or PK
      if (!entry.details) {
        entry.errors.push(`Cacat R01 jenis biasa wajib mencantumkan rincian detail parameter PZ atau PK (misal: "PZ10MM" atau "PK10MM").`);
        entry.isValid = false;
      } else {
        const parts = entry.details.split('/');
        const hasPZorPK = parts.some(part => /^P[ZK]\d+(\.\d+)?(-(\d+(\.\d+)?))?MM$/i.test(part));
        if (!hasPZorPK) {
          entry.errors.push(`Rincian detail cacat R01 jenis biasa wajib menggunakan parameter PZ atau PK (misal: "PZ10MM" atau "PK10MM").`);
          entry.isValid = false;
        }
      }
    }
  }

  if (isR05) {
    if (!entry.details) {
      entry.errors.push(`Cacat R05 wajib mencantumkan rincian detail ukuran kelebaran skoliosis gulungan dalam satuan MM (misal: "90MM").`);
      entry.isValid = false;
    } else {
      const parts = entry.details.split('/');
      const hasMMUnit = parts.some(part => /^\d+MM$/i.test(part));
      if (!hasMMUnit) {
        entry.errors.push(`Rincian detail cacat R05 wajib memiliki ukuran kelebaran skoliosis dalam satuan MM (misal: "90MM").`);
        entry.isValid = false;
      }
    }

    const hasZLorYCL = parsedRemarks.includes('ZL') || parsedRemarks.includes('YCL') ||
                       (entry.remarks && (
                         entry.remarks.toUpperCase().split(/\s+/).includes('ZL') || 
                         entry.remarks.toUpperCase().split(/\s+/).includes('YCL')
                       ));
    const hasMLevel = parsedRemarks.includes('M') || 
                      (entry.remarks && entry.remarks.toUpperCase().split(/\s+/).includes('M'));

    if (!hasZLorYCL && !hasMLevel && !r05HasLevel) {
      entry.errors.push(`Penulisan cacat R05 wajib diikuti detail tambahan ZL, YCL, tingkat M, atau tingkat cacat lainnya setelah detail kelebaran skoliosis (misal: "R05 DS W1Q 90MM ZL", "R05 DS T3Q 70MM M" atau "R05 DS T4Q 100MM H YCL").`);
      entry.isValid = false;
    }

    if (hasMLevel && !r05HasLevel) {
      entry.severityLevel = 'M';
    }
  }

  if (isCC) {
    if (!entry.details) {
      entry.errors.push(`Cacat CC wajib mencantumkan rincian detail ukuran kelebaran dalam satuan MM (misal: "30MM").`);
      entry.isValid = false;
    } else {
      const parts = entry.details.split('/');
      const hasMMUnit = parts.some(part => /^\d+MM$/i.test(part));
      if (!hasMMUnit) {
        entry.errors.push(`Rincian detail cacat CC wajib memiliki ukuran kelebaran dalam satuan MM (misal: "30MM").`);
        entry.isValid = false;
      }
    }
    if (entry.severityLevel) {
      entry.errors.push(`Cacat CC tidak diperbolehkan memiliki tingkat cacat (ditemukan: "${entry.severityLevel}").`);
      entry.isValid = false;
    }
  }

  if (isR03) {
    if (entry.severityLevel === 'BD') {
      // Wave type: no details allowed
      if (entry.details) {
        entry.errors.push(`Cacat R03 jenis gelombang (tingkat keparahan BD) tidak boleh memiliki rincian detail (ditemukan: "${entry.details}").`);
        entry.isValid = false;
      }
    } else if (['L', 'M', 'H', 'S'].includes(entry.severityLevel || '')) {
      // Ordinary type: must have details, and must have PH or PB
      if (!entry.details) {
        entry.errors.push(`Cacat R03 jenis biasa wajib mencantumkan rincian detail dengan parameter PH (menebal) atau PB (menipis) (misal: "PH0.05-0.08MM").`);
        entry.isValid = false;
      } else {
        const parts = entry.details.split('/');
        const hasPBorPH = parts.some(part => /^P[BH]\d+(\.\d+)?(-(\d+(\.\d+)?))?MM$/i.test(part));
        if (!hasPBorPH) {
          entry.errors.push(`Kode detail cacat R03 jenis biasa wajib menggunakan parameter PH (menebal) atau PB (menipis) (misal: "PH0.05-0.08MM" atau "PB0.05MM").`);
          entry.isValid = false;
        }
      }
    }
  }

  const isS11 = entry.standCode === 'S11' || entry.standCode?.startsWith('S11-');
  if (isS11) {
    if (!entry.details) {
      entry.errors.push(`Cacat S11 wajib menambahkan rincian detail parameter SD...MM setelah tingkat keparahan (misal: "SD20MM", contoh lengkap: "S11 DS 001002 H/SD20MM").`);
      entry.isValid = false;
    } else {
      const parts = entry.details.split('/');
      const hasSD = parts.some(part => /^SD\d+(-\d+)?MM$/i.test(part));
      if (!hasSD) {
        entry.errors.push(`Rincian detail cacat S11 wajib menggunakan parameter SD...MM setelah tingkat keparahan (contoh: "H/SD20MM").`);
        entry.isValid = false;
      }
    }
  }

  const isR13 = entry.standCode === 'R13' || entry.standCode?.startsWith('R13-');
  if (isR13) {
    const hasZQInId = entry.idCode && /^ZQ\d{4}MM$/i.test(entry.idCode);
    let hasZQInDetails = false;
    if (entry.details) {
      const parts = entry.details.split('/');
      hasZQInDetails = parts.some(part => /^ZQ\d{4}MM$/i.test(part));
    }

    if (!hasZQInId && !hasZQInDetails) {
      entry.errors.push(`Cacat R13 wajib menyertakan parameter siklus ZQ dengan format 4 digit angka + MM, baik sebagai identitas/meteran (misal: "ZQ2030MM") atau di dalam rincian detail (misal: "ZQ2200MM").`);
      entry.isValid = false;
    }
  }

  // General edge defect: mandatory level code (tingkat keparahan H/L/M/S) after T/W meteran
  const baseStandForLevel = entry.standCode ? entry.standCode.split('-')[0].toUpperCase() : '';
  const isGenEdgeDefectForLevel = ['R02', 'R04', 'R06', 'R30', 'R31', 'R32', 'R58', 'R60'].includes(baseStandForLevel);
  if (isGenEdgeDefectForLevel) {
    const hasTWMeteran = entry.idCode && /^[TW]/i.test(entry.idCode);
    if (hasTWMeteran) {
      if (!entry.severityLevel) {
        entry.errors.push(`Cacat tepi ${entry.standCode} dengan meteran ${entry.idCode} wajib mencantumkan kode tingkat keparahan (H/L/M/S) setelah meteran (misal: "${entry.standCode} ${entry.defectCode || 'DS'} ${entry.idCode} H").`);
        entry.isValid = false;
      }
    }
  }

  // S03, S04, and R61 Mandatory Length and Width Validation Rules
  const isS03 = entry.standCode === 'S03' || entry.standCode?.startsWith('S03-');
  const isS03_1 = entry.standCode === 'S03-1' || entry.standCode?.startsWith('S03-1-');
  const isS03_2 = entry.standCode === 'S03-2' || entry.standCode?.startsWith('S03-2-');
  const isS04 = entry.standCode === 'S04' || entry.standCode?.startsWith('S04-');
  const isR61 = entry.standCode === 'R61' || entry.standCode?.startsWith('R61-');

  if (isS03 || isS04 || isR61) {
    const s03s04ErrMsg = `Penulisan cacat ${entry.standCode} wajib mencantumkan panjang (misal: 1M) dan lebar/kelebaran cacat (misal: K20MM).`;
    if (!entry.details) {
      if (!entry.errors.includes(s03s04ErrMsg)) {
        entry.errors.push(s03s04ErrMsg);
        entry.isValid = false;
      }
    } else {
      const parts = entry.details.split('/');
      const hasLength = parts.some(part => /^\d+(\.\d+)?(-(\d+(\.\d+)?))?M$/i.test(part));
      const hasCrack = parts.some(part => /^K\d+(-\d+)?MM$/i.test(part));
      if (!hasLength || !hasCrack) {
        if (!entry.errors.includes(s03s04ErrMsg)) {
          entry.errors.push(s03s04ErrMsg);
          entry.isValid = false;
        }
      }
    }
  }

  // S03, S04, and R61 Downgrade Validation Rules
  if (isS03_1 || isS03_2 || isS03 || isS04 || isR61) {
    const hasJEJ = parsedRemarks.includes('JEJ') || 
                   (entry.remarks && entry.remarks.toUpperCase().split(/\s+/).includes('JEJ')) ||
                   (entry.details && entry.details.toUpperCase().split('/').includes('JEJ'));

    if (isS03_2 || (isS03 && !isS03_1)) {
      const s032_downgrade_S = (countValue >= 1 && lengthMax !== null && lengthMax > 3.0);
      
      // Mandatory downgrade to H with mandatory JEJ:
      // - Jumlah >= 3C dengan panjang masing-masing >= 1m: wajib tingkat H dan wajib JEJ
      const isMandatoryDowngradeH = !s032_downgrade_S && (
        countValue >= 3 && lengthMin !== null && lengthMin >= 1.0
      );

      // Optional JEJ condition:
      // - Jumlah >= 4C dengan panjang >= 0.5m: detail tambahan JEJ bersifat opsional (boleh dicantumkan atau tidak)
      const isOptionalJEJ_S032 = !s032_downgrade_S && !isMandatoryDowngradeH && (
        countValue >= 4 && (
          (lengthMin !== null && lengthMin >= 0.5) || 
          (lengthMax !== null && lengthMax >= 0.5)
        )
      );

      if (s032_downgrade_S) {
        if (entry.severityLevel !== 'S') {
          entry.errors.push(`Cacat ${entry.standCode} dengan jumlah ≥1C dan panjang >3m masuk kriteria turun tingkat, tingkat cacat wajib "S" (ditemukan: "${entry.severityLevel || 'tidak ada'}").`);
          entry.isValid = false;
        }
        if (!hasJEJ) {
          entry.errors.push(`Cacat ${entry.standCode} dengan tingkat cacat "S" (panjang >3m) masuk kriteria turun tingkat, wajib mencantumkan detail tambahan "JEJ".`);
          entry.isValid = false;
        }
      } else if (isMandatoryDowngradeH) {
        if (entry.severityLevel !== 'H') {
          entry.errors.push(`Cacat ${entry.standCode} dengan jumlah ≥3C dan panjang masing-masing ≥1m masuk kriteria turun tingkat, tingkat cacat wajib "H" (ditemukan: "${entry.severityLevel || 'tidak ada'}").`);
          entry.isValid = false;
        }
        if (!hasJEJ) {
          entry.errors.push(`Cacat ${entry.standCode} dengan jumlah ≥3C dan panjang masing-masing ≥1m masuk kriteria turun tingkat, wajib mencantumkan detail tambahan "JEJ" (tingkat 2 JEJ).`);
          entry.isValid = false;
        }
      } else if (isOptionalJEJ_S032) {
        if (entry.severityLevel === 'S') {
          entry.errors.push(`Tingkat cacat ${entry.standCode} tidak boleh "S" jika panjang cacat tidak lebih dari 3m (hanya diperbolehkan jika panjang >3m).`);
          entry.isValid = false;
        }
        // At level H or M with >=4C and length >=0.5m, JEJ is optional (boleh dicantumkan atau tidak).
      } else {
        if (entry.severityLevel === 'S') {
          entry.errors.push(`Tingkat cacat ${entry.standCode} tidak boleh "S" jika panjang cacat tidak lebih dari 3m (hanya diperbolehkan jika panjang >3m).`);
          entry.isValid = false;
        }
        if (hasJEJ) {
          entry.errors.push(`Detail tambahan "JEJ" pada cacat ${entry.standCode} dilarang dicantumkan jika tidak memenuhi kriteria turun tingkat (panjang >3m tingkat S, jumlah ≥3C dengan panjang masing-masing ≥1m tingkat H, atau jumlah ≥4C dengan panjang ≥0.5m).`);
          entry.isValid = false;
        }
      }
    } else if (isS03_1) {
      const s031_downgrade = (countValue >= 20 && lengthMax !== null && lengthMax >= 0.3);

      if (s031_downgrade) {
        if (entry.severityLevel !== 'L') {
          entry.errors.push(`Cacat S03-1 dengan jumlah ≥20C dan panjang ≥0.3m masuk kriteria turun tingkat, tingkat cacat wajib "L" (ditemukan: "${entry.severityLevel || 'tidak ada'}").`);
          entry.isValid = false;
        }
        if (!hasJEJ) {
          entry.errors.push(`Cacat S03-1 dengan jumlah ≥20C dan panjang ≥0.3m masuk kriteria turun tingkat, wajib mencantumkan detail tambahan "JEJ".`);
          entry.isValid = false;
        }
      } else {
        if (hasJEJ) {
          entry.errors.push(`Detail tambahan "JEJ" pada cacat S03-1 hanya diperbolehkan jika memenuhi kriteria turun tingkat (≥20C dengan panjang ≥0.3m).`);
          entry.isValid = false;
        }
      }
    } else if ((isS04 || isR61) && !isYwi) {
      // JEJ and level rules for S04 and R61:
      // - If level is 'S': must have length > 1.0m (or severe) and mandatory 'JEJ'.
      // - If level is 'H': valid for length 0.5-1m as well as length > 1m, and JEJ is optional (bisa ada JEJ atau tanpa JEJ).
      // - If level is 'M': JEJ is not allowed.
      if (entry.severityLevel === 'S') {
        if (lengthMax !== null && lengthMax <= 1.0) {
          entry.errors.push(`Cacat ${entry.standCode} dengan tingkat cacat "S" hanya diperbolehkan jika panjang cacat >1m (ditemukan: "${lengthMax}M").`);
          entry.isValid = false;
        }
        if (!hasJEJ) {
          entry.errors.push(`Cacat ${entry.standCode} dengan tingkat cacat "S" wajib mencantumkan detail tambahan "JEJ".`);
          entry.isValid = false;
        }
      } else if (entry.severityLevel === 'H') {
        // Level H is valid with or without JEJ, even if length > 1m (bukan kesalahan pengetikan).
      } else if (entry.severityLevel === 'M') {
        if (hasJEJ) {
          entry.errors.push(`Detail tambahan "JEJ" pada cacat ${entry.standCode} tidak diperbolehkan untuk tingkat cacat "M".`);
          entry.isValid = false;
        }
      }
    }
  }

  // Meteran Range Validation based on Count and Length (countValue >= 2)
  if (countValue >= 2) {
    const isR18OrR52 = entry.standCode === 'R18' || entry.standCode?.startsWith('R18-') ||
                       entry.standCode === 'R52' || entry.standCode?.startsWith('R52-');
    if (!isR18OrR52) {
      const t3 = rawTokens[idIdx];
      if (t3 && /^\d+$/.test(t3) && t3.length === 6) {
        const startMeter = parseInt(t3.substring(0, 3), 10);
        const endMeter = parseInt(t3.substring(3, 6), 10);
        const currentRentang = endMeter - startMeter;

        if (currentRentang <= 0) {
          entry.errors.push(`Cacat dengan jumlah ≥2C wajib memiliki rentang jarak meteran (3 angka pertama harus lebih kecil dari 3 angka terakhir, contoh: "123128" bukan "123123").`);
          entry.isValid = false;
        } else if (lengthMin !== null && lengthMax !== null) {
          const minSum = lengthMin + lengthMax + (countValue - 2) * lengthMin;
          const rentangMin = Math.ceil(minSum);

          if (currentRentang < rentangMin) {
            const lengthDisplay = lengthMin === lengthMax ? `${lengthMin}M` : `${lengthMin}-${lengthMax}M`;
            entry.errors.push(`Rentang jarak meteran (${currentRentang}m) terlalu kecil untuk cacat dengan jumlah ${countValue}C dan panjang ${lengthDisplay}. Total akumulasi panjang cacat diperkirakan minimal ${minSum.toFixed(1)}m, sehingga rentang meteran wajib bernilai minimal ${rentangMin}m.`);
            entry.isValid = false;
          }
        }
      }
    }
  }

  // YWI Validation Rules for R18 and R52 (S04 is flexible/optional, so no compulsory meter rules are enforced on S04)
  const coreStatusRemarks = parsedRemarks.join(' ');
  if (isYwi && ['R18', 'R52'].includes(baseStandForLevel)) {
    if (entry.severityLevel === 'H') {
      const isEkor = entry.idCode && entry.idCode.toUpperCase().startsWith('W');
      if (isEkor) {
        if (coreStatusRemarks !== 'ZL' && coreStatusRemarks !== 'ZL JEJ') {
          entry.errors.push(`Cacat ${entry.standCode} pada bagian ekor (meteran ${entry.idCode}) wajib menulis "ZL" atau "ZL JEJ" (ditemukan: "${coreStatusRemarks || 'tidak ada'}").`);
          entry.isValid = false;
        }
      } else {
        const meterVal = entry.idCode ? extractYwiMeter(entry.idCode) : null;
        if (meterVal !== null) {
          const includesJYQC = (entry.details && entry.details.toUpperCase().split('/').includes('JYQC')) ||
                                (parsedRemarks && parsedRemarks.includes('JYQC'));
          const includesZL = parsedRemarks && parsedRemarks.includes('ZL');
          const includesCJX = parsedRemarks && parsedRemarks.includes('CJX');
          const includesJEJ = parsedRemarks && parsedRemarks.includes('JEJ');

          if (meterVal <= 5) {
            if (hasSiblingCjx) {
              if (includesJYQC) {
                entry.errors.push(`Pada pengecekan YWI, jika salah satu cacat sudah mencantumkan "CJX", maka cacat lainnya tidak perlu lagi ditambahkan "JYQC" (cukup ditulis sampai tingkat cacat saja, contoh: "${entry.standCode} ${entry.defectCode ? entry.defectCode + ' ' : ''}${entry.idCode} ${entry.severityLevel || 'H'}").`);
                entry.isValid = false;
              }
              if (includesZL || includesCJX || includesJEJ) {
                entry.errors.push(`Cacat ${entry.standCode} di meteran ≤5m (${meterVal}m) dilarang menulis ZL, CJX, atau JEJ.`);
                entry.isValid = false;
              }
            } else {
              if (!includesJYQC) {
                entry.errors.push(`Cacat ${entry.standCode} di meteran ≤5m (${meterVal}m) wajib menulis "JYQC" (contoh: "${entry.standCode} ${entry.defectCode || 'TC'} ${entry.idCode} H/JYQC").`);
                entry.isValid = false;
              }
              if (includesZL || includesCJX || includesJEJ) {
                entry.errors.push(`Cacat ${entry.standCode} di meteran ≤5m (${meterVal}m) dilarang menulis ZL, CJX, atau JEJ.`);
                entry.isValid = false;
              }
            }
          } else if (meterVal >= 6 && meterVal < 7) {
            if (coreStatusRemarks !== 'ZL JEJ') {
              entry.errors.push(`Cacat ${entry.standCode} di meteran 6m (${meterVal}m) wajib menulis "ZL JEJ" dan dilarang menulis "JEJ ZL", "JYQC", atau "CJX" (ditemukan: "${coreStatusRemarks || 'tidak ada'}").`);
              entry.isValid = false;
            }
          } else if (meterVal === 7) {
            if (coreStatusRemarks !== 'ZL JEJ' && coreStatusRemarks !== 'CJX JEJ') {
              entry.errors.push(`Cacat ${entry.standCode} di meteran 7m (${meterVal}m) wajib menulis "ZL JEJ" atau "CJX JEJ" (ditemukan: "${coreStatusRemarks || 'tidak ada'}").`);
              entry.isValid = false;
            }
          } else if (meterVal > 7 && meterVal <= 25) {
            const isCjxRemarkValid = coreStatusRemarks === 'CJX JEJ' || coreStatusRemarks === 'CJX' || (parsedRemarks && parsedRemarks.includes('CJX'));
            if (!isCjxRemarkValid) {
              entry.errors.push(`Cacat ${entry.standCode} di meteran >7-25m (${meterVal}m) wajib menulis "CJX JEJ" atau "CJX" dan dilarang menulis "JEJ CJX", "JYQC", atau "ZL" (ditemukan: "${coreStatusRemarks || 'tidak ada'}").`);
              entry.isValid = false;
            }
          } else if (meterVal > 25) {
            if (coreStatusRemarks !== 'JEJ') {
              entry.errors.push(`Cacat ${entry.standCode} di meteran >25m (${meterVal}m) wajib menulis "JEJ" dan dilarang menulis "JYQC", "ZL", atau "CJX" (ditemukan: "${coreStatusRemarks || 'tidak ada'}").`);
              entry.isValid = false;
            }
          }
        }
      }
    }
  }

  // Black/White (HITAM/PUTIH) Validation Rules for R18 and R52 (S04 is flexible/optional, so no compulsory meter rules are enforced on S04)
  if (!isYwi && ['R18', 'R52'].includes(baseStandForLevel)) {
    if (entry.severityLevel === 'H') {
      const isEkor = entry.idCode && entry.idCode.toUpperCase().startsWith('W');
      if (isEkor) {
        if (coreStatusRemarks !== 'ZL' && coreStatusRemarks !== 'ZL JEJ') {
          entry.errors.push(`Cacat ${entry.standCode} pada bagian ekor (meteran ${entry.idCode}) wajib menulis "ZL" atau "ZL JEJ" (ditemukan: "${coreStatusRemarks || 'tidak ada'}").`);
          entry.isValid = false;
        }
      } else {
        const meterVal = entry.idCode ? extractYwiMeter(entry.idCode) : null;
        if (meterVal !== null) {
          const includesJYQC = (entry.details && entry.details.toUpperCase().split('/').includes('JYQC')) ||
                                (parsedRemarks && parsedRemarks.includes('JYQC'));
          const includesZL = parsedRemarks && parsedRemarks.includes('ZL');
          const includesCJX = parsedRemarks && parsedRemarks.includes('CJX');
          const includesJEJ = parsedRemarks && parsedRemarks.includes('JEJ');

          if (meterVal <= 15) {
            if (includesJYQC || includesZL || includesCJX || includesJEJ) {
              entry.errors.push(`Cacat ${entry.standCode} di meteran ≤15m (${meterVal}m) cukup sampai kode tingkat saja, dilarang menulis JYQC, ZL, CJX, atau JEJ.`);
              entry.isValid = false;
            }
          } else if (meterVal >= 16 && meterVal <= 17) {
            if (coreStatusRemarks !== 'ZL JEJ') {
              entry.errors.push(`Cacat ${entry.standCode} di meteran 16-17m (${meterVal}m) wajib menulis "ZL JEJ" dan dilarang menulis "JEJ ZL", "JYQC", atau "CJX" (ditemukan: "${coreStatusRemarks || 'tidak ada'}").`);
              entry.isValid = false;
            }
          } else if (meterVal > 17 && meterVal <= 25) {
            if (coreStatusRemarks !== 'CJX JEJ') {
              entry.errors.push(`Cacat ${entry.standCode} di meteran >17-25m (${meterVal}m) wajib menulis "CJX JEJ" dan dilarang menulis "JEJ CJX", "JYQC", atau "ZL" (ditemukan: "${coreStatusRemarks || 'tidak ada'}").`);
              entry.isValid = false;
            }
          } else if (meterVal > 25) {
            if (coreStatusRemarks !== 'JEJ') {
              entry.errors.push(`Cacat ${entry.standCode} di meteran >25m (${meterVal}m) wajib menulis "JEJ" dan dilarang menulis "JYQC", "ZL", atau "CJX" (ditemukan: "${coreStatusRemarks || 'tidak ada'}").`);
              entry.isValid = false;
            }
          }
        }
      }
    }
  }

  // Validate R52 and R18 different meter rules on all inspections
  const isR52OrR18_overall = entry.standCode === 'R52' || entry.standCode?.startsWith('R52-') ||
                             entry.standCode === 'R18' || entry.standCode?.startsWith('R18-');
  if (isR52OrR18_overall) {
    if (entry.idCode && /^\d{6}$/.test(entry.idCode)) {
      const startMeter = parseInt(entry.idCode.substring(0, 3), 10);
      const endMeter = parseInt(entry.idCode.substring(3, 6), 10);
      const diff = endMeter - startMeter;
      if (diff > 0) {
        if (!hasMultipleCount || countValue < 2) {
          const errMsg = `Cacat ${entry.standCode} jika meterannya memiliki rentang jarak (${diff} meter) maka wajib ditambahkan detail jumlah cacat C (misal: "2C" atau "3C", contoh: "${entry.standCode} ${entry.defectCode || 'TC'} ${entry.idCode} H/2C").`;
          if (!entry.errors.includes(errMsg)) {
            entry.errors.push(errMsg);
            entry.isValid = false;
          }
        }
      }
    }
  }

  // 8. POPULATE METADATA FOR VISUALIZATIONS
  if (entry.isValid) {
    const stand = entry.standCode || 'Unknown';
    const defect = entry.defectCode || 'Unknown';
    const isEdge = isEdgeDefect(defect);
    const locationCode = defect;

    // Determine position (H, M, L, S) based on the location/defect code
    let position: 'H' | 'M' | 'L' | 'S' | 'Unknown' = 'Unknown';
    if (['OS', 'DS', 'B', 'DB'].includes(locationCode)) {
      position = 'S'; // Side
    } else if (['DC', 'TC', 'BC'].includes(locationCode)) {
      position = 'M'; // Middle
    } else if (['DO', 'TO', 'BO'].includes(locationCode)) {
      position = 'L'; // Tail (Left)
    } else if (['DD', 'TD', 'BD'].includes(locationCode)) {
      position = 'H'; // Head
    } else {
      position = 'M'; // Default middle fallback
    }

    // Parse severityLevel H, L, M, S, BD
    let severityLevel = entry.severityLevel;
    if (!severityLevel && entry.details) {
      const parts = entry.details.split('/');
      parts.forEach((p) => {
        if (['H', 'L', 'M', 'S', 'BD'].includes(p)) {
          severityLevel = p as 'H' | 'L' | 'M' | 'S' | 'BD';
        }
      });
    }

    // Parse crack size if present
    let crackSize: string | undefined;
    const detailStr = entry.details || '';
    const crackMatch = detailStr.match(/K\d+(-\d+)?MM/);
    if (crackMatch) crackSize = crackMatch[0];

    // Parse length in meters
    let length: number | undefined;
    const lengthMatch = detailStr.match(/(\d+(\.\d+)?)(-(\d+(\.\d+)?))?M/);
    if (lengthMatch) {
      const parts = lengthMatch[1].split('-');
      length = parseFloat(parts[0]);
    } else if (entry.idCode && /^([TW]|T\/W)\d+(\.\d+)?M$/i.test(entry.idCode)) {
      const match = entry.idCode.match(/(?:[TW]|T\/W)(\d+(?:\.\d+)?)/i);
      if (match) {
        length = parseFloat(match[1]);
      }
    }

    entry.parsedData = {
      stand,
      defect,
      isEdgeDefect: isEdge,
      locationCode,
      severityLevel,
      position,
      length,
      crackSize,
      isZJ: entry.idCode === 'ZJ',
    };
  }

  return entry;
}

/**
 * Protects and splits F16-1 and F16-2 entries containing Chinese commas from being split incorrectly
 */
export function splitReport(rawReport: string): string[] {
  let processedReport = rawReport;
  
  // 1. Protect F16 entries first (since they are very specific)
  const f16PlaceholderPrefix = '___F16_ENTRY_PLACEHOLDER_';
  const f16Entries: string[] = [];
  
  // Regex to find F16-1 or F16-2 entries and capture up to the next entry separator that begins a new defect/stand code
  const f16Regex = /(F16-[12]\b(?:(?![\n]|[,\n，]\s*[RFSD]\d+).)*)/gi;
  
  processedReport = processedReport.replace(f16Regex, (match) => {
    f16Entries.push(match.trim());
    return `${f16PlaceholderPrefix}${f16Entries.length - 1}___`;
  });

  // 2. Protect other trailing remarks separated by " , "
  const remarkPlaceholderPrefix = '___REMARK_PLACEHOLDER_';
  const protectedRemarks: { original: string; placeholder: string }[] = [];
  
  // 2.1 Protect '宽度偏上限 ,(保侧压生产)' with flexible spaces and commas (Chinese and English)
  const complexRemarkRegex = /(\s*[,，]\s*)?(宽度偏上限\s*[,，]?\s*\(保侧压生产\))(\.)?/gi;
  processedReport = processedReport.replace(complexRemarkRegex, (match, leadingComma, matchedText, dot) => {
    const placeholder = `${remarkPlaceholderPrefix}${protectedRemarks.length}___`;
    const original = leadingComma ? ` , 宽度偏上限 ,(保侧压生产)${dot || ''}` : `宽度偏上限 ,(保侧压生产)${dot || ''}`;
    protectedRemarks.push({ original, placeholder });
    return placeholder;
  });

  // Sort the VALID_REMARKS_SET elements by length descending to match longer remarks first
  const sortedRemarks = Array.from(VALID_REMARKS_SET).sort((a, b) => b.length - a.length);
  
  sortedRemarks.forEach((remark) => {
    const escaped = remark.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
    const remarkRegex = new RegExp(`(\\s*[,，]\\s*)(${escaped})(\\.)?`, 'gi');
    processedReport = processedReport.replace(remarkRegex, (match) => {
      const placeholder = `${remarkPlaceholderPrefix}${protectedRemarks.length}___`;
      protectedRemarks.push({ original: match, placeholder });
      return placeholder;
    });
  });

  // 3. Protect dynamic KAMERA remarks: e.g. , KAMERA 1/2 ERROR. or , KAMERA 1/3/4 BURAM.
  const kameraDynamicRegex = /(\s*[,，]\s*)(KAMERA(?:\s+\d+(?:\/\d+)*)?\s+(?:ERROR|BURAM))(\.)?/gi;
  processedReport = processedReport.replace(kameraDynamicRegex, (match) => {
    const placeholder = `${remarkPlaceholderPrefix}${protectedRemarks.length}___`;
    protectedRemarks.push({ original: match, placeholder });
    return placeholder;
  });

  // 4. Protect dynamic F roller remarks: e.g. , F1,F2,F5. or , F1-F8. or , PERGANTIAN ROLLER F1,F5-F8
  const fRollerDynamicRegex = /(\s*[,，]\s*)((?:(?:PERGANTIAN|PENGECEKAN)\s+ROLLER\s+)?F[1-8](?:-F?[1-8])?(?:\s*,\s*F[1-8](?:-F?[1-8])?)*)(\.)?/gi;
  processedReport = processedReport.replace(fRollerDynamicRegex, (match) => {
    const placeholder = `${remarkPlaceholderPrefix}${protectedRemarks.length}___`;
    protectedRemarks.push({ original: match, placeholder });
    return placeholder;
  });

  // 5. Protect dynamic LDW remarks: e.g. , LDW:2MM. or , LDW:5MM
  const ldwDynamicRegex = /(\s*[,，]\s*)(LDW:\s*[1-9]MM)(\.)?/gi;
  processedReport = processedReport.replace(ldwDynamicRegex, (match) => {
    const placeholder = `${remarkPlaceholderPrefix}${protectedRemarks.length}___`;
    protectedRemarks.push({ original: match, placeholder });
    return placeholder;
  });

  // Now split the rest of the report normally by comma, Chinese comma, or newline
  const rawEntries = processedReport.split(/[,\n，]+/).map(s => s.trim()).filter(Boolean);
  
  // Restore the protected F16 and remark entries
  return rawEntries.map(entry => {
    let restored = entry;
    
    // Restore general remarks first
    protectedRemarks.forEach(({ original, placeholder }) => {
      restored = restored.replace(placeholder, original);
    });
    
    // Restore F16 entries
    if (restored.startsWith(f16PlaceholderPrefix)) {
      const indexStr = restored.replace(f16PlaceholderPrefix, '').replace('___', '');
      const idx = parseInt(indexStr, 10);
      return f16Entries[idx] || restored;
    }
    
    return restored;
  });
}

/**
 * Parses a full report block into structured table rows with columns: TINGKAT, KODE CACAT, KETERANGAN
 */
export function parseTableReport(rawReport: string, isYwi: boolean = false): ParsedTableReport {
  const result: ParsedTableReport = {
    hasHeader: false,
    isTableFormat: false,
    rows: [],
    allEntries: [],
    totalRows: 0,
    validRowsCount: 0,
    invalidRowsCount: 0,
    totalEntriesCount: 0,
    validEntriesCount: 0,
    invalidEntriesCount: 0,
    tableErrors: [],
  };

  if (!rawReport || !rawReport.trim()) {
    return result;
  }

  const lines = rawReport.split(/\r?\n/);
  let hasDetectedTableColumns = false;
  let activeRowIndex = 0;
  const allEntriesAccumulator: ParsedEntry[] = [];

  for (let lIdx = 0; lIdx < lines.length; lIdx++) {
    const rawLine = lines[lIdx];
    const trimmedLine = rawLine.trim();
    if (!trimmedLine) continue;

    // Check if header line:
    // e.g. TINGKAT \t KODE CACAT \t KETERANGAN
    const isHeaderLine = /^(?:TINGKAT|GRADE|LEVEL)\b/i.test(trimmedLine) && 
      (/(?:KODE|CACAT|STAND|JENIS)/i.test(trimmedLine) || /(?:KETERANGAN|RINCIAN|DETAIL|DESKRIPSI)/i.test(trimmedLine));

    if (isHeaderLine && (lIdx === 0 || !hasDetectedTableColumns)) {
      result.hasHeader = true;
      result.isTableFormat = true;
      hasDetectedTableColumns = true;
      result.rows.push({
        id: `row-header-${lIdx}`,
        rowIndex: 0,
        lineIndex: lIdx,
        rawLine,
        isHeader: true,
        tingkat: 'TINGKAT',
        kodeCacat: 'KODE CACAT',
        keterangan: 'KETERANGAN',
        entries: [],
        isValid: true,
        errors: [],
        warnings: [],
      });
      continue;
    }

    // Attempt column parsing
    let tingkat = '';
    let kodeCacat = '';
    let keterangan = '';
    let isRowTableStructure = false;

    if (rawLine.includes('\t')) {
      const parts = rawLine.split('\t').map(s => s.trim());
      if (parts.length >= 3) {
        tingkat = parts[0];
        kodeCacat = parts[1];
        keterangan = parts.slice(2).join('\t').trim();
        isRowTableStructure = true;
      } else if (parts.length === 2) {
        tingkat = parts[0];
        kodeCacat = '';
        keterangan = parts[1];
        isRowTableStructure = true;
      }
    } else if (rawLine.includes('|')) {
      const parts = rawLine.split('|').map(s => s.trim()).filter(Boolean);
      if (parts.length >= 3) {
        tingkat = parts[0];
        kodeCacat = parts[1];
        keterangan = parts.slice(2).join(' | ').trim();
        isRowTableStructure = true;
      }
    } else if (/\s{2,}/.test(trimmedLine)) {
      // 2 or more spaces separating columns
      const parts = trimmedLine.split(/\s{2,}/).map(s => s.trim());
      if (parts.length >= 3) {
        tingkat = parts[0];
        kodeCacat = parts[1];
        keterangan = parts.slice(2).join(' ').trim();
        isRowTableStructure = true;
      }
    } else {
      // Space-separated regex: [Tingkat/Number/Grade] [KodeCacat] [Keterangan...]
      // Example: "2 R18 R18 TC 075075 H/K50MM JEJ , R20-4 DA 001582 M"
      const match = trimmedLine.match(/^(\d+|BD|[A-Z0-9]+)\s+([RSFD]\d+(?:-[A-Z0-9]+)?|CC|[A-Z0-9-]+)\s+(.+)$/i);
      if (match) {
        tingkat = match[1];
        kodeCacat = match[2];
        keterangan = match[3];
        isRowTableStructure = true;
      }
    }

    if (isRowTableStructure) {
      hasDetectedTableColumns = true;
    } else {
      // Fallback: entire line treated as keterangan with missing Tingkat & Kode Cacat
      keterangan = trimmedLine;
    }

    activeRowIndex++;
    const rowId = `row-${activeRowIndex}-${lIdx}`;
    const rowErrors: string[] = [];
    const rowWarnings: string[] = [];

    // Validate 3-column table requirement
    if (!isRowTableStructure || !tingkat || !kodeCacat) {
      if (!tingkat && !kodeCacat) {
        rowErrors.push('Wajib menyalin format tabel 3 kolom: TINGKAT, KODE CACAT, dan KETERANGAN.');
      } else if (!tingkat) {
        rowErrors.push('Kolom TINGKAT wajib diisi (contoh: 1 atau 2).');
      } else if (!kodeCacat) {
        rowErrors.push('Kolom KODE CACAT wajib diisi (contoh: R18, R52, S03-2, S04).');
      }
    }

    if (kodeCacat) {
      const baseKode = kodeCacat.split('-')[0].toUpperCase().trim();
      if (PENDING_RULE_CODES.has(baseKode)) {
        rowErrors.push(`Kode Cacat "${kodeCacat}" pada kolom KODE CACAT belum memiliki aturan penulisan valid (aturan penulisan valid akan menyusul saat aturan baru dikeluarkan).`);
      }
      const isKnownStand = isStandPattern(kodeCacat) || (kodeCacat.toUpperCase() in STANDS_DICT) || isValidFRollerRemark(kodeCacat);
      if (!isKnownStand) {
        rowWarnings.push(`Kode Cacat "${kodeCacat}" tidak dikenal di daftar standar pengerolan.`);
      }
    }

    // Parse defect entries in keterangan
    let rowEntries: ParsedEntry[] = [];
    if (keterangan) {
      const rawEntries = splitReport(keterangan);
      const cjxIndices = rawEntries
        .map((raw, idx) => /\bCJX\b/i.test(raw) ? idx : -1)
        .filter(idx => idx !== -1);

      rowEntries = rawEntries.map((rawE, eIdx) => {
        const hasSiblingCjx = isYwi && cjxIndices.some(idx => idx !== eIdx);
        const entry = parseEntry(rawE, eIdx, isYwi, `${rowId}-e-${eIdx}`, hasSiblingCjx);
        entry.rowIndex = activeRowIndex;
        entry.rowId = rowId;
        return entry;
      });

      // Cross-validation between Column 2 (Kode Cacat) and defect list in Keterangan
      if (kodeCacat && rowEntries.length > 0) {
        const firstEntry = rowEntries[0];
        const firstEntryStand = firstEntry?.standCode ? firstEntry.standCode.toUpperCase().trim() : '';
        const normalizedKodeCacat = kodeCacat.toUpperCase().trim();

        if (firstEntryStand && normalizedKodeCacat !== firstEntryStand) {
          rowErrors.push(`Kolom KODE CACAT ("${kodeCacat}") wajib sama dengan kode cacat pertama di Keterangan ("${firstEntryStand}").`);
        }
      }

      // Apply cross-entry validation rules (S03 combinations, multi-defect downgrade rules, priority ordering)
      const crossValidation = validateCrossEntryRules(rowEntries, isYwi);
      rowErrors.push(...crossValidation.rowErrors);
      rowWarnings.push(...crossValidation.rowWarnings);

      // Cross-validation for TINGKAT and JEJ
      const getEntryHasJEJ = (entry: ParsedEntry): boolean => {
        return (
          /\bJEJ\b/i.test(entry.raw) ||
          (entry.remarks && entry.remarks.toUpperCase().split(/\s+/).includes('JEJ')) ||
          (entry.details && entry.details.toUpperCase().split('/').includes('JEJ')) ||
          entry.tokens.some(t => (t.text || '').toUpperCase() === 'JEJ')
        );
      };

      const jejEntries = rowEntries.filter(e => getEntryHasJEJ(e));
      const jejCount = jejEntries.length;

      // Extract distinct stands with JEJ
      const distinctStandsWithJEJ = Array.from(new Set(
        jejEntries.map(e => (e.standCode || '').toUpperCase().trim()).filter(Boolean)
      ));
      const isMultiDistinctStandJEJ = distinctStandsWithJEJ.length >= 2;

      if (tingkat) {
        const normalizedTingkat = tingkat.trim();
        const isGrade1 = normalizedTingkat === '1';
        const isGrade2 = normalizedTingkat === '2';
        const isGrade3 = normalizedTingkat === '3';
        const isGradeBD = normalizedTingkat === 'BD';

        if (isGrade1) {
          const nonR59JejEntries = jejEntries.filter(e => (e.standCode || '').toUpperCase().trim() !== 'R59');
          if (nonR59JejEntries.length > 0) {
            rowErrors.push('Kolom TINGKAT bernilai 1 tidak boleh memiliki keterangan "JEJ" pada rincian cacat.');
            // Highlight defect entry with JEJ by marking it invalid with an error
            rowEntries.forEach(entry => {
              if (getEntryHasJEJ(entry) && (entry.standCode || '').toUpperCase().trim() !== 'R59') {
                entry.isValid = false;
                if (!entry.errors.some(err => err.includes('JEJ'))) {
                  entry.errors.push('Tingkat cacat bernilai 1 tidak boleh mencantumkan keterangan "JEJ".');
                }
              }
            });
          }
        } else if (isGrade2) {
          if (jejCount === 0) {
            rowErrors.push('Kolom TINGKAT bernilai 2 wajib dilengkapi 1 keterangan "JEJ" pada rincian cacat.');
          } else if (jejCount > 1 || isMultiDistinctStandJEJ) {
            rowErrors.push(`Kolom TINGKAT bernilai 2 hanya boleh memiliki 1 keterangan "JEJ". Jika terdapat ${jejCount} JEJ (${distinctStandsWithJEJ.join(' dan ')}), gunakan TINGKAT 3.`);
          }
        } else if (isGrade3) {
          if (jejCount < 2) {
            rowErrors.push(`Kolom TINGKAT bernilai 3 wajib memiliki 2 keterangan "JEJ" pada rincian cacat (ditemukan: ${jejCount} JEJ). Contoh: "S04 TC 123456 S/1.5M/K20MM JEJ , S03-2 TC 123126 S/3.5M/K30MM JEJ".`);
          }
        } else if (!isGradeBD) {
          if (jejCount === 1) {
            rowErrors.push(`Kolom TINGKAT wajib bernilai 2 karena terdapat 1 keterangan "JEJ" pada rincian cacat (terbaca Tingkat: "${tingkat}").`);
          } else if (jejCount >= 2) {
            rowErrors.push(`Kolom TINGKAT wajib bernilai 3 karena terdapat ${jejCount} keterangan "JEJ" pada rincian cacat (terbaca Tingkat: "${tingkat}").`);
          }
        }
      }
    } else {
      rowErrors.push('Kolom KETERANGAN tidak boleh kosong.');
    }

    const hasEntryErrors = rowEntries.some(e => !e.isValid);
    const isRowValid = rowErrors.length === 0 && !hasEntryErrors;

    const rowObj: ParsedReportRow = {
      id: rowId,
      rowIndex: activeRowIndex,
      lineIndex: lIdx,
      rawLine,
      isHeader: false,
      tingkat,
      kodeCacat,
      keterangan,
      entries: rowEntries,
      isValid: isRowValid,
      errors: rowErrors,
      warnings: rowWarnings,
    };

    result.rows.push(rowObj);
    allEntriesAccumulator.push(...rowEntries);
  }

  result.isTableFormat = hasDetectedTableColumns;
  result.allEntries = allEntriesAccumulator;
  
  const dataRows = result.rows.filter(r => !r.isHeader);
  result.totalRows = dataRows.length;
  result.validRowsCount = dataRows.filter(r => r.isValid).length;
  result.invalidRowsCount = dataRows.filter(r => !r.isValid).length;
  
  result.totalEntriesCount = result.allEntries.length;
  result.validEntriesCount = result.allEntries.filter(e => e.isValid).length;
  result.invalidEntriesCount = result.allEntries.filter(e => !e.isValid).length;

  if (!hasDetectedTableColumns && result.totalRows > 0) {
    result.tableErrors.push('Laporan belum dalam format tabel 3 kolom (TINGKAT, KODE CACAT, KETERANGAN). Pastikan Anda meng-copy seluruh kolom tabel.');
  }

  return result;
}

/**
 * Information extracted from a parsed defect entry for cross-validation rules
 */
export interface DefectItemInfo {
  entry: ParsedEntry;
  raw: string;
  index: number;
  standCode: string;
  baseStand: string;
  level: string | null;
  count: number;
  lengthMin: number | null;
  lengthMax: number | null;
  hasJEJ: boolean;
  isS03_2: boolean;
  isS03_1: boolean;
  isS04: boolean;
  isDowngradeS03_2_S: boolean;
  isMandatoryDowngradeS03_2_H: boolean;
  isOptionalDowngradeS03_2_H: boolean;
  isDowngradeS03_2_H: boolean;
  isDowngradeS03_1_L: boolean;
  isDowngradeS04: boolean;
}

export function extractDefectInfo(entry: ParsedEntry, index: number): DefectItemInfo {
  const standCode = (entry.standCode || '').toUpperCase().trim();
  const isS03_2 = standCode === 'S03-2' || standCode.startsWith('S03-2-') || (standCode === 'S03' && !standCode.startsWith('S03-1'));
  const isS03_1 = standCode === 'S03-1' || standCode.startsWith('S03-1-');
  const isS04 = standCode === 'S04' || standCode.startsWith('S04-') || standCode === 'R61' || standCode.startsWith('R61-');
  
  let baseStand = standCode;
  if (isS03_1 || isS03_2) baseStand = 'S03';
  else if (standCode.startsWith('S04')) baseStand = 'S04';
  else if (standCode.startsWith('R61')) baseStand = 'R61';
  else if (standCode.includes('-')) baseStand = standCode.split('-')[0];

  let level: string | null = entry.severityLevel || null;
  if (!level) {
    const m = entry.raw.match(/\b([SHML])\b/i);
    if (m) level = m[1].toUpperCase();
  }

  let count = 1;
  const cMatch = (entry.details || entry.raw).match(/(\d+)C\b/i);
  if (cMatch) {
    count = parseInt(cMatch[1], 10);
  }

  let lengthMin: number | null = null;
  let lengthMax: number | null = null;
  const mMatch = (entry.details || entry.raw).match(/(\d+(?:\.\d+)?)(?:-(\d+(?:\.\d+)?))?M\b/i);
  if (mMatch) {
    if (mMatch[2]) {
      lengthMin = parseFloat(mMatch[1]);
      lengthMax = parseFloat(mMatch[2]);
    } else {
      lengthMin = parseFloat(mMatch[1]);
      lengthMax = parseFloat(mMatch[1]);
    }
  }

  const hasJEJ = /\bJEJ\b/i.test(entry.raw) ||
                 (entry.remarks && entry.remarks.toUpperCase().split(/\s+/).includes('JEJ')) ||
                 (entry.details && entry.details.toUpperCase().split('/').includes('JEJ')) ||
                 entry.tokens.some(t => (t.text || '').toUpperCase() === 'JEJ');

  const isDowngradeS03_2_S = isS03_2 && (
    (level === 'S' && lengthMax !== null && lengthMax > 3.0) ||
    (lengthMax !== null && lengthMax > 3.0)
  );
  // Mandatory downgrade to H with mandatory JEJ:
  // - Jumlah >= 3C dengan panjang masing-masing >= 1m: wajib tingkat H dan wajib JEJ
  const isMandatoryDowngradeS03_2_H = isS03_2 && !isDowngradeS03_2_S && (
    count >= 3 && (lengthMin !== null ? lengthMin >= 1.0 : (lengthMax !== null && lengthMax >= 1.0))
  );
  // Optional JEJ condition:
  // - Jumlah >= 4C dengan panjang >= 0.5m: detail tambahan JEJ bersifat opsional (boleh dicantumkan atau tidak)
  const isOptionalDowngradeS03_2_H = isS03_2 && !isDowngradeS03_2_S && !isMandatoryDowngradeS03_2_H && (
    count >= 4 && ((lengthMin !== null && lengthMin >= 0.5) || (lengthMax !== null && lengthMax >= 0.5))
  );
  const isDowngradeS03_2_H = isMandatoryDowngradeS03_2_H || isOptionalDowngradeS03_2_H;
  const isDowngradeS03_1_L = isS03_1 && (
    level === 'L' && (count >= 20 && lengthMax !== null && lengthMax >= 0.3)
  );
  const isDowngradeS04 = isS04 && (level === 'S' || (level === 'H' && hasJEJ) || (lengthMax !== null && lengthMax > 1.0));

  return {
    entry,
    raw: entry.raw,
    index,
    standCode,
    baseStand,
    level,
    count,
    lengthMin,
    lengthMax,
    hasJEJ,
    isS03_2,
    isS03_1,
    isS04,
    isDowngradeS03_2_S,
    isMandatoryDowngradeS03_2_H,
    isOptionalDowngradeS03_2_H,
    isDowngradeS03_2_H,
    isDowngradeS03_1_L,
    isDowngradeS04,
  };
}

function removeEntryError(entry: ParsedEntry, pattern: RegExp | string) {
  entry.errors = entry.errors.filter(err => {
    if (typeof pattern === 'string') {
      return !err.includes(pattern);
    }
    return !pattern.test(err);
  });
  entry.isValid = entry.errors.length === 0;
}

function addEntryError(entry: ParsedEntry, msg: string) {
  if (!entry.errors.includes(msg)) {
    entry.errors.push(msg);
    entry.isValid = false;
  }
}

/**
 * Validates cross-entry rules for S03, multi-defect combinations, and downgrade levels
 */
export function validateCrossEntryRules(entries: ParsedEntry[], isYwi: boolean = false): { rowErrors: string[]; rowWarnings: string[] } {
  const rowErrors: string[] = [];
  const rowWarnings: string[] = [];
  if (entries.length <= 1) return { rowErrors, rowWarnings };

  const infos = entries.map((e, idx) => extractDefectInfo(e, idx));
  const s03_2_entries = infos.filter(i => i.isS03_2);
  const s03_1_entries = infos.filter(i => i.isS03_1);

  // 1. DUA CACAT S03-2
  if (s03_2_entries.length === 2) {
    const [first, second] = s03_2_entries;
    const isFirstS = first.isDowngradeS03_2_S;
    const isSecondS = second.isDowngradeS03_2_S;
    const isFirstMandatoryH = first.isMandatoryDowngradeS03_2_H;
    const isSecondMandatoryH = second.isMandatoryDowngradeS03_2_H;

    // Combined downgrade check for 2 S03-2 defects:
    const combinedCount = first.count + second.count;
    const firstHasEachGte1 = (first.lengthMin !== null ? first.lengthMin >= 1.0 : (first.lengthMax !== null && first.lengthMax >= 1.0));
    const secondHasEachGte1 = (second.lengthMin !== null ? second.lengthMin >= 1.0 : (second.lengthMax !== null && second.lengthMax >= 1.0));
    const isCombinedMandatoryH = combinedCount >= 3 && firstHasEachGte1 && secondHasEachGte1;

    const firstHasEachGte05 = (first.lengthMin !== null ? first.lengthMin >= 0.5 : (first.lengthMax !== null && first.lengthMax >= 0.5));
    const secondHasEachGte05 = (second.lengthMin !== null ? second.lengthMin >= 0.5 : (second.lengthMax !== null && second.lengthMax >= 0.5));
    const isOptionalDowngrade = !isFirstS && !isSecondS && !isFirstMandatoryH && !isSecondMandatoryH && !isCombinedMandatoryH && (
      first.isOptionalDowngradeS03_2_H ||
      second.isOptionalDowngradeS03_2_H ||
      (combinedCount >= 4 && firstHasEachGte05 && secondHasEachGte05)
    );

    const isMandatoryDowngrade = isFirstS || isSecondS || isFirstMandatoryH || isSecondMandatoryH || isCombinedMandatoryH;
    const hasAnyJEJ = first.hasJEJ || second.hasJEJ;
    const isAnyDowngrade = isMandatoryDowngrade || (isOptionalDowngrade && hasAnyJEJ);

    // Remove single-entry JEJ errors from both entries to let cross-validation govern
    const cleanS032Errors = (entry: ParsedEntry) => {
      removeEntryError(entry, /wajib mencantumkan detail tambahan "JEJ"/i);
      removeEntryError(entry, /Detail tambahan "JEJ"/i);
      removeEntryError(entry, /Cacat S03-2.*masuk kriteria turun tingkat.*JEJ/i);
      removeEntryError(entry, /dilarang dicantumkan jika tidak memenuhi kriteria turun tingkat/i);
      removeEntryError(entry, /Cacat S03-2 yang tidak masuk kriteria turun tingkat dilarang/i);
    };

    cleanS032Errors(first.entry);
    cleanS032Errors(second.entry);

    if (isAnyDowngrade) {
      // Prioritas urutan: Jika terdapat 1 tingkat S dan 1 tingkat H, tingkat S wajib ditulis di depan tingkat H
      const isFirstLevelS = isFirstS || first.level === 'S';
      const isSecondLevelS = isSecondS || second.level === 'S';
      const isFirstLevelH = isFirstMandatoryH || first.level === 'H';
      const isSecondLevelH = isSecondMandatoryH || second.level === 'H';

      if (!isFirstLevelS && isSecondLevelS && isFirstLevelH) {
        addEntryError(first.entry, 'Prioritas cacat S03-2 tingkat S wajib ditulis di depan tingkat H.');
        rowErrors.push('Prioritas cacat S03-2 tingkat S wajib ditulis di depan tingkat H.');
      }

      // Aturan penempatan JEJ pada gabungan cacat S03-2:
      // Jika terdapat tingkat S, maka tulisan JEJ harus berada pada cacat S03-2 yang bertingkat S, bukan lagi di akhir kalimat.
      // Jika tidak terdapat tingkat S (misal sesama tingkat H), maka JEJ wajib di ujung rangkaian kalimat (cacat kedua).
      const hasLevelS = isFirstLevelS || isSecondLevelS;

      if (hasLevelS) {
        if (isFirstLevelS && !isSecondLevelS) {
          // first adalah tingkat S, second bukan tingkat S: JEJ wajib pada first, dilarang pada second
          if (!first.hasJEJ) {
            addEntryError(first.entry, 'Pada gabungan cacat S03-2 jika terdapat tingkat S, keterangan "JEJ" wajib berada pada cacat S03-2 yang bertingkat S.');
          }
          if (second.hasJEJ) {
            addEntryError(second.entry, 'Pada gabungan cacat S03-2 jika terdapat tingkat S, keterangan "JEJ" harus berada pada cacat tingkat S, bukan di akhir kalimat (dilarang menulis JEJ pada cacat kedua).');
          }
        } else if (!isFirstLevelS && isSecondLevelS) {
          // second adalah tingkat S, first bukan tingkat S: JEJ pada second
          if (!second.hasJEJ) {
            addEntryError(second.entry, 'Pada gabungan cacat S03-2 jika terdapat tingkat S, keterangan "JEJ" wajib berada pada cacat S03-2 yang bertingkat S.');
          }
          if (first.hasJEJ) {
            addEntryError(first.entry, 'Pada gabungan cacat S03-2 jika terdapat tingkat S, keterangan "JEJ" harus berada pada cacat tingkat S (dilarang menulis JEJ pada cacat bukan tingkat S).');
          }
        } else {
          // Keduanya bertingkat S: 1x JEJ pada S03-2
          const jejCount = (first.hasJEJ ? 1 : 0) + (second.hasJEJ ? 1 : 0);
          if (jejCount === 0) {
            addEntryError(first.entry, 'Pada gabungan cacat S03-2 yang masuk kriteria turun tingkat, wajib mencantumkan 1x keterangan "JEJ".');
          } else if (jejCount > 1) {
            addEntryError(second.entry, 'Pada gabungan cacat S03-2, keterangan "JEJ" hanya ditulis 1x (tidak boleh ganda).');
          }
        }
      } else {
        // Tidak ada tingkat S (misal sesama tingkat H yang turun tingkat):
        // Wajib mencantumkan 1x "JEJ" di ujung rangkaian kalimat (pada cacat kedua)
        if (first.hasJEJ) {
          addEntryError(first.entry, 'Pada gabungan cacat S03-2 (sesama tingkat H), keterangan "JEJ" hanya ditulis 1x di ujung rangkaian kalimat (dilarang menulis JEJ pada cacat pertama).');
        }
        if (!second.hasJEJ) {
          addEntryError(second.entry, 'Pada gabungan cacat S03-2 yang masuk kriteria turun tingkat, wajib mencantumkan 1x "JEJ" di ujung rangkaian kalimat.');
        }
      }
    } else {
      // Keduanya tidak masuk kriteria turun tingkat (baik secara individu maupun jika digabungkan)
      // Walaupun muncul 2x tapi tidak masuk kriteria turun tingkat, tidak perlu/dilarang tulis JEJ di ujung kalimat dan tetap masuk Kolom TINGKAT 1
      if (first.hasJEJ) {
        addEntryError(first.entry, 'Cacat S03-2 tidak masuk kriteria turun tingkat sehingga dilarang mencantumkan keterangan "JEJ".');
      }
      if (second.hasJEJ) {
        addEntryError(second.entry, 'Cacat S03-2 tidak masuk kriteria turun tingkat sehingga dilarang mencantumkan keterangan "JEJ".');
      }
    }
  }

  // 2. CACAT S03-2 (TIDAK TURUN TINGKAT) + S03-1 DENGAN TOTAL C >= 20
  const s03_2_not_downgraded = infos.filter(i => i.isS03_2 && !i.isDowngradeS03_2_S && !i.isDowngradeS03_2_H);
  if (s03_2_not_downgraded.length >= 1 && s03_1_entries.length >= 1) {
    const sumC_S03_2 = s03_2_not_downgraded.reduce((acc, cur) => acc + cur.count, 0);
    const sumC_S03_1 = s03_1_entries.reduce((acc, cur) => acc + cur.count, 0);
    const totalC = sumC_S03_2 + sumC_S03_1;

    if (totalC >= 20) {
      // Prioritas S03-2 di depan S03-1
      const firstS03_2_idx = s03_2_not_downgraded[0].index;
      const firstS03_1_idx = s03_1_entries[0].index;
      if (firstS03_1_idx < firstS03_2_idx) {
        addEntryError(s03_1_entries[0].entry, 'Prioritas cacat S03-2 wajib ditulis di depan cacat S03-1.');
        rowErrors.push('Prioritas cacat S03-2 wajib ditulis di depan cacat S03-1.');
      }

      // S03-2 di depan tidak boleh JEJ
      s03_2_not_downgraded.forEach(item => {
        if (item.hasJEJ) {
          addEntryError(item.entry, 'Cacat S03-2 di depan tidak boleh memiliki keterangan "JEJ".');
        }
      });

      // S03-1 di ujung wajib JEJ
      const lastS03_1 = s03_1_entries[s03_1_entries.length - 1];
      removeEntryError(lastS03_1.entry, /Detail tambahan "JEJ" pada cacat S03-1 hanya diperbolehkan/i);
      removeEntryError(lastS03_1.entry, /Cacat S03-1 dengan jumlah ≥20C/i);

      if (!lastS03_1.hasJEJ) {
        addEntryError(lastS03_1.entry, `Total kemunculan cacat S03-2 dan S03-1 berjumlah ≥20C (${totalC}C), wajib mencantumkan keterangan "JEJ" di ujung rangkaian kalimat (pada S03-1).`);
      }
    }
  }

  // 3. JENIS CACAT BERBEDA SAMA-SAMA TURUN TINGKAT / JEJ
  const distinctDowngradedBases = Array.from(new Set(infos.filter(i => 
    i.isDowngradeS03_2_S || i.isDowngradeS03_2_H || i.isDowngradeS03_1_L || i.isDowngradeS04
  ).map(i => i.baseStand)));

  if (distinctDowngradedBases.length >= 2) {
    infos.forEach(item => {
      const isDowngraded = item.isDowngradeS03_2_S || item.isDowngradeS03_2_H || item.isDowngradeS03_1_L || item.isDowngradeS04;
      if (isDowngraded && !item.hasJEJ) {
        addEntryError(item.entry, `Untuk jenis cacat yang berbeda (${distinctDowngradedBases.join(' dan ')}) yang sama-sama turun tingkat, wajib mencantumkan "JEJ" pada masing-masing cacat (total 2x JEJ) dan masuk Kolom TINGKAT 3.`);
      }
    });
  }

  return { rowErrors, rowWarnings };
}

function stripJEJ(raw: string): string {
  return raw
    .replace(/\bJEJ\b/gi, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*,\s*$/, '')
    .replace(/^\s*,\s*/, '')
    .trim();
}

function ensureJEJ(raw: string): string {
  const clean = stripJEJ(raw);
  return `${clean} JEJ`;
}

/**
 * Automagically fixes a single row's keterangan and recommends Tingkat & Kode Cacat
 */
export function autoFixRowKeterangan(rawKeterangan: string, isYwi: boolean = false): { fixedKeterangan: string; recommendedTingkat: string; recommendedKodeCacat?: string } {
  const rawParts = splitReport(rawKeterangan);
  if (rawParts.length === 0) {
    return { fixedKeterangan: '', recommendedTingkat: '1' };
  }

  let fixedEntries = rawParts.map(p => autoFixEntry(p, isYwi));

  if (fixedEntries.length === 1) {
    const single = fixedEntries[0];
    const hasJEJ = /\bJEJ\b/i.test(single);
    const parsedSingle = parseEntry(single, 0, isYwi);
    return {
      fixedKeterangan: single,
      recommendedTingkat: hasJEJ ? '2' : '1',
      recommendedKodeCacat: parsedSingle.standCode || undefined,
    };
  }

  // Parse fixed entries to extract structure
  const parsed = fixedEntries.map((fe, idx) => parseEntry(fe, idx, isYwi));
  const infos = parsed.map((e, idx) => extractDefectInfo(e, idx));

  const s03_2_entries = infos.filter(i => i.isS03_2);
  const s03_1_entries = infos.filter(i => i.isS03_1);

  // KASUS 1 & 2 & 3: DUA CACAT S03-2
  if (infos.length === 2 && s03_2_entries.length === 2) {
    const [e1, e2] = s03_2_entries;
    const isFirstS = e1.isDowngradeS03_2_S;
    const isSecondS = e2.isDowngradeS03_2_S;
    const isFirstMandatoryH = e1.isMandatoryDowngradeS03_2_H;
    const isSecondMandatoryH = e2.isMandatoryDowngradeS03_2_H;

    // Combined downgrade check for 2 S03-2 defects:
    const combinedCount = e1.count + e2.count;
    const firstHasEachGte1 = (e1.lengthMin !== null ? e1.lengthMin >= 1.0 : (e1.lengthMax !== null && e1.lengthMax >= 1.0));
    const secondHasEachGte1 = (e2.lengthMin !== null ? e2.lengthMin >= 1.0 : (e2.lengthMax !== null && e2.lengthMax >= 1.0));
    const isCombinedMandatoryH = combinedCount >= 3 && firstHasEachGte1 && secondHasEachGte1;

    const firstHasEachGte05 = (e1.lengthMin !== null ? e1.lengthMin >= 0.5 : (e1.lengthMax !== null && e1.lengthMax >= 0.5));
    const secondHasEachGte05 = (e2.lengthMin !== null ? e2.lengthMin >= 0.5 : (e2.lengthMax !== null && e2.lengthMax >= 0.5));
    const isOptionalDowngrade = !isFirstS && !isSecondS && !isFirstMandatoryH && !isSecondMandatoryH && !isCombinedMandatoryH && (
      e1.isOptionalDowngradeS03_2_H ||
      e2.isOptionalDowngradeS03_2_H ||
      (combinedCount >= 4 && firstHasEachGte05 && secondHasEachGte05)
    );

    const isMandatoryDowngrade = isFirstS || isSecondS || isFirstMandatoryH || isSecondMandatoryH || isCombinedMandatoryH;
    const hasAnyJEJ = e1.hasJEJ || e2.hasJEJ;
    const isAnyDowngrade = isMandatoryDowngrade || (isOptionalDowngrade && hasAnyJEJ);

    if (isAnyDowngrade) {
      const isE1_S = isFirstS || e1.level === 'S';
      const isE2_S = isSecondS || e2.level === 'S';
      const isE1_H = isFirstMandatoryH || e1.level === 'H';

      let orderedEntries = [fixedEntries[0], fixedEntries[1]];
      if (!isE1_S && isE2_S && isE1_H) {
        // Swap to put S in front
        orderedEntries = [fixedEntries[1], fixedEntries[0]];
      }

      const hasS = isE1_S || isE2_S;
      if (hasS) {
        // JEJ wajib berada pada cacat S03-2 yang bertingkat S (yaitu di index 0 setelah prioritas S di depan)
        fixedEntries = [
          ensureJEJ(orderedEntries[0]),
          stripJEJ(orderedEntries[1]),
        ];
      } else {
        // Tanpa tingkat S (sesama tingkat H yang turun tingkat): JEJ di akhir rangkaian kalimat
        fixedEntries = [
          stripJEJ(orderedEntries[0]),
          ensureJEJ(orderedEntries[1]),
        ];
      }

      return {
        fixedKeterangan: fixedEntries.join(' , '),
        recommendedTingkat: '2',
        recommendedKodeCacat: 'S03-2',
      };
    } else {
      // Keduanya tidak masuk kriteria turun tingkat (baik secara individu maupun jika digabungkan) -> TINGKAT 1, dilarang JEJ (strip JEJ)
      fixedEntries = [
        stripJEJ(fixedEntries[0]),
        stripJEJ(fixedEntries[1]),
      ];
      return {
        fixedKeterangan: fixedEntries.join(' , '),
        recommendedTingkat: '1',
        recommendedKodeCacat: 'S03-2',
      };
    }
  }

  // KASUS 4: S03-2 (tidak turun tingkat) + S03-1 dengan Total C >= 20
  const s03_2_not_downgraded = infos.filter(i => i.isS03_2 && !i.isDowngradeS03_2_S && !i.isDowngradeS03_2_H);
  if (s03_2_not_downgraded.length >= 1 && s03_1_entries.length >= 1) {
    const sumC_S03_2 = s03_2_not_downgraded.reduce((acc, cur) => acc + cur.count, 0);
    const sumC_S03_1 = s03_1_entries.reduce((acc, cur) => acc + cur.count, 0);
    const totalC = sumC_S03_2 + sumC_S03_1;

    if (totalC >= 20) {
      // Prioritas S03-2 di depan, S03-1 di belakang
      // S03-2 tanpa JEJ, S03-1 di akhir dengan JEJ
      const fixedS03_2 = s03_2_not_downgraded.map(item => stripJEJ(fixedEntries[item.index]));
      const fixedS03_1 = s03_1_entries.map((item, idx) => {
        const isLast = idx === s03_1_entries.length - 1;
        return isLast ? ensureJEJ(fixedEntries[item.index]) : stripJEJ(fixedEntries[item.index]);
      });
      const combined = [...fixedS03_2, ...fixedS03_1];
      return {
        fixedKeterangan: combined.join(' , '),
        recommendedTingkat: '2',
        recommendedKodeCacat: 'S03-2',
      };
    }
  }

  // KASUS 5: JENIS CACAT BERBEDA SAMA-SAMA JEJ (misal S04 JEJ dan S03-2 JEJ)
  const distinctDowngradedBases = Array.from(new Set(infos.filter(i => 
    i.isDowngradeS03_2_S || i.isDowngradeS03_2_H || i.isDowngradeS03_1_L || i.isDowngradeS04
  ).map(i => i.baseStand)));

  if (distinctDowngradedBases.length >= 2) {
    fixedEntries = infos.map((item, idx) => {
      const isDowngraded = item.isDowngradeS03_2_S || item.isDowngradeS03_2_H || item.isDowngradeS03_1_L || item.isDowngradeS04;
      if (isDowngraded) {
        return ensureJEJ(fixedEntries[idx]);
      }
      return fixedEntries[idx];
    });
    return {
      fixedKeterangan: fixedEntries.join(' , '),
      recommendedTingkat: '3',
      recommendedKodeCacat: parsed[0]?.standCode || undefined,
    };
  }

  // General fallback:
  const jejCount = fixedEntries.filter(fe => /\bJEJ\b/i.test(fe)).length;
  let recommendedTingkat = '1';
  if (jejCount === 1) recommendedTingkat = '2';
  else if (jejCount >= 2) recommendedTingkat = '3';

  return {
    fixedKeterangan: fixedEntries.join(' , '),
    recommendedTingkat,
    recommendedKodeCacat: parsed[0]?.standCode || undefined,
  };
}

/**
 * Parses a full multi-line/comma-separated report block
 */
export function parseFullReport(rawReport: string, isYwi: boolean = false): ParsedEntry[] {
  if (!rawReport.trim()) return [];

  const tableReport = parseTableReport(rawReport, isYwi);
  if (tableReport.allEntries.length > 0) {
    return tableReport.allEntries;
  }

  const rawEntries = splitReport(rawReport);
  const cjxIndices = rawEntries
    .map((raw, idx) => /\bCJX\b/i.test(raw) ? idx : -1)
    .filter(idx => idx !== -1);
  const parsedEntries = rawEntries.map((raw, idx) => {
    const hasSiblingCjx = isYwi && cjxIndices.some(i => i !== idx);
    return parseEntry(raw, idx, isYwi, `single-e-${idx}`, hasSiblingCjx);
  });

  // Apply cross-validation rules to comma-separated entries as well
  validateCrossEntryRules(parsedEntries, isYwi);

  return parsedEntries;
}

/**
 * Automagically fixes common spelling and formatting issues in a raw report entry
 */
export function autoFixEntry(rawEntry: string, isYwi: boolean = false): string {
  const trimmed = rawEntry.trim();
  if (!trimmed) return '';

  // Special handling for F16-1 and F16-2 to preserve Chinese remarks
  if (/^F16-[12]/i.test(trimmed)) {
    const chineseIndex = trimmed.search(/[\u4e00-\u9fa5]/);
    if (chineseIndex !== -1) {
      let mainPart = trimmed.substring(0, chineseIndex).trim();
      let chinesePart = trimmed.substring(chineseIndex).trim();
      
      // Strip any trailing spaces or commas from mainPart
      mainPart = mainPart.replace(/[\s,，]+$/, '').trim();
      
      const words = mainPart.split(/\s+/).filter(Boolean);
      const fixedWords = words.map((w, idx) => {
        let wu = w.toUpperCase();
        if (idx === 0) {
          // Normalize to capitalized code
          if (/^F16-1$/i.test(wu)) return 'F16-1';
          if (/^F16-2$/i.test(wu)) return 'F16-2';
          return wu;
        } else if (idx === 1) {
          // Force DA
          return 'DA';
        } else if (idx === 3) {
          // Normalize detail, e.g. h/pz0-1mm -> H/PZ0-1MM
          let fixedDetail = wu;
          if (wu.startsWith('H/')) {
            if (!wu.endsWith('MM')) {
              fixedDetail = wu + 'MM';
            }
            fixedDetail = fixRangeOrdering(fixedDetail);
          }
          return fixedDetail;
        } else if (idx === 4) {
          // Force JEJ
          return 'JEJ';
        }
        return wu;
      });
      
      let fixedChinese = chinesePart.replace(/mm/gi, 'MM');
      fixedChinese = fixedChinese.replace(/,/g, '，');
      
      return `${fixedWords.join(' ')} ${fixedChinese}`;
    }
  }

  // 1. Extract trailing remark first
  const { core, remark } = extractTrailingRemark(trimmed);

  if (/^R59(?:-[A-Z0-9]+)?\b/i.test(trimmed)) {
    return 'R59 CJX JEJ';
  }

  if (/^LDW:\s*[1-9]MM$/i.test(trimmed)) {
    return trimmed.replace(/\s+/g, '').toUpperCase();
  }

  if (isR50SystemPattern(trimmed)) {
    // Normalize casing, e.g., r50-2(x):-10 -> R50-2(X):-10
    return trimmed.toUpperCase().replace(/\s+/g, '');
  }

  // 2. Shift marker formatting (F1-F8 , 截止06.00)
  const isShiftPattern = /^F\d(-\d)?/i.test(core);
  if (isShiftPattern) {
    let fixed = core.toUpperCase();
    fixed = fixed.replace(/，/g, ' , ');
    fixed = fixed.replace(/\s*,\s*/g, ' , ');
    if (remark) {
      return `${fixed} , ${remark}`;
    }
    return fixed;
  }

  // Tokenize the core split by space
  const rawTokens = core.split(/\s+/).filter(Boolean);
  if (rawTokens.length === 0) return '';

  // Stand Code (Token 1)
  let standToken = (rawTokens[0] || '').toUpperCase();
  if (/^[RS]\d{2}\d$/i.test(standToken)) {
    standToken = `${standToken.substring(0, 3)}-${standToken.substring(3)}`;
  } else if (/^[RS]\d{2}_\d$/i.test(standToken)) {
    standToken = standToken.replace('_', '-');
  }

  const isR01 = standToken === 'R01' || standToken.startsWith('R01-');
  const isR03 = standToken === 'R03' || standToken.startsWith('R03-');
  const isR05 = standToken === 'R05' || standToken.startsWith('R05-');
  const isCC = standToken === 'CC' || standToken.startsWith('CC-');
  const isR05OrCC = isR05 || isCC;

  // Determine defect code presence
  let hasDefectCode = true;
  if (rawTokens.length > 1) {
    const t2Upper = (rawTokens[1] || '').toUpperCase();
    const isT2Defect = isDefectPattern(rawTokens[1]);
    const isKnown = t2Upper in DEFECTS_DICT;
    if (!isT2Defect || !isKnown) {
      hasDefectCode = false;
    }
  }

  const defectToken = (hasDefectCode && rawTokens.length > 1) ? (rawTokens[1] || '').toUpperCase() : '';
  const idToken = hasDefectCode 
    ? (rawTokens[2] ? rawTokens[2].toUpperCase() : '') 
    : (rawTokens[1] ? rawTokens[1].toUpperCase() : '');

  // Find remaining tokens starting after Stand, Defect, ID
  const startIdx = hasDefectCode ? 3 : 2;
  const remainingTokens = rawTokens.slice(startIdx);

  const allowedRemarks = ['ZL', 'CJX', 'YCL', 'YQC', 'JEJ'];
  if (isR05) {
    allowedRemarks.push('M');
  }
  const remarkTokens: string[] = [];
  const detailTokens: string[] = [];

  remainingTokens.forEach((tok) => {
    const tu = (tok || '').toUpperCase();
    const isYQCWithMeter = /^YQC(\d+M)?$/i.test(tu);
    if (allowedRemarks.includes(tu) || isYQCWithMeter) {
      remarkTokens.push(tu);
    } else {
      detailTokens.push(tok);
    }
  });

  let levelPart = '';
  let detailParts: string[] = [];

  if (isR05OrCC) {
    // For R05 or CC, there's no level. All detail tokens are parts of the details.
    detailTokens.forEach((tok) => {
      const cleanTok = tok.startsWith('/') ? tok.substring(1) : tok;
      if (cleanTok) {
        detailParts.push(cleanTok);
      }
    });
  } else {
    // Other defects have level and/or detail parts
    if (detailTokens.length > 0) {
      const firstDetail = detailTokens[0];
      const slashIdx = firstDetail.indexOf('/');
      if (slashIdx !== -1) {
        levelPart = firstDetail.substring(0, slashIdx).toUpperCase();
        const rest = firstDetail.substring(slashIdx + 1);
        if (rest) {
          detailParts.push(rest);
        }
      } else {
        levelPart = firstDetail.toUpperCase();
      }

      // Add any remaining detail tokens
      for (let i = 1; i < detailTokens.length; i++) {
        const tok = detailTokens[i];
        const cleanTok = tok.startsWith('/') ? tok.substring(1) : tok;
        if (cleanTok) {
          detailParts.push(cleanTok);
        }
      }
    }
  }

  // Handle R01 or R03 wave defect conversion (M/BD or H/BD or BD -> level BD and empty details)
  if (isR01 || isR03) {
    if (levelPart === 'BD' || detailParts.some(p => p.toUpperCase() === 'BD')) {
      levelPart = 'BD';
      detailParts = [];
    }
  }

  // Fix and normalize details
  const fixedDetailParts = detailParts.map((part) => {
    let p = part.toUpperCase();
    if (/^K\d+$/i.test(p)) {
      p = `${p}MM`;
    } else if (/^JB\d+$/i.test(p)) {
      p = `${p}MM`;
    } else if (/^SD\d+$/i.test(p)) {
      p = `${p}MM`;
    } else if (/^ZQ\d+$/i.test(p)) {
      p = `${p}MM`;
    } else if (/^(PZ|PK|PB|PH)\d+(\.\d+)?(-\d+(\.\d+)?)?$/i.test(p)) {
      p = `${p}MM`;
    } else if (p.endsWith('MM') || p.endsWith('mm')) {
      p = `${p.substring(0, p.length - 2)}MM`;
    }
    p = fixRangeOrdering(p);
    return p;
  }).filter(Boolean);

  // YWI auto correction for R18 and R52 (S04 is flexible/optional, so excluded from compulsory corrections)
  const isYwiTarget = isYwi && ['R18', 'R52'].includes(standToken.split('-')[0].toUpperCase());
  const isHpTarget = !isYwi && ['R18', 'R52'].includes(standToken.split('-')[0].toUpperCase()) && levelPart === 'H';
  const isEkorTarget = ['R18', 'R52'].includes(standToken.split('-')[0].toUpperCase()) && 
                       levelPart === 'H' && 
                       idToken && 
                       idToken.toUpperCase().startsWith('W');

  let meterVal: number | null = null;
  if ((isYwiTarget || isHpTarget) && !isEkorTarget) {
    meterVal = extractYwiMeter(idToken);
  }

  let finalDetailParts = [...fixedDetailParts];
  let finalRemarkTokens = [...remarkTokens];

  if (isEkorTarget) {
    // 1. Clean existing ZL, CJX, JEJ from finalRemarkTokens
    finalRemarkTokens = finalRemarkTokens.filter(r => r !== 'ZL' && r !== 'CJX' && r !== 'JEJ');

    // 2. Clean existing JYQC from finalDetailParts
    finalDetailParts = finalDetailParts.map(p => (p || '').toUpperCase().split('/')).flat().filter(p => p && p !== 'JYQC');

    // 3. Add correct tokens based on existing remarks
    const hasZl = remarkTokens.some(r => r && r.toUpperCase() === 'ZL');
    const hasJej = remarkTokens.some(r => r && r.toUpperCase() === 'JEJ');

    if (hasZl && hasJej) {
      finalRemarkTokens.push('ZL', 'JEJ');
    } else if (hasZl) {
      finalRemarkTokens.push('ZL');
    } else if (hasJej) {
      finalRemarkTokens.push('ZL', 'JEJ');
    } else {
      // Default to ZL
      finalRemarkTokens.push('ZL');
    }
  }

  if (isYwiTarget && meterVal !== null && !isEkorTarget) {
    // 1. Clean existing ZL, CJX, JEJ from finalRemarkTokens
    finalRemarkTokens = finalRemarkTokens.filter(r => r !== 'ZL' && r !== 'CJX' && r !== 'JEJ');

    // 2. Clean existing JYQC from finalDetailParts
    finalDetailParts = finalDetailParts.map(p => (p || '').toUpperCase().split('/')).flat().filter(p => p && p !== 'JYQC');

    // 3. Add correct tokens based on meterVal
    if (meterVal <= 5) {
      finalDetailParts.push('JYQC');
    } else if (meterVal >= 6 && meterVal < 7) {
      finalRemarkTokens.push('ZL', 'JEJ');
    } else if (meterVal === 7) {
      const hadCJX = remarkTokens.some(r => r && r.toUpperCase() === 'CJX');
      if (hadCJX) {
        finalRemarkTokens.push('CJX', 'JEJ');
      } else {
        finalRemarkTokens.push('ZL', 'JEJ');
      }
    } else if (meterVal > 7 && meterVal <= 25) {
      finalRemarkTokens.push('CJX', 'JEJ');
    } else if (meterVal > 25) {
      finalRemarkTokens.push('JEJ');
    }
  }

  if (isHpTarget && meterVal !== null && !isEkorTarget) {
    // 1. Clean existing ZL, CJX, JEJ from finalRemarkTokens
    finalRemarkTokens = finalRemarkTokens.filter(r => r !== 'ZL' && r !== 'CJX' && r !== 'JEJ');

    // 2. Clean existing JYQC from finalDetailParts
    finalDetailParts = finalDetailParts.map(p => (p || '').toUpperCase().split('/')).flat().filter(p => p && p !== 'JYQC');

    // 3. Add correct tokens based on meterVal
    if (meterVal <= 15) {
      // cukup sampai kode tingkat saja
    } else if (meterVal >= 16 && meterVal <= 17) {
      finalRemarkTokens.push('ZL', 'JEJ');
    } else if (meterVal > 17 && meterVal <= 25) {
      finalRemarkTokens.push('CJX', 'JEJ');
    } else if (meterVal > 25) {
      finalRemarkTokens.push('JEJ');
    }
  }

  // Assemble fixed core
  const finalTokens: string[] = [];
  finalTokens.push(standToken);
  if (hasDefectCode && defectToken) {
    finalTokens.push(defectToken);
  }
  finalTokens.push(idToken);

  if (isR05OrCC) {
    if (finalDetailParts.length > 0) {
      finalTokens.push(finalDetailParts.join('/'));
    }
  } else {
    if (levelPart) {
      if (finalDetailParts.length > 0) {
        finalTokens.push(`${levelPart}/${finalDetailParts.join('/')}`);
      } else {
        finalTokens.push(levelPart);
      }
    }
  }

  // Add standard remarks
  finalRemarkTokens.forEach((rem) => {
    finalTokens.push(rem);
  });

  const fixedCore = finalTokens.join(' ');
  if (remark) {
    return `${fixedCore} , ${remark}`;
  }
  return fixedCore;
}

/**
 * Automagically fixes the entire multi-entry report block
 */
export function autoFixFullReport(rawReport: string, isYwi: boolean = false): string {
  if (!rawReport.trim()) return '';

  const tableReport = parseTableReport(rawReport, isYwi);
  if (tableReport.rows.length > 0 && (tableReport.isTableFormat || tableReport.hasHeader || rawReport.includes('\n'))) {
    const fixedLines: string[] = [];
    for (const row of tableReport.rows) {
      if (row.isHeader) {
        fixedLines.push('TINGKAT\tKODE CACAT\tKETERANGAN');
        continue;
      }
      
      const rawKeterangan = row.keterangan || row.entries.map(e => e.raw).join(' , ');
      const { fixedKeterangan, recommendedTingkat, recommendedKodeCacat } = autoFixRowKeterangan(rawKeterangan, isYwi);
      
      let tingkat = row.tingkat;
      if (!tingkat || tingkat.trim() === '' || (!['1', '2', '3', 'BD'].includes(tingkat.trim()))) {
        tingkat = recommendedTingkat;
      } else {
        // If the calculated rule dictates level 2 or 3, enforce it
        tingkat = recommendedTingkat;
      }

      let kodeCacat = row.kodeCacat;
      if (!kodeCacat && recommendedKodeCacat) {
        kodeCacat = recommendedKodeCacat;
      } else if (!kodeCacat && row.entries.length > 0 && row.entries[0].standCode) {
        kodeCacat = row.entries[0].standCode;
      } else if (!kodeCacat) {
        kodeCacat = 'R18';
      }

      fixedLines.push(`${tingkat}\t${kodeCacat}\t${fixedKeterangan}`);
    }
    return fixedLines.join('\n');
  }

  // Split by commas/newlines preserving special Chinese remarks
  const { fixedKeterangan } = autoFixRowKeterangan(rawReport, isYwi);
  return fixedKeterangan;
}

/**
 * Automatically converts unformatted or partial text into a compliant 3-column TSV table structure
 * (TINGKAT \t KODE CACAT \t KETERANGAN)
 * Defaulting Tingkat to "1" (or "2"/"3" based on JEJ rules) and Kode Cacat to the first defect code found in Keterangan.
 */
export function autoFixExcelTableStructure(rawReport: string, isYwi: boolean = true): string {
  if (!rawReport.trim()) return '';

  const lines = rawReport.split(/\r?\n/);
  const fixedLines: string[] = [];

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      continue;
    }

    const upper = trimmed.toUpperCase();
    if (
      (upper.includes('TINGKAT') && upper.includes('KETERANGAN')) ||
      (upper.includes('TINGKAT') && upper.includes('KODE CACAT'))
    ) {
      fixedLines.push('TINGKAT\tKODE CACAT\tKETERANGAN');
      continue;
    }

    let tingkat = '1';
    let kodeCacat = '';
    let keterangan = trimmed;

    if (rawLine.includes('\t')) {
      const parts = rawLine.split('\t');
      if (parts.length >= 3) {
        tingkat = parts[0].trim() || '1';
        kodeCacat = parts[1].trim();
        keterangan = parts.slice(2).join('\t').trim();
      } else if (parts.length === 2) {
        const p0 = parts[0].trim();
        const p1 = parts[1].trim();
        if (/^[123]|BD$/i.test(p0)) {
          tingkat = p0;
          keterangan = p1;
        } else {
          kodeCacat = p0;
          keterangan = p1;
        }
      }
    } else if (rawLine.includes('|')) {
      const parts = rawLine.split('|').map(s => s.trim()).filter(Boolean);
      if (parts.length >= 3) {
        tingkat = parts[0] || '1';
        kodeCacat = parts[1];
        keterangan = parts.slice(2).join(' | ').trim();
      } else if (parts.length === 2) {
        tingkat = parts[0] || '1';
        keterangan = parts[1];
      }
    } else if (/\s{2,}/.test(trimmed)) {
      const parts = trimmed.split(/\s{2,}/).map(s => s.trim());
      if (parts.length >= 3) {
        tingkat = parts[0] || '1';
        kodeCacat = parts[1];
        keterangan = parts.slice(2).join(' ').trim();
      }
    }

    // Split keterangan to find entries and defect code
    const rawEntries = splitReport(keterangan);
    const parsedEntries = rawEntries.map((re, idx) => parseEntry(re, idx, isYwi));

    if (!kodeCacat && parsedEntries.length > 0) {
      const firstEntry = parsedEntries[0];
      if (firstEntry?.standCode) {
        kodeCacat = firstEntry.standCode.toUpperCase().trim();
      } else {
        const m = keterangan.match(/^([RSFD]\d+(?:-[A-Z0-9]+)?|[A-Z]{2,4})/i);
        if (m) {
          kodeCacat = m[1].toUpperCase();
        } else {
          kodeCacat = 'R18';
        }
      }
    }

    if (!kodeCacat) {
      kodeCacat = 'R18';
    }

    // Count JEJ to accurately set tingkat if tingkat is '1'
    const jejCount = parsedEntries.filter(e => 
      /\bJEJ\b/i.test(e.raw) || 
      (e.remarks && e.remarks.toUpperCase().split(/\s+/).includes('JEJ')) ||
      (e.details && e.details.toUpperCase().split('/').includes('JEJ')) ||
      e.tokens.some(t => (t.text || '').toUpperCase() === 'JEJ')
    ).length;

    if (!tingkat || tingkat === '1') {
      if (jejCount >= 2) {
        tingkat = '3';
      } else if (jejCount === 1) {
        tingkat = '2';
      } else {
        tingkat = '1';
      }
    }

    fixedLines.push(`${tingkat}\t${kodeCacat}\t${keterangan}`);
  }

  return fixedLines.join('\n');
}

