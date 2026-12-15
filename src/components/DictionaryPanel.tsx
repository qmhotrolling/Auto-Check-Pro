/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Search, 
  Info, 
  Layers, 
  AlertCircle, 
  FileText, 
  Flame, 
  BookOpen, 
  CheckCircle2, 
  XCircle, 
  MapPin, 
  Sliders, 
  MessageSquare, 
  ShieldAlert,
  Ruler,
  Hash
} from 'lucide-react';
import { STANDS_DICT, DEFECTS_DICT, LEVELS_DICT, DETAILS_DICT, REMARKS_DICT, isEdgeDefect, isEdgeStand } from '../utils/parser';
import { copyTextToClipboard } from '../utils/clipboard';

interface RulePointItem {
  html: string;
  examples?: string[];
}

interface DefectRule {
  code: string;
  name: string;
  category: 'TEPI' | 'PERMUKAAN';
  color: string;
  points: (string | RulePointItem)[];
  examples?: string[];
}

const DEFECT_RULES: DefectRule[] = [
  // CACAT TEPI (9)
  {
    code: 'R02',
    name: 'Kerusakan bagian tepi',
    category: 'TEPI',
    color: 'rose',
    points: [
      { html: 'Wajib menggunakan kode lokasi tepi: <b>DS</b>, <b>OS</b>, atau <b>B</b>.', examples: ['R02-1 DS T1M H', 'R02-1 OS W4Q H', 'R02-1 B ZJ M'] },
      { html: '<b>Dilarang</b> menggunakan format meteran 6-digit angka bulat.' },
      { html: 'Wajib menggunakan format identitas <b>T</b> (kepala) atau <b>W</b> (ekor) diikuti <b>Q</b> (lingkaran) atau <b>M</b> (meter) + Kode Tingkat (H/L/M/S) setelah meteran.', examples: ['R02-1 DS T1M H', 'R02-1 OS W4Q H', 'R02-1 DS T/W3Q M'] },
      { html: 'Khusus sub-kode <b>R02-1</b> diperbolehkan menggunakan meteran khusus <b>ZJ</b>.', examples: ['R02-1 B ZJ M'] }
    ],
    examples: [
      'R02-1 DS T1M H',
      'R02-1 OS W4Q H',
      'R02-1 B ZJ M',
      'R02-1 DS T/W3Q M'
    ]
  },
  {
    code: 'R04',
    name: 'Kerusakan transportasi',
    category: 'TEPI',
    color: 'rose',
    points: [
      { html: 'Wajib menggunakan kode lokasi tepi: <b>DS</b>, <b>OS</b>, atau <b>B</b>.', examples: ['R04 DS T1M H', 'R04 OS W4Q M'] },
      { html: '<b>Dilarang</b> menggunakan format meteran 6-digit angka bulat.' },
      { html: 'Wajib menggunakan format identitas <b>T</b> (kepala) atau <b>W</b> (ekor) diikuti <b>Q</b> (lingkaran) atau <b>M</b> (meter) + Kode Tingkat (H/L/M/S) setelah meteran.', examples: ['R04 DS T1M H', 'R04 OS W4Q M', 'R04 B T/W2Q L'] }
    ],
    examples: [
      'R04 DS T1M H',
      'R04 OS W4Q M',
      'R04 B T/W2Q L'
    ]
  },
  {
    code: 'R05',
    name: 'Skoliosis, penggulungan buruk',
    category: 'TEPI',
    color: 'teal',
    points: [
      { html: 'Wajib menggunakan kode lokasi tepi: <b>DS</b>, <b>OS</b>, atau <b>B</b>.', examples: ['CC DS T4Q 50MM', 'R05 OS W4Q 100MM YCL'] },
      { html: 'Menggunakan format identitas meteran khusus <b>W...Q</b> atau <b>T...Q</b> (misal: W4Q atau T2Q).', examples: ['R05 DS W4Q 100MM ZL', 'CC B W20Q 30MM'] },
      { html: 'Wajib menyertakan detail rincian berupa ukuran kelebaran skoliosis gulungan dalam satuan <b>MM</b> (misal: 100MM atau 70MM).', examples: ['CC DS T4Q 50MM', 'R05 DS T3Q 70MM M'] },
      { html: '<b>1. Jenis Biasa</b>: Diikuti detail tambahan <b>ZL</b> atau <b>YCL</b> setelah kelebaran.', examples: ['R05 DS W4Q 100MM ZL', 'R05 OS W4Q 100MM YCL'] },
      { html: '<b>2. Jenis Tingkat M</b>: Diikuti penulisan tingkat <b>M</b> setelah kelebaran.', examples: ['R05 DS T3Q 70MM M', 'R05 B W2Q 50MM M'] },
      { html: '<b>3. Jenis Tingkat Lain</b>: Diikuti tingkat keparahan (L, M, H, S) dan detail tambahan (ZL, YCL) setelah kelebaran.', examples: ['R05 DS T4Q 100MM H YCL', 'R05 OS W3Q 80MM L ZL'] },
      { html: '• <b>Kode Pengganti CC</b>: Sekarang, kode <b>CC</b> dapat digunakan untuk menggantikan kode cacat R05 tanpa menyertakan kode tingkat cacat.', examples: ['CC B W20Q 30MM', 'CC DS T4Q 50MM', 'CC OS W5Q 60MM'] }
    ],
    examples: [
      'R05 DS W4Q 100MM ZL',
      'R05 OS W4Q 100MM YCL',
      'R05 DS T3Q 70MM M',
      'R05 DS T4Q 100MM H YCL',
      'CC B W20Q 30MM',
      'CC DS T4Q 50MM'
    ]
  },
  {
    code: 'R06',
    name: 'Roll baja longgar',
    category: 'TEPI',
    color: 'rose',
    points: [
      { html: 'Wajib menggunakan kode lokasi tepi: <b>DS</b>, <b>OS</b>, atau <b>B</b>.', examples: ['R06 OS W4Q H', 'R06 DS T1M M'] },
      { html: '<b>Dilarang</b> menggunakan format meteran 6-digit angka bulat.' },
      { html: 'Wajib menggunakan format identitas <b>T</b> (kepala) atau <b>W</b> (ekor) diikuti <b>Q</b> (lingkaran) atau <b>M</b> (meter) + Kode Tingkat (H/L/M/S) setelah meteran.', examples: ['R06 OS W4Q H', 'R06 DS T1M M', 'R06 B T/W2Q L'] }
    ],
    examples: [
      'R06 OS W4Q H',
      'R06 DS T1M M',
      'R06 B T/W2Q L'
    ]
  },
  {
    code: 'R31',
    name: 'Retakan sifat kontinu',
    category: 'TEPI',
    color: 'rose',
    points: [
      { html: 'Wajib menggunakan kode lokasi tepi: <b>DS</b>, <b>OS</b>, atau <b>B</b>.', examples: ['R31 DS T1M H', 'R31 OS W4Q M'] },
      { html: '<b>Dilarang</b> menggunakan format meteran 6-digit angka bulat.' },
      { html: 'Wajib menggunakan format identitas <b>T</b> (kepala) atau <b>W</b> (ekor) diikuti <b>Q</b> (lingkaran) atau <b>M</b> (meter) + Kode Tingkat (H/L/M/S) setelah meteran.', examples: ['R31 DS T1M H', 'R31 OS W4Q M', 'R31 B T/W3Q H'] }
    ],
    examples: [
      'R31 DS T1M H',
      'R31 OS W4Q M',
      'R31 B T/W3Q H'
    ]
  },
  {
    code: 'R32',
    name: 'Retakan tepi putus-putus',
    category: 'TEPI',
    color: 'rose',
    points: [
      { html: 'Wajib menggunakan kode lokasi tepi: <b>DS</b>, <b>OS</b>, atau <b>B</b>.', examples: ['R32 OS W4Q H', 'R32 DS T1M M'] },
      { html: '<b>Dilarang</b> menggunakan format meteran 6-digit angka bulat.' },
      { html: 'Wajib menggunakan format identitas <b>T</b> (kepala) atau <b>W</b> (ekor) diikuti <b>Q</b> (lingkaran) atau <b>M</b> (meter) + Kode Tingkat (H/L/M/S) setelah meteran.', examples: ['R32 OS W4Q H', 'R32 DS T1M M', 'R32 B T/W2Q L'] }
    ],
    examples: [
      'R32 OS W4Q H',
      'R32 DS T1M M',
      'R32 B T/W2Q L'
    ]
  },
  {
    code: 'R58',
    name: 'Bentuk persegi delapan',
    category: 'TEPI',
    color: 'rose',
    points: [
      { html: 'Kategori Cacat Tepi.' },
      { html: '<b>Status Validasi:</b> Aturan penulisan valid akan menyusul saat aturan baru dikeluarkan. Penginputan kode cacat ini otomatis memicu error validasi.' }
    ],
    examples: [
      'Aturan penulisan valid akan menyusul saat aturan baru dikeluarkan'
    ]
  },
  {
    code: 'R59',
    name: 'DIAMETER DALAM',
    category: 'TEPI',
    color: 'rose',
    points: [
      { html: 'Kategori Cacat Tepi/Permukaan.' },
      { html: 'Hanya ada satu format penulisan valid yaitu <b>R59 CJX JEJ</b>.', examples: ['R59 CJX JEJ'] }
    ],
    examples: [
      'R59 CJX JEJ'
    ]
  },
  {
    code: 'R60',
    name: 'Gulungan bentuk telur',
    category: 'TEPI',
    color: 'rose',
    points: [
      { html: 'Kategori Cacat Tepi.' },
      { html: '<b>Status Validasi:</b> Aturan penulisan valid akan menyusul saat aturan baru dikeluarkan. Penginputan kode cacat ini otomatis memicu error validasi.' }
    ],
    examples: [
      'Aturan penulisan valid akan menyusul saat aturan baru dikeluarkan'
    ]
  },
  {
    code: 'S11',
    name: 'Retak pembuatan baja',
    category: 'TEPI',
    color: 'rose',
    points: [
      { html: 'Merupakan kategori Cacat Tepi, wajib menggunakan kode posisi tepi: <b>DS</b>, <b>OS</b>, atau <b>B</b>.', examples: ['S11 DS 005005 H/SD20MM', 'S11 OS 010010 M/SD15MM', 'S11 B 002002 L/SD10MM'] },
      { html: 'Satu-satunya kategori cacat yang diizinkan melampirkan parameter kedalaman khusus dengan format <b>SD...MM</b> (contoh: <code>SD20MM</code>) setelah separator tingkat keparahan.', examples: ['S11 DS 005005 H/SD20MM', 'S11 OS 010010 M/SD15MM'] },
      { html: 'Format rentang kedalaman SD harus dari angka terkecil ke terbesar (contoh: <code>SD10-20MM</code>).', examples: ['S11 DS 005005 H/SD10-20MM'] },
      { html: 'Penggunaan kode kedalaman SD selain pada S11 akan memicu error otomatis.' }
    ],
    examples: [
      'S11 DS 005005 H/SD20MM',
      'S11 OS 010010 M/SD15MM',
      'S11 B 002002 L/SD10MM',
      'S11 DS 005005 H/SD10-20MM'
    ]
  },

  // CACAT PERMUKAAN (30)
  {
    code: 'R01',
    name: 'Kelebaran buruk',
    category: 'PERMUKAAN',
    color: 'indigo',
    points: [
      { html: 'Kategori Cacat Permukaan, hanya menggunakan kode posisi <b>DA</b>.', examples: ['R01-1 DA 001020 M/PZ10MM', 'R01-3 DA 001080 BD'] },
      { html: 'Wajib menggunakan subkode cacat spesifik: <b>R01-1</b>, <b>R01-2</b>, atau <b>R01-3</b>.', examples: ['R01-1 DA 001020 M/PZ10MM', 'R01-2 DA 002040 H/PK15MM', 'R01-3 DA 001080 BD'] },
      { html: '<b>1. Jenis Biasa (Penyempitan/Pelebaran)</b>: Wajib memiliki rincian detail parameter <b>PZ</b> atau <b>PK</b> (misal: PZ10MM atau PK15MM) dengan tingkat cacat L, M, H, S.', examples: ['R01-1 DA 001020 M/PZ10MM', 'R01-2 DA 002040 H/PK15MM', 'R01-1 DA 001050 M/PZ10MM'] },
      { html: '<b>2. Jenis Gelombang</b>: Tingkat cacat berubah menjadi kode <b>BD</b> langsung (tanpa detail tambahan dan tanpa penulisan M/BD).', examples: ['R01-3 DA 001080 BD', 'R01-1 DA 002050 BD'] }
    ],
    examples: [
      'R01-3 DA 001080 BD',
      'R01-1 DA 001020 M/PZ10MM',
      'R01-2 DA 002040 H/PK15MM'
    ]
  },
  {
    code: 'R03',
    name: 'Ketebalan buruk',
    category: 'PERMUKAAN',
    color: 'purple',
    points: [
      { html: 'Kategori Cacat Permukaan, hanya menggunakan kode posisi <b>DA</b>.', examples: ['R03-1 DA 001550 M', 'R03-2 DA 001050 M/PB0.10MM', 'R03-3 DA 001080 BD'] },
      { html: 'Wajib menggunakan subkode cacat spesifik: <b>R03-1</b>, <b>R03-2</b>, atau <b>R03-3</b>.', examples: ['R03-1 DA 001550 M', 'R03-2 DA 001050 M/PB0.10MM', 'R03-3 DA 001030 M/PH0.05-0.08MM'] },
      { html: '<b>1. Jenis Biasa (Penipisan/Penebalan)</b>: Tanpa detail atau dengan detail rincian <b>PB</b> (Penipisan) atau <b>PH</b> (Penebalan) dalam satuan MM.', examples: ['R03-1 DA 001550 M', 'R03-2 DA 001050 M/PB0.10MM', 'R03-3 DA 001030 M/PH0.05-0.08MM'] },
      { html: '<b>2. Format Rentang Nilai</b>: Format rentang angka wajib dari angka terkecil ke angka terbesar (contoh: <code>PH0.05-0.08MM</code>).', examples: ['R03-3 DA 001030 M/PH0.05-0.08MM', 'R03-2 DA 002040 H/PB0.05-0.10MM'] },
      { html: '<b>3. Jenis Gelombang</b>: Tingkat cacat berubah menjadi kode <b>BD</b> langsung (tanpa penulisan M/BD).', examples: ['R03-3 DA 001080 BD', 'R03-1 DA 002050 BD'] }
    ],
    examples: [
      'R03-1 DA 001550 M',
      'R03-2 DA 001050 M/PB0.10MM',
      'R03-3 DA 001030 M/PH0.05-0.08MM',
      'R03-3 DA 001080 BD'
    ]
  },
  {
    code: 'R08',
    name: 'Ekor buruk',
    category: 'PERMUKAAN',
    color: 'emerald',
    points: [
      { html: 'Kategori Cacat Permukaan.' },
      { html: 'Penulisan Kode Lokasi bersifat opsional (dapat dilewati jika tidak ada lokasinya).', examples: ['R08 W1Q H', 'R08 DA W3M H', 'R08 W2Q M'] }
    ],
    examples: [
      'R08 W1Q H',
      'R08 DA W3M H',
      'R08 W2Q M'
    ]
  },
  {
    code: 'R09',
    name: 'Lipatan',
    category: 'PERMUKAAN',
    color: 'emerald',
    points: [
      { html: 'Kategori Cacat Permukaan.' },
      { html: 'Penulisan Kode Lokasi bersifat opsional (dapat dilewati jika tidak ada lokasinya).', examples: ['R09 W1Q H', 'R09 DA W3M H', 'R09 W2M M'] }
    ],
    examples: [
      'R09 W1Q H',
      'R09 DA W3M H',
      'R09 W2M M'
    ]
  },
  {
    code: 'R10',
    name: 'Bekas gerigi',
    category: 'PERMUKAAN',
    color: 'indigo',
    points: [
      { html: 'Kategori Cacat Permukaan yang hanya terjadi pada bagian ekor gulungan.' },
      { html: 'Wajib menggunakan format identitas ekor <b>W</b> (misal: W8Q atau W8M) dengan tingkat cacat dan detail tambahan <b>ZL</b> atau <b>YQC</b>.', examples: ['R10 DA W8Q H ZL', 'R10 DA W8M H YQC'] },
      { html: 'Penulisan hanya sampai tingkat saja tanpa ada 2C apalagi penulisan tingkat ganda.' }
    ],
    examples: [
      'R10 DA W8Q H ZL',
      'R10 DA W8M H YQC'
    ]
  },
  {
    code: 'R11',
    name: 'Goresan hot rolling',
    category: 'PERMUKAAN',
    color: 'indigo',
    points: [
      { html: 'Kategori Cacat Permukaan.' },
      { html: 'Diperbolehkan menggunakan kode rincian detail <b>JD</b> (Cacat berkelanjutan).', examples: ['R11 DA 002100 H/JD', 'R11 DA 003050 M/JD'] },
      { html: 'Dapat ditulis biasa tanpa rincian detail JD.', examples: ['R11 DA 005010 M'] }
    ],
    examples: [
      'R11 DA 002100 H/JD',
      'R11 DA 005010 M',
      'R11 DA 003050 M/JD'
    ]
  },
  {
    code: 'R13',
    name: 'Bekas roll',
    category: 'PERMUKAAN',
    color: 'sky',
    points: [
      { html: 'Kategori Cacat Permukaan.' },
      { html: 'Wajib menggunakan sub-kode cacat: <b>R13-1</b>, <b>R13-2</b>, atau <b>R13-3</b>.', examples: ['R13-1 BO ZQ2030MM H JEJ', 'R13-2 BO ZQ1940MM L/JB390MM', 'R13-3 BO 001005 M/ZQ1900MM'] },
      { html: 'Wajib menyertakan parameter detail siklus <b>ZQ</b> diikuti tepat 4 digit angka dan diakhiri MM (contoh: <code>ZQ1940MM</code>).', examples: ['R13-1 BO ZQ2030MM H JEJ', 'R13-1 BO 001234 H/ZQ2200MM JEJ'] },
      { html: '<b>1. Format Tanpa Meteran (Identitas ZQ)</b>: Dilaporkan tanpa meteran 6 digit, kode ZQ diletakkan di kolom identitas.', examples: ['R13-1 BO ZQ2030MM H JEJ', 'R13-2 BO ZQ1940MM L/JB390MM'] },
      { html: '<b>2. Format Dengan Meteran 6-Digit</b>: Menggunakan meteran 6 digit dan kode ZQ diletakkan di kolom rincian detail.', examples: ['R13-1 BO 001234 H/ZQ2200MM JEJ', 'R13-3 BO 001005 M/ZQ1900MM'] }
    ],
    examples: [
      'R13-1 BO ZQ2030MM H JEJ',
      'R13-1 BO 001234 H/ZQ2200MM JEJ',
      'R13-2 BO ZQ1940MM L/JB390MM',
      'R13-3 BO 001005 M/ZQ1900MM'
    ]
  },
  {
    code: 'R18',
    name: 'Rolling objek asing',
    category: 'PERMUKAAN',
    color: 'amber',
    points: [
      { html: 'Kategori Cacat Permukaan, terbagi menjadi sub-kode <b>R18</b> biasa dan <b>R18-1</b>.', examples: ['R18 TO 004004 H/JYQC', 'R18-1 TO 001001 M/2C/JB10MM'] },
      { html: 'Diperbolehkan menuliskan Lebar Cacat / Jarak Samping (<b>K...MM</b> atau <b>JB...MM</b>). <b>DILARANG</b> menuliskan Panjang Cacat (...M) pada jenis cacat ini.', examples: ['R18-1 TO 001001 M/2C/JB10MM', 'R18 TO 001001 M/K20MM'] },
      { html: 'Penulisan detail <b>JYQC</b> hanya berlaku untuk tingkat H ke atas pada pengecekan YWI (tingkat M tidak boleh menggunakan JYQC).', examples: ['R18 TO 004004 H/JYQC', 'R18-1 TO 001001 M/2C/JB10MM'] },
      { html: '<b>Aturan Turun Tingkat YWI (Tingkat H):</b><br/>• Meteran ≤ 5m: wajib menulis <code>H/JYQC</code><br/>• Meteran 6 - 7m: wajib menulis <code>H ZL JEJ</code> atau <code>H CJX JEJ</code> (meteran 7m)<br/>• Meteran > 7 - 25m: wajib menulis <code>H CJX JEJ</code><br/>• Meteran > 25m: wajib menulis <code>H JEJ</code>', examples: [
          'R18-1 TO 004004 H/JYQC',
          'R18-1 TO 006006 H ZL JEJ',
          'R18-1 TO 007007 H CJX JEJ',
          'R18-1 TO 008008 H CJX JEJ',
          'R18-1 TO 026026 H JEJ'
        ] 
      }
    ],
    examples: [
      'R18-1 TO 001001 M/2C/JB10MM',
      'R18 TO 004004 H/JYQC',
      'R18-1 TO 006006 H ZL JEJ',
      'R18-1 TO 007007 H CJX JEJ',
      'R18-1 TO 008008 H CJX JEJ',
      'R18-1 TO 026026 H JEJ'
    ]
  },
  {
    code: 'R19',
    name: 'Rolling kulit besi oksida',
    category: 'PERMUKAAN',
    color: 'indigo',
    points: [
      { html: 'Kategori Cacat Permukaan.' },
      { html: '<b>Status Validasi:</b> Aturan penulisan valid akan menyusul saat aturan baru dikeluarkan. Penginputan kode cacat ini otomatis memicu error validasi.' }
    ],
    examples: [
      'Aturan penulisan valid akan menyusul saat aturan baru dikeluarkan'
    ]
  },
  {
    code: 'R20',
    name: 'Bekas pengelupasan kulit oksida',
    category: 'PERMUKAAN',
    color: 'indigo',
    points: [
      { html: 'Kategori Cacat Permukaan, sub-kode hanya ada <b>R20-2</b>, <b>R20-3</b>, dan <b>R20-4</b>.', examples: ['R20-2 DA 003050 H/JD', 'R20-3 DA 002005 M', 'R20-4 DA 004008 H'] },
      { html: 'Khusus sub-kode <b>R20-2</b> diperbolehkan menggunakan kode detail <b>JD</b> (Cacat berkelanjutan).', examples: ['R20-2 DA 003050 H/JD'] }
    ],
    examples: [
      'R20-2 DA 003050 H/JD',
      'R20-3 DA 002005 M',
      'R20-4 DA 004008 H'
    ]
  },
  {
    code: 'R23',
    name: 'Objek lampiran',
    category: 'PERMUKAAN',
    color: 'indigo',
    points: [
      { html: 'Kategori Cacat Permukaan.' },
      { html: 'Diperbolehkan menggunakan kode detail <b>ZQ</b> (Siklus) atau <b>JD</b> (Cacat berkelanjutan).', examples: ['R23 DA 001005 M/ZQ1900MM', 'R23 DA 001005 M/JD', 'R23 TC 002004 M'] }
    ],
    examples: [
      'R23 DA 001005 M/ZQ1900MM',
      'R23 DA 001005 M/JD',
      'R23 TC 002004 M'
    ]
  },
  {
    code: 'R25',
    name: 'Bagian tepi terlipat, jahitan',
    category: 'PERMUKAAN',
    color: 'indigo',
    points: [
      { html: 'Kategori Cacat Permukaan.' },
      { html: '<b>Status Validasi:</b> Aturan penulisan valid akan menyusul saat aturan baru dikeluarkan. Penginputan kode cacat ini otomatis memicu error validasi.' }
    ],
    examples: [
      'Aturan penulisan valid akan menyusul saat aturan baru dikeluarkan'
    ]
  },
  {
    code: 'R30',
    name: 'Tepi berbulu',
    category: 'TEPI',
    color: 'rose',
    points: [
      { html: 'Wajib menggunakan kode lokasi tepi: <b>DS</b>, <b>OS</b>, atau <b>B</b>.', examples: ['R30 DS T1M H', 'R30 OS W4Q M'] },
      { html: '<b>Dilarang</b> menggunakan format meteran 6-digit angka bulat.' },
      { html: 'Wajib menggunakan format identitas <b>T</b> (kepala) atau <b>W</b> (ekor) diikuti <b>Q</b> (lingkaran) atau <b>M</b> (meter) + Kode Tingkat (H/L/M/S) setelah meteran.', examples: ['R30 DS T1M H', 'R30 OS W4Q M', 'R30 B T/W2Q L'] }
    ],
    examples: [
      'R30 DS T1M H',
      'R30 OS W4Q M',
      'R30 B T/W2Q L'
    ]
  },
  {
    code: 'R33',
    name: 'Lubang hot rolling',
    category: 'PERMUKAAN',
    color: 'indigo',
    points: [
      { html: 'Kategori Cacat Permukaan.' },
      { html: 'Jika terdapat rentang jarak meteran, wajib mencantumkan jumlah kemunculan <b>C</b> (misal: <code>H/2C</code>).', examples: ['R33 DA 002003 H/2C', 'R33 DA 005010 M/3C'] },
      { html: 'Untuk spot tunggal dapat langsung menuliskan tingkat keparahan.', examples: ['R33 DA 002002 H'] }
    ],
    examples: [
      'R33 DA 002003 H/2C',
      'R33 DA 002002 H',
      'R33 DA 005010 M/3C'
    ]
  },
  {
    code: 'R36',
    name: 'Gelombang tepi',
    category: 'PERMUKAAN',
    color: 'indigo',
    points: [
      { html: 'Kategori Cacat Permukaan.' },
      { html: 'Wajib menggunakan kode lokasi/posisi <b>DD</b>, <b>DO</b>, atau <b>DB</b>.', examples: ['R36 DD 010020 M', 'R36 DB 010020 H', 'R36 DO 005010 M'] },
      { html: 'Mengikuti standard pengerolan untuk gelombang di bagian tepi.' }
    ],
    examples: [
      'R36 DD 010020 M',
      'R36 DB 010020 H',
      'R36 DO 005010 M'
    ]
  },
  {
    code: 'R37',
    name: 'Gelombang central',
    category: 'PERMUKAAN',
    color: 'indigo',
    points: [
      { html: 'Kategori Cacat Permukaan.' },
      { html: 'Wajib menggunakan kode lokasi/posisi <b>DA</b> atau <b>DC</b>.', examples: ['R37 DA 010020 M', 'R37 DC 010020 H'] },
      { html: 'Mengikuti standard pengerolan untuk gelombang di bagian tengah.' }
    ],
    examples: [
      'R37 DA 010020 M',
      'R37 DC 010020 H'
    ]
  },
  {
    code: 'R50',
    name: 'Tipe pelat buruk',
    category: 'PERMUKAAN',
    color: 'indigo',
    points: [
      { html: 'Cacat R50 hanya sekedar keterangan, ditulis mandiri seperti tab keterangan (tanpa lokasi/meteran/tingkat).', examples: ['R50-1', 'R50-2(X):-10', 'R50-4'] },
      { html: '<b>1. Format Standar R50-1</b>: Penulisan kode R50-1 secara mandiri.', examples: ['R50-1'] },
      { html: '<b>2. Format R50-1(X) atau R50-2(X)</b>: Diikuti nilai toleransi numerik positif atau negatif (misal: <code>R50-2(X):-10</code> atau <code>R50-2(X):25</code>).', examples: ['R50-2(X):-10', 'R50-2(X):25', 'R50-1(X):15'] },
      { html: '<b>3. Format R50-3(T)</b>: Diikuti nilai toleransi numerik positif atau negatif (misal: <code>R50-3(T):-10</code> atau <code>R50-3(T):25</code>).', examples: ['R50-3(T):-10', 'R50-3(T):25'] },
      { html: '<b>4. Format Standar R50-4</b>: Penulisan kode R50-4 secara mandiri.', examples: ['R50-4'] }
    ],
    examples: [
      'R50-1',
      'R50-2(X):-10',
      'R50-2(X):25',
      'R50-3(T):-10',
      'R50-4'
    ]
  },
  {
    code: 'R51',
    name: 'Bekas lecet',
    category: 'PERMUKAAN',
    color: 'indigo',
    points: [
      { html: 'Kategori Cacat Permukaan.' },
      { html: 'Diperbolehkan menggunakan kode detail <b>JD</b> (Cacat berkelanjutan).', examples: ['R51 DA 004045 M/JD', 'R51 TC 002005 M'] }
    ],
    examples: [
      'R51 DA 004045 M/JD',
      'R51 TC 002005 M'
    ]
  },
  {
    code: 'R52',
    name: 'Bekas LUKA',
    category: 'PERMUKAAN',
    color: 'amber',
    points: [
      { html: 'Kategori Cacat Permukaan.', examples: ['R52 TO 004004 H/K20MM', 'R52 TO 001001 M/2C/JB10MM'] },
      { html: 'Diperbolehkan menuliskan Lebar Cacat / Jarak Samping (<b>K...MM</b> atau <b>JB...MM</b>). <b>DILARANG</b> menuliskan Panjang Cacat (...M) pada jenis cacat ini.', examples: ['R52 TO 004004 H/K20MM', 'R52 TO 001001 M/2C/JB10MM'] },
      { html: 'Diperbolehkan menggunakan detail tambahan <b>JYQC</b> pada pengecekan YWI (wajib disambung dengan garis miring setelah tingkat keparahan, misal: <code>M/JYQC</code> atau <code>M/2C/JB10MM/JYQC</code>).', examples: ['R52 TO 005005 H/JYQC', 'R52 TO 001001 M/2C/JB10MM/JYQC'] },
      { html: '<b>Aturan Turun Tingkat YWI (Tingkat H):</b><br/>• Meteran ≤ 5m: wajib menulis <code>H/JYQC</code><br/>• Meteran 6 - 7m: wajib menulis <code>H ZL JEJ</code> atau <code>H CJX JEJ</code> (meteran 7m)<br/>• Meteran > 7 - 25m: wajib menulis <code>H CJX JEJ</code><br/>• Meteran > 25m: wajib menulis <code>H JEJ</code>', examples: [
          'R52 TO 005005 H/JYQC',
          'R52 TO 006006 H ZL JEJ',
          'R52 TO 007007 H CJX JEJ',
          'R52 TO 008008 H CJX JEJ',
          'R52 TO 026026 H JEJ'
        ] 
      }
    ],
    examples: [
      'R52 TO 005005 H/JYQC',
      'R52 TO 006006 H ZL JEJ',
      'R52 TO 007007 H CJX JEJ',
      'R52 TO 008008 H CJX JEJ',
      'R52 TO 026026 H JEJ'
    ]
  },
  {
    code: 'R57',
    name: 'Bekas jepitan',
    category: 'PERMUKAAN',
    color: 'indigo',
    points: [
      { html: 'Kategori Cacat Permukaan.' },
      { html: '<b>Status Validasi:</b> Aturan penulisan valid akan menyusul saat aturan baru dikeluarkan. Penginputan kode cacat ini otomatis memicu error validasi.' }
    ],
    examples: [
      'Aturan penulisan valid akan menyusul saat aturan baru dikeluarkan'
    ]
  },
  {
    code: 'R61',
    name: 'Bekas Bantalan Penyangga Hot Rolling',
    category: 'PERMUKAAN',
    color: 'indigo',
    points: [
      { html: 'Kategori Cacat Permukaan dengan format penulisan mengikuti <b>S04</b>.' },
      { html: 'Bisa menggunakan kode lokasi khusus: <b>TC, TD, TO, TA, BC, BO, BD, BA</b>, serta <b>DA</b>.' },
      { html: 'Wajib mencantumkan panjang (<b>...M</b>) dan lebar/kelebaran (<b>K...MM</b>) di kolom rincian.' },
      { html: 'Hanya boleh memakai tingkat keparahan <b>M</b>, <b>H</b>, atau <b>S</b>.' },
      { 
        html: '<b>Konsistensi Panjang Tunggal & Rentang Meteran</b>: Jika panjang cacat tunggal ditulis (misal: 1.5M dibulatkan menjadi 2m), maka rentang meteran harus cocok (bernilai sama atau berselisih -1, misal rentang meteran 1 meter atau 2 meter).',
        examples: [
          'R61 TD 123125 H/1.5M/K20MM',
          'R61 DA 001003 M/2M/K20MM'
        ]
      },
      { 
        html: '<b>Aturan Tingkat S R61</b>: Jika tingkat S, panjang >1m dan wajib mencantumkan detail tambahan JEJ.',
        examples: ['R61 TD 123124 S/1.1M/K30MM JEJ']
      },
      { 
        html: '<b>Aturan Tingkat H R61</b>: Jika tingkat H, detail tambahan JEJ bersifat opsional (boleh dicantumkan atau tidak). Penulisan tingkat H tanpa JEJ tetap valid dan bukan kesalahan pengetikan walaupun panjang cacat >1m.',
        examples: [
          'R61 TD 123125 H/1.5M/K20MM',
          'R61 TD 123125 H/1.5M/K20MM JEJ',
          'R61 DA 001004 H/3M/K20MM'
        ]
      },
      { 
        html: '<b>Aturan Tingkat M R61</b>: Jika tingkat M, dilarang mencantumkan detail tambahan JEJ.',
        examples: ['R61 TD 123124 M/0.8M/K20MM']
      }
    ],
    examples: []
  },
  {
    code: 'R62',
    name: 'Bekas tanda hitam gulungan',
    category: 'PERMUKAAN',
    color: 'emerald',
    points: [
      { html: 'Kategori Cacat Permukaan.' },
      { html: 'Diperbolehkan menggunakan kode meteran khusus <b>ZJ</b>.', examples: ['R62 TC ZJ M'] },
      { html: 'Dapat menggunakan format meteran 6 digit numerik standar.', examples: ['R62 TC 010020 M'] }
    ],
    examples: [
      'R62 TC ZJ M',
      'R62 TC 010020 M'
    ]
  },
  {
    code: 'F16',
    name: 'Dimensi slab baja tidak mencukupi',
    category: 'PERMUKAAN',
    color: 'indigo',
    points: [
      { html: 'Wajib menggunakan kode lokasi <b>DA</b>.', examples: ['F16-2 DA 013140 H/PZ0-1MM JEJ 修磨坯，板坯厚度215MM，板坯宽度1548MM'] },
      { html: 'Meteran harus berupa 6 digit angka bulat (contoh: <code>013140</code>).' },
      { html: 'Rincian khusus wajib diawali <b>H/</b>, diikuti <b>PZ</b> atau <b>PK</b>, diakhiri <b>MM</b> (contoh: <code>H/PZ0-1MM</code>).', examples: ['F16-2 DA 013140 H/PZ0-1MM JEJ 修磨坯，板坯厚度215MM，板坯宽度1548MM', 'F16-1 DA 010020 H/PK0-2MM JEJ 修磨坯，板坯厚度220MM，板坯宽度1500MM'] },
      { html: 'Wajib diakhiri token kelima <b>JEJ</b> kapital sebelum keterangan Mandarin.' },
      { html: 'Keterangan Mandarin wajib sesuai format: <code>修磨坯，板坯厚度[3 digit]MM，板坯宽度[4 digit]MM</code>.' }
    ],
    examples: [
      'F16-2 DA 013140 H/PZ0-1MM JEJ 修磨坯，板坯厚度215MM，板坯宽度1548MM',
      'F16-1 DA 010020 H/PK0-2MM JEJ 修磨坯，板坯厚度220MM，板坯宽度1500MM'
    ]
  },
  {
    code: 'F18',
    name: 'Lebar slab baja abnormal',
    category: 'PERMUKAAN',
    color: 'indigo',
    points: [
      { html: 'Kategori Cacat Permukaan.' },
      { html: 'Kode detail diperbolehkan menggunakan <b>PZ</b> / <b>PK</b> (Penyempitan/Pelebaran) dalam satuan MM.', examples: ['F18 DA 012015 M/PZ10MM', 'F18 DA 010025 H/PK15MM'] }
    ],
    examples: [
      'F18 DA 012015 M/PZ10MM',
      'F18 DA 010025 H/PK15MM'
    ]
  },
  {
    code: 'S03',
    name: 'Sabuk hitam',
    category: 'PERMUKAAN',
    color: 'indigo',
    points: [
      { html: 'Kategori Cacat Permukaan dengan validasi ketat.' },
      { html: 'Wajib menggunakan kode lokasi khusus: <b>TC, TD, TO, TA, BC, BO, BD, BA</b>.' },
      { html: 'Wajib mencantumkan panjang (<b>...M</b>) dan lebar/kelebaran (<b>K...MM</b>) di kolom rincian.' },
      { 
        html: '<b>Konsistensi Panjang Tunggal & Rentang Meteran</b>: Jika panjang cacat tunggal ditulis (misal: 1.5M dibulatkan menjadi 2m), maka rentang meteran harus cocok (bernilai sama atau berselisih -1, misal rentang meteran 1 meter atau 2 meter). Jika rentang meteran terlalu jauh, maka wajib ditambahkan detail jumlah cacat C.',
        examples: ['S03-1 TC 001003 H/2M/K20MM', 'S03-1 TD 001002 M/1.5M/K20MM']
      },
      { 
        html: '<b>Aturan Turun Tingkat & JEJ S03-2 (Panjang >3m tingkat S)</b>: Jika panjang >3m dan tingkat S, wajib mencantumkan detail tambahan JEJ. (Jika panjang ≤3m, tidak boleh tingkat S).',
        examples: ['S03-2 TC 123126 S/3.1M/K20MM JEJ']
      },
      { 
        html: '<b>Aturan Turun Tingkat & JEJ S03-2 (Jumlah ≥3C panjang masing-masing ≥1m)</b>: Wajib tingkat H dan tingkat 2 JEJ (wajib mencantumkan detail tambahan JEJ). Jika jumlah kemunculan >1 (misal 3C), detail panjang dan kelebaran wajib menggunakan format rentang.',
        examples: [
          'S03-2 TC 123127 H/3C/1-1.5M/K10-20MM JEJ',
          'S03-2 TC 123129 H/3C/1-2.5M/K10-20MM JEJ'
        ]
      },
      { 
        html: '<b>Aturan S03-2 (Jumlah ≥4C panjang ≥0.5m)</b>: Detail tambahan JEJ bersifat opsional (boleh dicantumkan atau tidak). Format panjang dan lebar wajib rentang nilai.',
        examples: [
          'S03-2 TC 123127 H/4C/0.5-1.5M/K10-20MM JEJ',
          'S03-2 TC 123127 H/4C/0.5-1.5M/K10-20MM'
        ]
      },
      { 
        html: '<b>Aturan Turun Tingkat S03-1</b>: Jumlah ≥20C dengan panjang ≥0.3m wajib tingkat L dan wajib mencantumkan detail tambahan JEJ.',
        examples: ['S03-1 TC 123143 L/20C/0.3-2.5M/K8-20MM JEJ']
      },
      { 
        html: '<b>Gabungan Cacat S03-2 (Masuk Kriteria Turun Tingkat)</b>: Pada gabungan cacat S03-2 yang masuk kriteria turun tingkat, prioritas tingkat S ditulis di depan tingkat H. <u>Jika terdapat tingkat S</u>, maka tulisan "JEJ" <b>wajib berada pada cacat S03-2 yang bertingkat S tersebut</b> (bukan lagi di akhir kalimat). <u>Jika tidak terdapat tingkat S (misal sesama tingkat H yang turun tingkat)</u>, maka "JEJ" wajib berada di ujung rangkaian kalimat (cacat kedua). Masuk Kolom TINGKAT 2.',
        examples: [
          'S03-2 TO 428431 S/3.2M/K50MM JEJ , S03-2 BO 406408 H/2M/K20MM',
          'S03-2 BC 456789 S/3C/1.2-3.5M/K10-20MM JEJ , S03-2 TC 123129 H/3C/1-2.5M/K20-30MM',
          'S03-2 BA 093349 H/3C/1.8-2.3M/K10-30MM , S03-2 TA 059236 H/4C/0.8-2M/K10-20MM JEJ',
          'S03-2 BC 456789 H/3C/1.2-2.8M/K10-20MM , S03-2 TC 123129 H/3C/1-2.9M/K20-30MM JEJ',
          'S03-2 BC 456789 H/2C/1.2-1.8M/K10-20MM , S03-2 TC 123125 H/1.5M/K20MM JEJ'
        ]
      },
      { 
        html: '<b>Multi-Cacat (2 Cacat S03-2 tidak masuk kriteria turun tingkat)</b>: Jika kedua rangkaian cacat tidak masuk kriteria turun tingkat (baik individu maupun setelah digabungkan), maka tidak perlu/dilarang menulis JEJ di ujung kalimat dan tetap masuk Kolom TINGKAT 1.',
        examples: ['S03-2 BC 456789 H/2C/0.8-1.8M/K10-20MM , S03-2 TC 123124 H/1M/K20MM']
      },
      { 
        html: '<b>Multi-Cacat (Kombinasi S03-2 + S03-1 total ≥20C)</b>: JEJ ditulis di ujung rangkaian kalimat (pada S03-1) dan prioritas S03-2 di depan.',
        examples: ['S03-2 BC 456789 H/3C/0.5-1M/K10-20MM , S03-1 TC 123456 L/18C/0.5-1.5M/K10-20MM JEJ']
      },
      { html: '<b>Jenis cacat berbeda sama-sama JEJ</b>: Misal S04 JEJ dan S03 JEJ, maka wajib tulis JEJ 2x pada masing-masing cacat dan masuk Kolom TINGKAT 3.' }
    ],
    examples: []
  },
  {
    code: 'S04',
    name: 'Baja pengelupasan besar',
    category: 'PERMUKAAN',
    color: 'indigo',
    points: [
      { html: 'Kategori Cacat Permukaan dengan validasi ketat.' },
      { html: 'Bisa menggunakan kode lokasi khusus: <b>TC, TD, TO, TA, BC, BO, BD, BA</b>, serta <b>DA</b>.' },
      { html: 'Wajib mencantumkan panjang (<b>...M</b>) dan lebar/kelebaran (<b>K...MM</b>) di kolom rincian.' },
      { html: 'Hanya boleh memakai tingkat keparahan <b>M</b>, <b>H</b>, atau <b>S</b>.' },
      { 
        html: '<b>Konsistensi Panjang Tunggal & Rentang Meteran</b>: Jika panjang cacat tunggal ditulis (misal: 1.5M dibulatkan menjadi 2m), maka rentang meteran harus cocok (bernilai sama atau berselisih -1, misal rentang meteran 1 meter atau 2 meter).',
        examples: [
          'S04 TD 123125 H/1.5M/K20MM',
          'S04 DA 001003 M/2M/K20MM'
        ]
      },
      { 
        html: '<b>Aturan Tingkat S S04</b>: Jika tingkat S, panjang >1m dan wajib mencantumkan detail tambahan JEJ.',
        examples: ['S04 TD 123124 S/1.1M/K30MM JEJ']
      },
      { 
        html: '<b>Aturan Tingkat H S04</b>: Jika tingkat H, detail tambahan JEJ bersifat opsional (boleh dicantumkan atau tidak). Penulisan tingkat H tanpa JEJ tetap valid dan bukan kesalahan pengetikan walaupun panjang cacat >1m.',
        examples: [
          'S04 TD 123125 H/1.5M/K20MM',
          'S04 TD 123125 H/1.5M/K20MM JEJ',
          'S04 DA 001004 H/3M/K20MM'
        ]
      },
      { 
        html: '<b>Aturan Tingkat M S04</b>: Jika tingkat M, dilarang mencantumkan detail tambahan JEJ.',
        examples: ['S04 TD 123124 M/0.8M/K20MM']
      }
    ],
    examples: []
  },
  {
    code: 'S06',
    name: 'Permukaan Bekas Gerinding',
    category: 'PERMUKAAN',
    color: 'indigo',
    points: [
      { html: 'Kategori Cacat Permukaan.' },
      { html: 'Mengikuti standard umum penulisan laporan pengerolan baja.', examples: ['S06 TC 001002 M', 'S06 TC 001002 H'] }
    ],
    examples: [
      'S06 TC 001002 M',
      'S06 TC 001002 H'
    ]
  },
  {
    code: 'D03',
    name: 'Pemotongan Sisi Tidak Rata',
    category: 'PERMUKAAN',
    color: 'indigo',
    points: [
      { html: 'Kategori Cacat Permukaan.' },
      { html: 'Diperbolehkan menggunakan kode detail <b>JD</b> (Cacat berkelanjutan).', examples: ['D03 DA 001002 M/JD', 'D03 DA 001002 M'] }
    ],
    examples: [
      'D03 DA 001002 M/JD',
      'D03 DA 001002 M'
    ]
  },
  {
    code: 'D21',
    name: 'Cacat baja',
    category: 'PERMUKAAN',
    color: 'indigo',
    points: [
      { html: 'Kategori Cacat Permukaan.' },
      { html: 'Diperbolehkan menggunakan kode detail <b>JD</b> (Cacat berkelanjutan).', examples: ['D21 DA 005055 M/JD', 'D21 DA 005055 M'] }
    ],
    examples: [
      'D21 DA 005055 M/JD',
      'D21 DA 005055 M'
    ]
  },
  {
    code: 'D38',
    name: 'Cacat tepi baja',
    category: 'PERMUKAAN',
    color: 'indigo',
    points: [
      { html: 'Kategori Cacat Permukaan.' },
      { html: 'Diperbolehkan menggunakan kode detail <b>JD</b> (Cacat berkelanjutan).', examples: ['D38 DA 005055 M/JD', 'D38 DA 005055 M'] }
    ],
    examples: [
      'D38 DA 005055 M/JD',
      'D38 DA 005055 M'
    ]
  }
];

interface DictionaryPanelProps {
  onSelectExample?: (text: string) => void;
}

export default function DictionaryPanel({ onSelectExample }: DictionaryPanelProps = {}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'stands' | 'defects' | 'levels' | 'details' | 'remarks' | 'rules'>('stands');

  const handleCopyText = async (text: string) => {
    await copyTextToClipboard(text);
    if (onSelectExample) {
      onSelectExample(text);
    }
  };

  const filteredStands = Object.entries(STANDS_DICT).filter(([code, info]) => {
    const matchesSearch = code.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          info.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          info.desc.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch && (activeTab === 'stands');
  });

  const getStandRank = (code: string): number => {
    const base = (code || '').toUpperCase();
    if (['R02', 'R04', 'R05', 'R06', 'R31', 'R32', 'R58', 'R59', 'R60', 'S11'].includes(base)) return 0;
    return 1;
  };

  const sortedStands = [...filteredStands].sort((a, b) => {
    const rankA = getStandRank(a[0]);
    const rankB = getStandRank(b[0]);
    if (rankA !== rankB) return rankA - rankB;
    return a[0].localeCompare(b[0]);
  });

  const filteredDefects = Object.entries(DEFECTS_DICT).filter(([code, info]) => {
    const matchesSearch = code.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          info.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          info.desc.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch && (activeTab === 'defects');
  });

  const filteredLevels = Object.entries(LEVELS_DICT).filter(([code, desc]) => {
    const matchesSearch = code.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          desc.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch && (activeTab === 'levels');
  });

  const filteredDetails = Object.entries(DETAILS_DICT).filter(([code, desc]) => {
    const matchesSearch = code.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          desc.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch && (activeTab === 'details');
  });

  const filteredRemarks = Object.entries(REMARKS_DICT)
    .filter(([code]) => code !== 'LDW:NMM')
    .filter(([code, desc]) => {
      const matchesSearch = code.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            desc.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesSearch && (activeTab === 'remarks');
    });

  const matchesSearch = (textList: string[]) => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return textList.some(text => text && text.toLowerCase().includes(term));
  };

  const showAnatomy = matchesSearch([
    '1. Struktur Anatomi Kode Laporan',
    'Setiap baris kode dalam laporan QM pengerolan baja wajib mengikuti format berurutan berikut ini',
    'KODE CACAT', 'KODE LOKASI', 'METERAN', 'RINCIAN', 'DETAIL', 'Token 1', 'Token 2', 'Token 3', 'Token 4'
  ]);

  const showBD = matchesSearch([
    'Detail Khusus "BD" (Gelombang)',
    'Kode detail BD (Gelombang) Hanya Diperbolehkan khusus untuk cacat R01 dan R03',
    'Contoh valid: R03-1 TC 001550 M/BD'
  ]);

  const showDimensi = matchesSearch([
    'Dimensi Khusus (PZ, PK, PB, PH)',
    'PZ / PK (Penyempitan/Pelebaran) Hanya Berlaku untuk cacat R03',
    'PB / PH (Penipisan/Penebalan) Hanya Berlaku untuk cacat R01, F16, dan F18',
    'Contoh valid: R03-1 TC 001550 M/PZ10MM'
  ]);

  const showRentang = matchesSearch([
    'Rentang Nilai Valid',
    'Setiap penulisan rentang (panjang M, lebar retakan K...MM, atau samping JB...MM) wajib diawali angka terkecil di depan',
    '0.8-1.5M atau K10-20MM'
  ]);

  const showBerulang = matchesSearch([
    'Aturan Kejadian Berulang & Selisih Meteran',
    'Jika sebuah cacat yang sama dilaporkan berulang di meteran yang berbeda dengan selisih yang jauh, sistem mewajibkan penulisan jumlah cacat (misal: 2C atau 3C) di dalam parameter detail',
    'Untuk panjang cacat tunggal (misal 1.5M), selisih meteran tidak harus tepat sama persis. Sistem memberikan toleransi'
  ]);

  const showZJ = matchesSearch([
    'KODE METERAN KHUSUS ZJ (KESELURUHAN METERAN)',
    'Kode meteran ZJ menandakan perakitan bantalan roll baru atau penggantian roll operator',
    'Hanya Berlaku untuk cacat R62 dan R02-1',
    'Contoh valid: R02-1 B ZJ M atau R62 TC ZJ M'
  ]);

  const showYwi = matchesSearch([
    'PENGECEKAN KHUSUS YWI',
    'R18', 'R52', 'S04',
    'JYQC', 'ZL JEJ', 'CJX JEJ', 'JEJ',
    'Meteran ≤ 5m', 'Meteran 6 - 7m', 'Meteran > 7 - 25m', 'Meteran > 25m'
  ]);

  const showHp = matchesSearch([
    'PENGECEKAN KHUSUS HITAM/PUTIH',
    'R18', 'R52',
    'ZL', 'CJX JEJ', 'JEJ',
    'Meteran < 15m', 'Meteran 15 - 17m', 'Meteran > 17 - 25m', 'Meteran > 25m'
  ]);

  const showLdwRule = matchesSearch([
    'LDW:NMM', 'LDW', 'LDW:2MM', 'LDW:1MM', 'Laser Doppler Widthmeter', 'Deviasi Lebar', 'Keterangan Tambahan', 'Remarks'
  ]);

  const showMultiRemarks = matchesSearch([
    'ATURAN FORMAT MULTI-KETERANGAN', 'PEMISAH SPASI KOMA SPASI', 'MULTI-KETERANGAN', 'BANYAK KETERANGAN',
    'R20-4 DA 001234 M , LDW:2MM , KAMERA ERROR , PENGECEKAN KUALITAS , INSPEKSI TIDAK DIANGKAT',
    'KAMERA ERROR', 'PENGECEKAN KUALITAS', 'INSPEKSI TIDAK DIANGKAT', 'Keterangan Tambahan', 'Remarks'
  ]);

  const showRumus = matchesSearch([
    'panduan pengecekan salinan tabel qm',
    'standard kelebaran', 'standard ketebalan',
    'toleransi & batas lebar default', 'toleransi tebal default',
    'lebar standar', 'tebal standar', 'rumus', 'referensi', 'spesifikasi', 'dimensi', 'baja'
  ]);

  const filteredRules = DEFECT_RULES.filter((rule) => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    const pointsText = rule.points.map(p => {
      if (typeof p === 'string') return p;
      return `${p.html} ${p.examples ? p.examples.join(' ') : ''}`;
    }).join(' ').toLowerCase();
    const examplesText = (rule.examples || []).join(' ').toLowerCase();
    return (
      rule.code.toLowerCase().includes(term) ||
      rule.name.toLowerCase().includes(term) ||
      pointsText.includes(term) ||
      examplesText.includes(term)
    );
  });

  const filteredEdgeRules = filteredRules.filter(r => r.category === 'TEPI');
  const filteredSurfaceRules = filteredRules.filter(r => r.category === 'PERMUKAAN');

  const hasCacatGroup = filteredRules.length > 0;
  const hasDetailGroup = showBD || showDimensi || showRentang || showBerulang || showZJ || showYwi || showHp || showLdwRule || showMultiRemarks;

  return (
    <div className="bg-white border border-slate-200/85 rounded-2xl shadow-xs overflow-hidden" id="dictionary-panel">
      {/* Header */}
      <div className="bg-slate-55 border-b border-slate-100 p-5 md:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-display font-extrabold text-slate-900 flex items-center gap-2 tracking-tight uppercase">
            <BookOpen className="h-4.5 w-4.5 text-indigo-500" />
            KAMUS REFERENSI QM HOT ROLLING
          </h2>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed font-medium">
            Daftar Standar Penulisan Kode Cacat, Kode Lokasi Cacat, Tingkat dan Detail Produksi Hot Rolling RSS
          </p>
        </div>
 
        {/* Search */}
        <form 
          onSubmit={(e) => {
            e.preventDefault();
          }}
          className="relative w-full md:w-72"
        >
          <button
            type="submit"
            className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 hover:text-indigo-600 transition-colors cursor-pointer focus:outline-none"
            title="Cari"
          >
            <Search className="h-4 w-4" />
          </button>
          <input
            type="text"
            className="w-full pl-9.5 pr-4 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/15 focus:border-indigo-500 placeholder-slate-400 text-slate-800 font-semibold transition-all"
            placeholder="Cari kode atau aturan..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </form>
      </div>
 
      {/* Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 bg-slate-50/50 border-b border-slate-100 p-3.5 gap-2">
        {(['stands', 'defects', 'levels', 'details', 'remarks', 'rules'] as const).map((tab) => {
          const config = {
            stands: { label: 'KODE CACAT', icon: <ShieldAlert className="h-3.5 w-3.5" /> },
            defects: { label: 'KODE LOKASI', icon: <MapPin className="h-3.5 w-3.5" /> },
            levels: { label: 'TINGKAT', icon: <Flame className="h-3.5 w-3.5" /> },
            details: { label: 'DETAIL', icon: <Sliders className="h-3.5 w-3.5" /> },
            remarks: { label: 'KETERANGAN', icon: <MessageSquare className="h-3.5 w-3.5" /> },
            rules: { label: 'ATURAN', icon: <BookOpen className="h-3.5 w-3.5" /> },
          }[tab];
          const isActive = activeTab === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`px-3 py-2.5 text-[10px] sm:text-xs font-bold tracking-wider rounded-xl border transition-all cursor-pointer flex items-center justify-center gap-1.5 w-full shadow-2xs hover:scale-[1.01] active:scale-[0.99] ${
                isActive
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-55 hover:border-slate-300'
              }`}
            >
              {config.icon}
              <span className="truncate">{config.label}</span>
            </button>
          );
        })}
      </div>
 
      {/* Grid Content */}
      <div className="p-5 md:p-6 space-y-6">
        {/* Aturan Penulisan (Rules) Tab */}
        {activeTab === 'rules' && (
          <div className="space-y-6 text-slate-800">
            {/* 1. Anatomy Section */}
            {showAnatomy && (
              <div className="border border-slate-200/60 rounded-2xl p-5 bg-slate-50/40">
                <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-widest mb-3.5 flex items-center gap-2">
                  <BookOpen className="h-4.5 w-4.5 text-indigo-500" />
                  1. Struktur Anatomi Kode Laporan
                </h3>
                <p className="text-xs text-slate-500 mb-4 leading-relaxed font-semibold">
                  Setiap baris kode dalam laporan QM pengerolan baja wajib mengikuti format berurutan berikut ini (dipisahkan oleh spasi):
                </p>
                
                <div className="flex flex-col md:flex-row gap-3 md:gap-2 items-center justify-between bg-white border border-slate-100 p-4 rounded-2xl shadow-2xs">
                  <div className="flex flex-col items-center p-3 bg-slate-50 border border-slate-200/50 rounded-xl w-full md:w-[18%]">
                    <span className="text-[9px] text-slate-400 font-bold uppercase mb-1 tracking-wider">Token 1</span>
                    <span className="font-mono font-extrabold text-[11px] text-slate-900 bg-white px-2 py-0.5 border border-slate-100 rounded-lg text-center truncate w-full">KODE CACAT</span>
                    <span className="text-[9px] text-indigo-600 mt-1.5 font-bold text-center">S03-2, R18-1</span>
                  </div>
                  <div className="text-slate-300 font-sans font-bold text-lg hidden md:block">➔</div>
                  <div className="flex flex-col items-center p-3 bg-slate-50 border border-slate-200/50 rounded-xl w-full md:w-[18%]">
                    <span className="text-[9px] text-slate-400 font-bold uppercase mb-1 tracking-wider">Token 2</span>
                    <span className="font-mono font-extrabold text-[11px] text-slate-900 bg-white px-2 py-0.5 border border-slate-100 rounded-lg text-center truncate w-full">KODE LOKASI</span>
                    <span className="text-[9px] text-amber-600 mt-1.5 font-bold text-center">TC, TO, BC</span>
                  </div>
                  <div className="text-slate-300 font-sans font-bold text-lg hidden md:block">➔</div>
                  <div className="flex flex-col items-center p-3 bg-slate-50 border border-slate-200/50 rounded-xl w-full md:w-[18%]">
                    <span className="text-[9px] text-slate-400 font-bold uppercase mb-1 tracking-wider">Token 3</span>
                    <span className="font-mono font-extrabold text-[11px] text-slate-900 bg-white px-2 py-0.5 border border-slate-100 rounded-lg text-center truncate w-full">METERAN</span>
                    <span className="text-[9px] text-purple-600 mt-1.5 font-bold text-center">092093, ZJ, T, W</span>
                  </div>
                  <div className="text-slate-300 font-sans font-bold text-lg hidden md:block">➔</div>
                  <div className="flex flex-col items-center p-3 bg-slate-50 border border-slate-200/50 rounded-xl w-full md:w-[18%]">
                    <span className="text-[9px] text-slate-400 font-bold uppercase mb-1 tracking-wider">Token 4</span>
                    <span className="font-mono font-extrabold text-[11px] text-slate-900 bg-white px-2 py-0.5 border border-slate-100 rounded-lg text-center truncate w-full">TINGKAT</span>
                    <span className="text-[9px] text-rose-600 mt-1.5 font-bold text-center">L, M, H, S</span>
                  </div>
                  <div className="text-slate-300 font-sans font-bold text-lg hidden md:block">➔</div>
                  <div className="flex flex-col items-center p-3 bg-slate-50 border border-slate-200/50 rounded-xl w-full md:w-[18%] flex-1">
                    <span className="text-[9px] text-slate-400 font-bold uppercase mb-1 tracking-wider">Token 5</span>
                    <span className="font-mono font-extrabold text-[11px] text-slate-900 bg-white px-2 py-0.5 border border-slate-100 rounded-lg text-center truncate w-full">RINCIAN</span>
                    <span className="text-[9px] text-emerald-600 mt-1.5 font-bold text-center">/1M/K20MM, /JD</span>
                  </div>
                </div>
              </div>
            )}
 
            {/* 2. Kelompok Aturan Penulisan Cacat */}
            {hasCacatGroup && (
              <div className="space-y-6">
                <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-widest flex items-center gap-1.5 border-b border-slate-150 pb-2">
                  <ShieldAlert className="h-4.5 w-4.5 text-indigo-500" />
                  2. Aturan Penulisan Kategori Cacat
                </h3>

                {filteredEdgeRules.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="text-[11px] font-extrabold text-rose-600 uppercase tracking-wider bg-rose-50 px-3 py-1.5 rounded-lg border border-rose-100/75 inline-block">
                      Kategori Cacat Tepi ({filteredEdgeRules.length} Cacat)
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {filteredEdgeRules.map((rule) => {
                        const hasInlineEx = rule.points.some(p => typeof p === 'object' && p !== null && p.examples && p.examples.length > 0);

                        return (
                          <div key={rule.code} className={`border border-slate-100 rounded-2xl p-4 bg-white shadow-2xs hover:border-slate-300 hover:shadow-xs transition-all border-l-4 ${rule.color}`}>
                            <div className="flex items-start gap-2.5">
                              <CheckCircle2 className="h-4.5 w-4.5 text-slate-400 mt-0.5 flex-none" />
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className="font-mono text-[10px] font-extrabold bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded-md">{rule.code}</span>
                                  <h4 className="text-xs font-bold text-slate-900 uppercase truncate">{rule.name}</h4>
                                </div>
                                <ul className="text-xs text-slate-500 mt-2 space-y-2.5 list-disc pl-4 leading-relaxed font-semibold">
                                  {rule.points.map((pt, idx) => {
                                    const isObj = typeof pt === 'object' && pt !== null;
                                    const htmlContent = isObj ? pt.html : pt;
                                    const ptExamples = isObj ? pt.examples : undefined;

                                    return (
                                      <li key={idx} className="space-y-1.5">
                                        <div dangerouslySetInnerHTML={{ __html: htmlContent }} />
                                        {ptExamples && ptExamples.length > 0 && (
                                          <div className="mt-2 space-y-1 not-italic">
                                            <div className="text-[11px] font-bold text-slate-500">Contoh Valid:</div>
                                            <div className="flex flex-col gap-1 items-start">
                                              {ptExamples.map((ex, exIdx) => (
                                                <code 
                                                  key={exIdx}
                                                  onClick={() => handleCopyText(ex)}
                                                  className="font-mono bg-indigo-50 hover:bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-lg border border-indigo-200/70 hover:border-indigo-300 break-all cursor-pointer transition-all duration-200 inline-flex items-center gap-1 select-none shadow-2xs active:scale-95 font-bold text-[10px]"
                                                  title="Klik untuk menyalin & menempel otomatis ke input draft"
                                                >
                                                  {ex}
                                                </code>
                                              ))}
                                            </div>
                                          </div>
                                        )}
                                      </li>
                                    );
                                  })}
                                </ul>
                                {!hasInlineEx && rule.examples && rule.examples.length > 0 && (
                                  <div className="mt-3.5 pt-2.5 border-t border-slate-100 flex flex-col gap-1 text-[10px]">
                                    <div className="text-[11px] font-bold text-slate-500">Contoh Valid:</div>
                                    <div className="flex flex-col gap-1 items-start">
                                      {rule.examples.map((ex, exIdx) => {
                                        const isNotice = ex.toLowerCase().includes('akan menyusul');
                                        if (isNotice) {
                                          return (
                                            <span key={exIdx} className="text-amber-700 italic font-medium bg-amber-50 border border-amber-200/70 px-2.5 py-1 rounded-lg">
                                              {ex}
                                            </span>
                                          );
                                        }
                                        return (
                                          <code 
                                            key={exIdx}
                                            onClick={() => handleCopyText(ex)}
                                            className="font-mono bg-indigo-50 hover:bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-lg border border-indigo-200/70 hover:border-indigo-300 break-all cursor-pointer transition-all duration-200 inline-flex items-center gap-1 select-none shadow-2xs active:scale-95 font-bold text-[10px]"
                                            title="Klik untuk menyalin & menempel otomatis ke input draft"
                                          >
                                            {ex}
                                          </code>
                                        );
                                      })}
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {filteredSurfaceRules.length > 0 && (
                  <div className="space-y-3 pt-2">
                    <h4 className="text-[11px] font-extrabold text-indigo-600 uppercase tracking-wider bg-indigo-50 px-3 py-1.5 rounded-lg border border-indigo-100/75 inline-block">
                      Kategori Cacat Permukaan ({filteredSurfaceRules.length} Cacat)
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {filteredSurfaceRules.map((rule) => {
                        const hasInlineEx = rule.points.some(p => typeof p === 'object' && p !== null && p.examples && p.examples.length > 0);

                        return (
                          <div key={rule.code} className={`border border-slate-100 rounded-2xl p-4 bg-white shadow-2xs hover:border-slate-300 hover:shadow-xs transition-all border-l-4 ${rule.color}`}>
                            <div className="flex items-start gap-2.5">
                              <CheckCircle2 className="h-4.5 w-4.5 text-slate-400 mt-0.5 flex-none" />
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className="font-mono text-[10px] font-extrabold bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded-md">{rule.code}</span>
                                  <h4 className="text-xs font-bold text-slate-900 uppercase truncate">{rule.name}</h4>
                                </div>
                                <ul className="text-xs text-slate-500 mt-2 space-y-2.5 list-disc pl-4 leading-relaxed font-semibold">
                                  {rule.points.map((pt, idx) => {
                                    const isObj = typeof pt === 'object' && pt !== null;
                                    const htmlContent = isObj ? pt.html : pt;
                                    const ptExamples = isObj ? pt.examples : undefined;

                                    return (
                                      <li key={idx} className="space-y-1.5">
                                        <div dangerouslySetInnerHTML={{ __html: htmlContent }} />
                                        {ptExamples && ptExamples.length > 0 && (
                                          <div className="mt-2 space-y-1 not-italic">
                                            <div className="text-[11px] font-bold text-slate-500">Contoh Valid:</div>
                                            <div className="flex flex-col gap-1 items-start">
                                              {ptExamples.map((ex, exIdx) => (
                                                <code 
                                                  key={exIdx}
                                                  onClick={() => handleCopyText(ex)}
                                                  className="font-mono bg-indigo-50 hover:bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-lg border border-indigo-200/70 hover:border-indigo-300 break-all cursor-pointer transition-all duration-200 inline-flex items-center gap-1 select-none shadow-2xs active:scale-95 font-bold text-[10px]"
                                                  title="Klik untuk menyalin & menempel otomatis ke input draft"
                                                >
                                                  {ex}
                                                </code>
                                              ))}
                                            </div>
                                          </div>
                                        )}
                                      </li>
                                    );
                                  })}
                                </ul>
                                {!hasInlineEx && rule.examples && rule.examples.length > 0 && (
                                  <div className="mt-3.5 pt-2.5 border-t border-slate-100 flex flex-col gap-1 text-[10px]">
                                    <div className="text-[11px] font-bold text-slate-500">Contoh Valid:</div>
                                    <div className="flex flex-col gap-1 items-start">
                                      {rule.examples.map((ex, exIdx) => {
                                        const isNotice = ex.toLowerCase().includes('akan menyusul');
                                        if (isNotice) {
                                          return (
                                            <span key={exIdx} className="text-amber-700 italic font-medium bg-amber-50 border border-amber-200/70 px-2.5 py-1 rounded-lg">
                                              {ex}
                                            </span>
                                          );
                                        }
                                        return (
                                          <code 
                                            key={exIdx}
                                            onClick={() => handleCopyText(ex)}
                                            className="font-mono bg-indigo-50 hover:bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-lg border border-indigo-200/70 hover:border-indigo-300 break-all cursor-pointer transition-all duration-200 inline-flex items-center gap-1 select-none shadow-2xs active:scale-95 font-bold text-[10px]"
                                            title="Klik untuk menyalin & menempel otomatis ke input draft"
                                          >
                                            {ex}
                                          </code>
                                        );
                                      })}
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
 
            {/* 3. Kelompok Aturan Kode Detail Tambahan */}
            {hasDetailGroup && (
              <div className="space-y-4">
                <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-widest flex items-center gap-1.5 border-b border-slate-150 pb-2">
                  <Sliders className="h-4.5 w-4.5 text-slate-800" />
                  3. Aturan Kode Detail & Dimensi Tambahan
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* BD detail */}
                  {showBD && (
                    <div className="border border-slate-100 rounded-2xl p-4 bg-white shadow-2xs hover:border-slate-300 hover:shadow-xs transition-all">
                      <div className="flex items-start gap-2.5">
                        <CheckCircle2 className="h-4.5 w-4.5 text-emerald-600 mt-0.5 flex-none" />
                        <div>
                          <h4 className="text-xs font-bold text-slate-900 uppercase">Detail Khusus "BD" (Gelombang)</h4>
                          <ul className="text-xs text-slate-500 mt-2 space-y-1.5 list-disc pl-4 leading-relaxed font-semibold">
                            <li>Kode detail <code className="bg-slate-100 px-1 py-0.5 rounded font-mono text-[10px]">BD</code> (Gelombang) <span className="text-amber-700 font-bold">Hanya Diperbolehkan</span> khusus untuk cacat <span className="font-extrabold text-slate-850">R01</span> dan <span className="font-extrabold text-slate-850">R03</span> dengan posisi <span className="font-extrabold text-slate-850">DA</span>.</li>
                            <li>Kategori cacat lain dilarang menggunakan detail <code className="bg-slate-100 px-1 py-0.5 rounded font-mono text-[10px]">BD</code>. Ditulis langsung kode <code className="bg-slate-100 px-1 py-0.5 rounded font-mono text-[10px]">BD</code> tanpa tambahan tingkat <code className="bg-slate-100 px-1 py-0.5 rounded font-mono text-[10px]">M/BD</code>.</li>
                            <li className="list-none -ml-4 pt-1 space-y-1 not-italic">
                              <div className="text-[11px] font-bold text-slate-500">Contoh Valid:</div>
                              <div className="flex flex-col gap-1 items-start">
                                <code onClick={() => handleCopyText('R03-3 DA 001080 BD')} className="font-mono bg-indigo-50 hover:bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-lg border border-indigo-200/70 hover:border-indigo-300 break-all cursor-pointer transition-all duration-200 inline-flex items-center gap-1 select-none shadow-2xs active:scale-95 font-bold text-[10px]" title="Klik untuk menyalin & menempel">R03-3 DA 001080 BD</code>
                              </div>
                            </li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Dimensi PZ, PK, PB, PH */}
                  {showDimensi && (
                    <div className="border border-slate-100 rounded-2xl p-4 bg-white shadow-2xs hover:border-slate-300 hover:shadow-xs transition-all">
                      <div className="flex items-start gap-2.5">
                        <CheckCircle2 className="h-4.5 w-4.5 text-emerald-600 mt-0.5 flex-none" />
                        <div>
                          <h4 className="text-xs font-bold text-slate-900 uppercase">Dimensi Khusus (PZ, PK, PB, PH)</h4>
                          <ul className="text-xs text-slate-500 mt-2 space-y-1.5 list-disc pl-4 leading-relaxed font-semibold">
                            <li><code className="bg-slate-100 px-1 py-0.5 rounded font-mono text-[10px]">PZ / PK</code> (Penyempitan/Pelebaran) <span className="text-amber-700 font-bold">Hanya Berlaku</span> untuk cacat <span className="font-extrabold text-slate-850">R01, F16, dan F18</span>.</li>
                            <li><code className="bg-slate-100 px-1 py-0.5 rounded font-mono text-[10px]">PB / PH</code> (Penipisan/Penebalan) <span className="text-amber-700 font-bold">Hanya Berlaku</span> untuk cacat <span className="font-extrabold text-slate-850">R03</span>.</li>
                            <li className="list-none -ml-4 pt-1 space-y-1 not-italic">
                              <div className="text-[11px] font-bold text-slate-500">Contoh Valid:</div>
                              <div className="flex flex-col gap-1 items-start">
                                <code onClick={() => handleCopyText('R01-1 DA 001050 M/PZ10MM')} className="font-mono bg-indigo-50 hover:bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-lg border border-indigo-200/70 hover:border-indigo-300 break-all cursor-pointer transition-all duration-200 inline-flex items-center gap-1 select-none shadow-2xs active:scale-95 font-bold text-[10px]" title="Klik untuk menyalin & menempel">R01-1 DA 001050 M/PZ10MM</code>
                                <code onClick={() => handleCopyText('R03-2 DA 001050 M/PB0.10MM')} className="font-mono bg-indigo-50 hover:bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-lg border border-indigo-200/70 hover:border-indigo-300 break-all cursor-pointer transition-all duration-200 inline-flex items-center gap-1 select-none shadow-2xs active:scale-95 font-bold text-[10px]" title="Klik untuk menyalin & menempel">R03-2 DA 001050 M/PB0.10MM</code>
                              </div>
                            </li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  )}
 
                  {/* Rentang Nilai Valid */}
                  {showRentang && (
                    <div className="border border-slate-100 rounded-2xl p-4 bg-white shadow-2xs hover:border-slate-300 hover:shadow-xs transition-all">
                      <div className="flex items-start gap-2.5">
                        <CheckCircle2 className="h-4.5 w-4.5 text-emerald-600 mt-0.5 flex-none" />
                        <div>
                          <h4 className="text-xs font-bold text-slate-900 uppercase">Rentang Nilai Valid</h4>
                          <p className="text-xs text-slate-500 mt-2 leading-relaxed font-semibold">
                            Setiap penulisan rentang (panjang <code className="bg-slate-100 px-0.5 rounded text-[10px]">M</code>, lebar retakan <code className="bg-slate-100 px-0.5 rounded text-[10px]">K...MM</code>, atau samping <code className="bg-slate-100 px-0.5 rounded text-[10px]">JB...MM</code>) wajib diawali angka terkecil di depan.
                          </p>
                          <div className="mt-3 space-y-2.5 text-xs">
                            <div className="space-y-1">
                              <div className="text-emerald-600 font-extrabold text-sm flex items-center gap-1">
                                <span>✔</span>
                              </div>
                              <div className="flex flex-col gap-1 items-start">
                                <code 
                                  onClick={() => handleCopyText('0.8-1.5M')} 
                                  className="font-mono bg-indigo-50 hover:bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-lg border border-indigo-200/70 hover:border-indigo-300 break-all cursor-pointer transition-all duration-200 inline-flex items-center gap-1 select-none shadow-2xs active:scale-95 font-bold text-[10px]"
                                  title="Klik untuk menyalin"
                                >
                                  0.8-1.5M
                                </code>
                                <span className="text-[11px] font-semibold text-slate-400">atau</span>
                                <code 
                                  onClick={() => handleCopyText('K10-20MM')} 
                                  className="font-mono bg-indigo-50 hover:bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-lg border border-indigo-200/70 hover:border-indigo-300 break-all cursor-pointer transition-all duration-200 inline-flex items-center gap-1 select-none shadow-2xs active:scale-95 font-bold text-[10px]"
                                  title="Klik untuk menyalin"
                                >
                                  K10-20MM
                                </code>
                              </div>
                            </div>
                            <div className="space-y-1 pt-1">
                              <div className="text-rose-600 font-extrabold text-sm flex items-center gap-1">
                                <span>✘</span>
                              </div>
                              <div className="flex flex-col gap-1 items-start">
                                <code className="font-mono bg-rose-50 text-rose-800 px-2 py-0.5 rounded-lg border border-rose-200/70 line-through break-all select-none font-bold text-[10px]">
                                  1.5-0.8M
                                </code>
                                <span className="text-[11px] font-semibold text-slate-400">atau</span>
                                <code className="font-mono bg-rose-50 text-rose-800 px-2 py-0.5 rounded-lg border border-rose-200/70 line-through break-all select-none font-bold text-[10px]">
                                  K20-10MM
                                </code>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Aturan Kejadian Berulang */}
                  {showBerulang && (
                    <div className="border border-slate-100 rounded-2xl p-4 bg-white shadow-2xs hover:border-slate-300 hover:shadow-xs transition-all">
                      <div className="flex items-start gap-2.5">
                        <CheckCircle2 className="h-4.5 w-4.5 text-emerald-600 mt-0.5 flex-none" />
                        <div>
                          <h4 className="text-xs font-bold text-slate-900 uppercase">Aturan Kejadian Berulang & Selisih Meteran</h4>
                          <p className="text-xs text-slate-500 mt-2 leading-relaxed font-semibold">
                            Jika cacat yang sama dilaporkan berulang di meteran berbeda dengan selisih jauh, sistem mewajibkan penulisan jumlah cacat (misal: <code className="bg-slate-100 px-0.5 rounded text-[10px]">2C</code> atau <code className="bg-slate-100 px-0.5 rounded text-[10px]">3C</code>) di dalam rincian.
                          </p>
                          <p className="text-xs text-slate-500 mt-2 leading-relaxed font-semibold">
                            Untuk panjang cacat tunggal (misal <code className="bg-slate-100 px-0.5 rounded text-[10px]">1.5M</code>), selisih meteran tidak harus tepat sama persis. Sistem memberikan toleransi agar penulisan meteran (misal <code className="bg-slate-100 px-0.5 rounded text-[10px]">084085</code> untuk <code className="bg-slate-100 px-0.5 rounded text-[10px]">1.5M</code>) tetap dianggap <b>VALID</b>. Jarak sedikit lebih dekat (0m) atau jauh (+1m) diperbolehkan.
                          </p>
                          <div className="mt-3 space-y-1 not-italic">
                            <div className="text-[11px] font-bold text-slate-500">Contoh Valid:</div>
                            <div className="flex flex-col gap-1 items-start">
                              <code 
                                onClick={() => handleCopyText('S03-2 TC 123127 H/3C/1-1.5M/K10-20MM JEJ')} 
                                className="font-mono bg-indigo-50 hover:bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-lg border border-indigo-200/70 hover:border-indigo-300 break-all cursor-pointer transition-all duration-200 inline-flex items-center gap-1 select-none shadow-2xs active:scale-95 font-bold text-[10px]"
                                title="Klik untuk menyalin & menempel"
                              >
                                S03-2 TC 123127 H/3C/1-1.5M/K10-20MM JEJ
                              </code>
                              <code 
                                onClick={() => handleCopyText('S03-1 TD 084085 M/1.5M/K20MM')} 
                                className="font-mono bg-indigo-50 hover:bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-lg border border-indigo-200/70 hover:border-indigo-300 break-all cursor-pointer transition-all duration-200 inline-flex items-center gap-1 select-none shadow-2xs active:scale-95 font-bold text-[10px]"
                                title="Klik untuk menyalin & menempel"
                              >
                                S03-1 TD 084085 M/1.5M/K20MM
                              </code>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* KODE METERAN KHUSUS ZJ (KESELURUHAN METERAN) */}
                  {showZJ && (
                    <div className="border border-slate-100 rounded-2xl p-4 bg-white shadow-2xs hover:border-slate-300 hover:shadow-xs transition-all border-l-4 border-l-emerald-500 overflow-hidden break-words">
                      <div className="flex items-start gap-2.5 max-w-full">
                        <CheckCircle2 className="h-4.5 w-4.5 text-emerald-600 mt-0.5 flex-none" />
                        <div className="min-w-0 flex-1">
                          <h4 className="text-xs font-bold text-emerald-950 uppercase">KODE METERAN KHUSUS ZJ (KESELURUHAN METERAN)</h4>
                          <ul className="text-xs text-slate-500 mt-2 space-y-1.5 list-disc pl-4 leading-relaxed font-semibold">
                            <li>Kode meteran <code className="bg-slate-100 px-1 py-0.5 rounded font-mono text-[10px]">ZJ</code> menandakan perakitan bantalan roll baru atau penggantian roll operator.</li>
                            <li>Penggunaan kode <code className="bg-slate-100 px-1 py-0.5 rounded font-mono text-[10px]">ZJ</code> <span className="text-amber-700 font-bold">Hanya Berlaku</span> untuk cacat <span className="font-extrabold text-slate-850">R62</span> dan <span className="font-extrabold text-slate-850">R02-1</span>.</li>
                            <li className="list-none -ml-4 pt-1 space-y-1 not-italic">
                              <div className="text-[11px] font-bold text-slate-500">Contoh Valid:</div>
                              <div className="flex flex-col gap-1 items-start">
                                <code onClick={() => handleCopyText('R02-1 B ZJ M')} className="font-mono bg-indigo-50 hover:bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-lg border border-indigo-200/70 hover:border-indigo-300 break-all cursor-pointer transition-all duration-200 inline-flex items-center gap-1 select-none shadow-2xs active:scale-95 font-bold text-[10px]" title="Klik untuk menyalin & menempel">R02-1 B ZJ M</code>
                                <code onClick={() => handleCopyText('R62 TC ZJ M')} className="font-mono bg-indigo-50 hover:bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-lg border border-indigo-200/70 hover:border-indigo-300 break-all cursor-pointer transition-all duration-200 inline-flex items-center gap-1 select-none shadow-2xs active:scale-95 font-bold text-[10px]" title="Klik untuk menyalin & menempel">R62 TC ZJ M</code>
                              </div>
                            </li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Format Meteran T/W */}
                  {matchesSearch(['T/W', 'kepala', 'ekor', 'meteran T/W']) && (
                    <div className="border border-slate-100 rounded-2xl p-4 bg-white shadow-2xs hover:border-slate-300 hover:shadow-xs transition-all border-l-4 border-l-indigo-500 overflow-hidden break-words">
                      <div className="flex items-start gap-2.5 max-w-full">
                        <CheckCircle2 className="h-4.5 w-4.5 text-indigo-600 mt-0.5 flex-none" />
                        <div className="min-w-0 flex-1">
                          <h4 className="text-xs font-bold text-slate-900 uppercase">Format Meteran T, W, dan T/W</h4>
                          <p className="text-xs text-slate-500 mt-2 leading-relaxed font-semibold">
                            Untuk cacat tepi, penulisan meteran kepala (<code className="bg-slate-100 px-0.5 rounded text-[10px]">T</code>) dan ekor (<code className="bg-slate-100 px-0.5 rounded text-[10px]">W</code>) dapat ditulis gabungan sebagai <code className="bg-slate-100 px-0.5 rounded text-[10px]">T/W</code> yang berarti <b>kepala dan ekor bermasalah</b>.
                          </p>
                          <ul className="text-xs text-slate-500 mt-2 space-y-1.5 list-disc pl-4 leading-relaxed font-semibold">
                            <li><b className="text-slate-850">Format T:</b> Kepala (misal: <code className="bg-slate-100 px-1 py-0.5 rounded font-mono text-[10px]">T1M</code>, <code className="bg-slate-100 px-1 py-0.5 rounded font-mono text-[10px]">T3Q</code>)</li>
                            <li><b className="text-slate-850">Format W:</b> Ekor (misal: <code className="bg-slate-100 px-1 py-0.5 rounded font-mono text-[10px]">W4M</code>, <code className="bg-slate-100 px-1 py-0.5 rounded font-mono text-[10px]">W20Q</code>)</li>
                            <li><b className="text-slate-850">Format T/W:</b> Kepala & Ekor (misal: <code className="bg-slate-100 px-1 py-0.5 rounded font-mono text-[10px]">T/W3Q</code>, <code className="bg-slate-100 px-1 py-0.5 rounded font-mono text-[10px]">T/W20Q</code>)</li>
                          </ul>
                            <div className="mt-3 space-y-1 not-italic">
                            <div className="text-[11px] font-bold text-slate-500">Contoh Valid:</div>
                            <div className="flex flex-col gap-1 items-start">
                              <code 
                                onClick={() => handleCopyText('R30 DS T3Q M')} 
                                className="font-mono bg-indigo-50 hover:bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-lg border border-indigo-200/70 hover:border-indigo-300 break-all cursor-pointer transition-all duration-200 inline-flex items-center gap-1 select-none shadow-2xs active:scale-95 font-bold text-[10px]"
                                title="Klik untuk menyalin & menempel"
                              >
                                R30 DS T3Q M
                              </code>
                              <code 
                                onClick={() => handleCopyText('R30 OS W4M M')} 
                                className="font-mono bg-indigo-50 hover:bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-lg border border-indigo-200/70 hover:border-indigo-300 break-all cursor-pointer transition-all duration-200 inline-flex items-center gap-1 select-none shadow-2xs active:scale-95 font-bold text-[10px]"
                                title="Klik untuk menyalin & menempel"
                              >
                                R30 OS W4M M
                              </code>
                              <code 
                                onClick={() => handleCopyText('R30 B T/W3Q M')} 
                                className="font-mono bg-indigo-50 hover:bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-lg border border-indigo-200/70 hover:border-indigo-300 break-all cursor-pointer transition-all duration-200 inline-flex items-center gap-1 select-none shadow-2xs active:scale-95 font-bold text-[10px]"
                                title="Klik untuk menyalin & menempel"
                              >
                                R30 B T/W3Q M
                              </code>
                              <code 
                                onClick={() => handleCopyText('R02-1 DS T1M H')} 
                                className="font-mono bg-indigo-50 hover:bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-lg border border-indigo-200/70 hover:border-indigo-300 break-all cursor-pointer transition-all duration-200 inline-flex items-center gap-1 select-none shadow-2xs active:scale-95 font-bold text-[10px]"
                                title="Klik untuk menyalin & menempel"
                              >
                                R02-1 DS T1M H
                              </code>
                              <code 
                                onClick={() => handleCopyText('R02-1 OS W4Q H')} 
                                className="font-mono bg-indigo-50 hover:bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-lg border border-indigo-200/70 hover:border-indigo-300 break-all cursor-pointer transition-all duration-200 inline-flex items-center gap-1 select-none shadow-2xs active:scale-95 font-bold text-[10px]"
                                title="Klik untuk menyalin & menempel"
                              >
                                R02-1 OS W4Q H
                              </code>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* PENGECEKAN KHUSUS YWI (R18, R52, S04) */}
                  {showYwi && (
                    <div className="border border-slate-100 rounded-2xl p-4 bg-white shadow-2xs hover:border-slate-300 hover:shadow-xs transition-all border-l-4 border-l-amber-500 overflow-hidden break-words md:col-span-2">
                      <div className="flex items-start gap-2.5 max-w-full">
                        <CheckCircle2 className="h-4.5 w-4.5 text-amber-600 mt-0.5 flex-none" />
                        <div className="min-w-0 flex-1">
                          <h4 className="text-xs font-bold text-amber-955 uppercase">PENGECEKAN KHUSUS YWI (R18, R52, S04)</h4>
                          <p className="text-xs text-slate-500 mt-2 leading-relaxed font-semibold">
                            Aturan ini <b>Hanya Berlaku</b> pada mode pengecekan <b>YWI</b> khusus untuk cacat <b>R18</b> dan <b>R52</b> jika tingkat cacat ditulis <b>"H"</b>. 
                          </p>
                          <ul className="text-xs text-slate-500 mt-2 space-y-2.5 list-disc pl-4 leading-relaxed font-semibold">
                            <li className="space-y-1.5">
                              <div><b>Meteran ≤ 5m</b>: Wajib menulis <b>"JYQC"</b> dan dilarang menulis "ZL", "CJX", atau "JEJ".</div>
                              <div className="mt-2 space-y-1 not-italic">
                                <div className="text-[11px] font-bold text-slate-500">Contoh Valid:</div>
                                <div className="flex flex-col gap-1 items-start">
                                  <code 
                                    onClick={() => handleCopyText('R18 TO 004004 H/JYQC')} 
                                    className="font-mono bg-indigo-50 hover:bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-lg border border-indigo-200/70 hover:border-indigo-300 break-all cursor-pointer transition-all duration-200 inline-flex items-center gap-1 select-none shadow-2xs active:scale-95 font-bold text-[10px]" 
                                    title="Klik untuk menyalin & menempel"
                                  >
                                    R18 TO 004004 H/JYQC
                                  </code>
                                </div>
                              </div>
                            </li>
                            <li className="space-y-1.5">
                              <div><b>Meteran 6 - 7m</b>: Wajib menulis <b>"ZL JEJ"</b> (khusus meteran <b>7m</b> sekarang bisa juga menulis <b>"CJX JEJ"</b>) dan dilarang menulis "JEJ ZL", "JYQC", atau "CJX" tunggal.</div>
                              <div className="mt-2 space-y-1 not-italic">
                                <div className="text-[11px] font-bold text-slate-500">Contoh Valid:</div>
                                <div className="flex flex-col gap-1 items-start">
                                  <code 
                                    onClick={() => handleCopyText('R52 TO 006006 H ZL JEJ')} 
                                    className="font-mono bg-indigo-50 hover:bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-lg border border-indigo-200/70 hover:border-indigo-300 break-all cursor-pointer transition-all duration-200 inline-flex items-center gap-1 select-none shadow-2xs active:scale-95 font-bold text-[10px]" 
                                    title="Klik untuk menyalin & menempel"
                                  >
                                    R52 TO 006006 H ZL JEJ
                                  </code>
                                  <code 
                                    onClick={() => handleCopyText('R52 TO 007007 H CJX JEJ')} 
                                    className="font-mono bg-indigo-50 hover:bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-lg border border-indigo-200/70 hover:border-indigo-300 break-all cursor-pointer transition-all duration-200 inline-flex items-center gap-1 select-none shadow-2xs active:scale-95 font-bold text-[10px]" 
                                    title="Klik untuk menyalin & menempel"
                                  >
                                    R52 TO 007007 H CJX JEJ
                                  </code>
                                </div>
                              </div>
                            </li>
                            <li className="space-y-1.5">
                              <div><b>Meteran &gt; 7 - 25m</b>: Wajib menulis <b>"CJX JEJ"</b> dan dilarang menulis "JEJ CJX", "JYQC", atau "ZL".</div>
                              <div className="mt-2 space-y-1 not-italic">
                                <div className="text-[11px] font-bold text-slate-500">Contoh Valid:</div>
                                <div className="flex flex-col gap-1 items-start">
                                  <code 
                                    onClick={() => handleCopyText('R18-1 TO 008008 H CJX JEJ')} 
                                    className="font-mono bg-indigo-50 hover:bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-lg border border-indigo-200/70 hover:border-indigo-300 break-all cursor-pointer transition-all duration-200 inline-flex items-center gap-1 select-none shadow-2xs active:scale-95 font-bold text-[10px]" 
                                    title="Klik untuk menyalin & menempel"
                                  >
                                    R18-1 TO 008008 H CJX JEJ
                                  </code>
                                </div>
                              </div>
                            </li>
                            <li className="space-y-1.5">
                              <div><b>Meteran &gt; 25m</b>: Wajib menulis <b>"JEJ"</b> dan dilarang menulis "JYQC", "ZL", atau "CJX".</div>
                              <div className="mt-2 space-y-1 not-italic">
                                <div className="text-[11px] font-bold text-slate-500">Contoh Valid:</div>
                                <div className="flex flex-col gap-1 items-start">
                                  <code 
                                    onClick={() => handleCopyText('R52 TO 026026 H JEJ')} 
                                    className="font-mono bg-indigo-50 hover:bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-lg border border-indigo-200/70 hover:border-indigo-300 break-all cursor-pointer transition-all duration-200 inline-flex items-center gap-1 select-none shadow-2xs active:scale-95 font-bold text-[10px]" 
                                    title="Klik untuk menyalin & menempel"
                                  >
                                    R52 TO 026026 H JEJ
                                  </code>
                                </div>
                              </div>
                            </li>
                          </ul>
                          <p className="text-xs text-slate-500 mt-2.5 leading-relaxed font-semibold border-t border-slate-100 pt-2.5">
                            💡 <b>Fleksibilitas S04:</b> Sedangkan untuk cacat <b>S04 tingkat H bersifat fleksibel</b> (bisa menggunakan aturan meteran ini, bisa juga tidak). Jika memakai aturan ini valid, tidak memakaipun tetap valid (tidak diwajibkan turun tingkat).
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* PENGECEKAN KHUSUS HITAM/PUTIH (R18, R52, S04) */}
                  {showHp && (
                    <div className="border border-slate-100 rounded-2xl p-4 bg-white shadow-2xs hover:border-slate-300 hover:shadow-xs transition-all border-l-4 border-l-rose-500 overflow-hidden break-words md:col-span-2">
                      <div className="flex items-start gap-2.5 max-w-full">
                        <CheckCircle2 className="h-4.5 w-4.5 text-rose-600 mt-0.5 flex-none" />
                        <div className="min-w-0 flex-1">
                          <h4 className="text-xs font-bold text-rose-955 uppercase">PENGECEKAN KHUSUS HITAM/PUTIH (R18, R52, S04)</h4>
                          <p className="text-xs text-slate-500 mt-2 leading-relaxed font-semibold">
                            Aturan ini <b>Hanya Berlaku</b> pada mode pengecekan <b>HITAM/PUTIH</b> khusus untuk cacat <b>R18</b> dan <b>R52</b> jika tingkat cacat ditulis <b>"H"</b>.
                          </p>
                          <ul className="text-xs text-slate-500 mt-2 space-y-2.5 list-disc pl-4 leading-relaxed font-semibold">
                            <li className="space-y-1.5">
                              <div><b>Meteran ≤ 15m</b>: Cukup menulis sampai tingkat cacat, dan dilarang menulis "ZL", "CJX", atau "JEJ".</div>
                              <div className="mt-2 space-y-1 not-italic">
                                <div className="text-[11px] font-bold text-slate-500">Contoh Valid:</div>
                                <div className="flex flex-col gap-1 items-start">
                                  <code 
                                    onClick={() => handleCopyText('R18-1 TO 014014 H')} 
                                    className="font-mono bg-indigo-50 hover:bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-lg border border-indigo-200/70 hover:border-indigo-300 break-all cursor-pointer transition-all duration-200 inline-flex items-center gap-1 select-none shadow-2xs active:scale-95 font-bold text-[10px]" 
                                    title="Klik untuk menyalin & menempel"
                                  >
                                    R18-1 TO 014014 H
                                  </code>
                                </div>
                              </div>
                            </li>
                            <li className="space-y-1.5">
                              <div><b>Meteran 16 - 17m</b>: Wajib menulis <b>"ZL JEJ"</b> dan dilarang menulis "JEJ ZL", "JYQC", atau "CJX".</div>
                              <div className="mt-2 space-y-1 not-italic">
                                <div className="text-[11px] font-bold text-slate-500">Contoh Valid:</div>
                                <div className="flex flex-col gap-1 items-start">
                                  <code 
                                    onClick={() => handleCopyText('R52 TO 016016 H ZL JEJ')} 
                                    className="font-mono bg-indigo-50 hover:bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-lg border border-indigo-200/70 hover:border-indigo-300 break-all cursor-pointer transition-all duration-200 inline-flex items-center gap-1 select-none shadow-2xs active:scale-95 font-bold text-[10px]" 
                                    title="Klik untuk menyalin & menempel"
                                  >
                                    R52 TO 016016 H ZL JEJ
                                  </code>
                                </div>
                              </div>
                            </li>
                            <li className="space-y-1.5">
                              <div><b>Meteran &gt; 17 - 25m</b>: Wajib menulis <b>"CJX JEJ"</b> dan dilarang menulis "JEJ CJX", "JYQC", atau "ZL".</div>
                              <div className="mt-2 space-y-1 not-italic">
                                <div className="text-[11px] font-bold text-slate-500">Contoh Valid:</div>
                                <div className="flex flex-col gap-1 items-start">
                                  <code 
                                    onClick={() => handleCopyText('R18-1 TO 020020 H CJX JEJ')} 
                                    className="font-mono bg-indigo-50 hover:bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-lg border border-indigo-200/70 hover:border-indigo-300 break-all cursor-pointer transition-all duration-200 inline-flex items-center gap-1 select-none shadow-2xs active:scale-95 font-bold text-[10px]" 
                                    title="Klik untuk menyalin & menempel"
                                  >
                                    R18-1 TO 020020 H CJX JEJ
                                  </code>
                                </div>
                              </div>
                            </li>
                            <li className="space-y-1.5">
                              <div><b>Meteran &gt; 25m</b>: Wajib menulis <b>"JEJ"</b> dan dilarang menulis "JYQC", "ZL", atau "CJX".</div>
                              <div className="mt-2 space-y-1 not-italic">
                                <div className="text-[11px] font-bold text-slate-500">Contoh Valid:</div>
                                <div className="flex flex-col gap-1 items-start">
                                  <code 
                                    onClick={() => handleCopyText('R52 TO 030030 H JEJ')} 
                                    className="font-mono bg-indigo-50 hover:bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-lg border border-indigo-200/70 hover:border-indigo-300 break-all cursor-pointer transition-all duration-200 inline-flex items-center gap-1 select-none shadow-2xs active:scale-95 font-bold text-[10px]" 
                                    title="Klik untuk menyalin & menempel"
                                  >
                                    R52 TO 030030 H JEJ
                                  </code>
                                </div>
                              </div>
                            </li>
                          </ul>
                          <p className="text-xs text-slate-500 mt-2.5 leading-relaxed font-semibold border-t border-slate-100 pt-2.5">
                            💡 <b>Fleksibilitas S04:</b> Sedangkan untuk cacat <b>S04 tingkat H bersifat fleksibel</b> (bisa menggunakan aturan meteran ini, bisa juga tidak). Jika memakai aturan ini valid, tidak memakaipun tetap valid (tidak diwajibkan turun tingkat).
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ATURAN FORMAT KETERANGAN KHUSUS: LDW:NMM (N = 1 s/d 9) */}
                  {showLdwRule && (
                    <div className="border border-indigo-150 rounded-2xl p-5 bg-gradient-to-br from-indigo-50/70 to-slate-50 border-l-4 border-l-indigo-600 shadow-2xs md:col-span-2 overflow-hidden break-words">
                      <div className="flex items-start gap-3">
                        <Info className="h-5 w-5 text-indigo-600 mt-0.5 flex-none" />
                        <div className="min-w-0 flex-1 space-y-3">
                          <div>
                            <h4 className="text-xs font-extrabold text-indigo-950 uppercase tracking-wider">
                              ATURAN FORMAT KETERANGAN KHUSUS: LDW:NMM (N = 1 s/d 9)
                            </h4>
                            <p className="text-xs text-slate-700 mt-1 font-semibold leading-relaxed">
                              Format penulisan keterangan: <b>LDW:NMM</b> (N adalah angka dari 1-9, misal: <b>LDW:2MM</b>).
                            </p>
                            <p className="text-xs text-slate-500 mt-0.5 font-medium leading-relaxed">
                              Digunakan untuk mencatat deviasi/penyimpangan lebar <i>Laser Doppler Widthmeter</i>. Ditulis di akhir baris rincian cacat setelah tanda koma (contoh: <code className="bg-slate-100 px-1 py-0.5 rounded font-mono text-[10px]">R18 TO 001001 M , LDW:2MM</code>) atau sebagai keterangan catatan tersendiri.
                            </p>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                            <div className="p-3.5 bg-white border border-indigo-100 rounded-xl space-y-1.5 shadow-2xs">
                              <span className="font-bold text-slate-850 text-[11px] block uppercase tracking-wide">
                                Aturan Penulisan:
                              </span>
                              <ul className="list-disc pl-4 space-y-1.5 text-slate-600 text-[11px] font-medium leading-relaxed">
                                <li>Kata <b>LDW</b> wajib huruf kapital diikuti tanda titik dua (<b>:</b>).</li>
                                <li>Nilai <b>N</b> adalah angka bulat 1 digit dari <b>1 s/d 9</b> (contoh: 1, 2, ..., 9).</li>
                                <li>Wajib diakhiri satuan <b>MM</b> kapital langsung tanpa spasi.</li>
                                <li><span className="text-rose-600 font-bold">Dilarang:</span> <code>LDW:0MM</code> (angka tidak boleh 0), <code>LDW:10MM</code> (maksimal 1 digit), <code>LDW:MM</code> (tanpa angka).</li>
                              </ul>
                            </div>

                            <div className="p-3.5 bg-white border border-slate-200/80 rounded-xl space-y-1.5 shadow-2xs">
                              <div className="text-[11px] font-bold text-slate-500">Contoh Valid:</div>
                              <div className="flex flex-col gap-1 items-start">
                                {['LDW:1MM', 'LDW:2MM', 'LDW:3MM', 'LDW:5MM'].map((example) => (
                                  <code
                                    key={example}
                                    onClick={() => handleCopyText(example)}
                                    className="font-mono bg-indigo-50 hover:bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-lg border border-indigo-200/70 hover:border-indigo-300 break-all cursor-pointer transition-all duration-200 inline-flex items-center gap-1 select-none shadow-2xs active:scale-95 font-bold text-[10px]"
                                    title="Klik untuk menyalin"
                                  >
                                    {example}
                                  </code>
                                ))}
                              </div>
                              <div className="text-[10px] text-slate-400 font-medium pt-1.5 border-t border-slate-100">
                                Contoh pada baris laporan: <code className="text-slate-700 font-mono text-[10px]">R18 TO 001001 M , LDW:2MM</code>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ATURAN FORMAT MULTI-KETERANGAN: WAJIB PEMISAH SPASI KOMA SPASI ( , ) */}
                  {showMultiRemarks && (
                    <div className="border border-emerald-150 rounded-2xl p-5 bg-gradient-to-br from-emerald-50/70 to-slate-50 border-l-4 border-l-emerald-600 shadow-2xs md:col-span-2 overflow-hidden break-words">
                      <div className="flex items-start gap-3">
                        <Info className="h-5 w-5 text-emerald-600 mt-0.5 flex-none" />
                        <div className="min-w-0 flex-1 space-y-3">
                          <div>
                            <h4 className="text-xs font-extrabold text-emerald-950 uppercase tracking-wider">
                              ATURAN FORMAT MULTI-KETERANGAN: WAJIB PEMISAH SPASI KOMA SPASI ( , )
                            </h4>
                            <p className="text-xs text-slate-700 mt-1 font-semibold leading-relaxed">
                              Saat penulisan keterangan setelah rangkaian cacat, sekarang tidak memicu error walaupun keterangan banyak tapi wajib menggunakan pemisah spasi koma spasi (<code className="bg-emerald-100/80 px-1 py-0.5 rounded font-mono text-[11px] text-emerald-900 font-bold"> , </code>).
                            </p>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                            <div className="p-3.5 bg-white border border-emerald-100 rounded-xl space-y-1.5 shadow-2xs">
                              <span className="font-bold text-slate-850 text-[11px] block uppercase tracking-wide">
                                Ketentuan Format:
                              </span>
                              <ul className="list-disc pl-4 space-y-1.5 text-slate-600 text-[11px] font-medium leading-relaxed">
                                <li>Setiap keterangan tambahan setelah rangkaian cacat wajib dipisahkan dengan tanda <code className="font-bold bg-slate-100 px-1 py-0.5 rounded text-slate-800"> , </code> (ada spasi sebelum koma dan setelah koma).</li>
                                <li>Mendukung banyak keterangan sekaligus (kombinasi <b>LDW:NMM</b>, <b>KAMERA ERROR</b>, <b>PENGECEKAN KUALITAS</b>, <b>INSPEKSI TIDAK DIANGKAT</b>, dll).</li>
                                <li><span className="text-rose-600 font-bold">Dilarang:</span> Menggunakan pemisah tanda koma tanpa spasi seperti <code className="bg-rose-50 text-rose-700 px-1 py-0.5 rounded font-bold">,</code> atau tanpa spasi depan <code className="bg-rose-50 text-rose-700 px-1 py-0.5 rounded font-bold">, </code>.</li>
                              </ul>
                            </div>

                            <div className="p-3.5 bg-white border border-slate-200/80 rounded-xl space-y-1.5 shadow-2xs">
                              <div className="text-[11px] font-bold text-slate-500">Contoh Valid:</div>
                              <code
                                onClick={() => handleCopyText('R20-4 DA 001234 M , LDW:2MM , KAMERA ERROR , PENGECEKAN KUALITAS , INSPEKSI TIDAK DIANGKAT')}
                                className="font-mono bg-emerald-50 hover:bg-emerald-100 text-emerald-900 p-2.5 rounded-lg border border-emerald-200/70 hover:border-emerald-300 break-all cursor-pointer transition-all duration-200 block select-none shadow-2xs active:scale-[0.99] font-bold text-[10.5px] leading-relaxed"
                                title="Klik untuk menyalin contoh valid"
                              >
                                R20-4 DA 001234 M , LDW:2MM , KAMERA ERROR , PENGECEKAN KUALITAS , INSPEKSI TIDAK DIANGKAT
                              </code>
                              <div className="text-[10px] text-slate-400 font-medium pt-1.5 border-t border-slate-100">
                                Klik contoh di atas untuk menyalin langsung teks ke draft/clipboard.
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 4. Panduan & Rumus Referensi Spesifikasi Dimensi Baja */}
            {showRumus && (
              <div className="space-y-6 pt-6 border-t border-slate-100">
                <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-widest flex items-center gap-1.5 pb-2">
                  <Ruler className="h-4.5 w-4.5 text-indigo-500" />
                  4. Panduan & Rumus Referensi Spesifikasi Dimensi Baja
                </h3>

                {/* Panduan Pengecekan Card */}
                <div className="bg-indigo-50/50 border border-indigo-150 p-5 rounded-2xl flex items-start gap-3.5 shadow-2xs">
                  <Info className="h-5.5 w-5.5 text-indigo-500 shrink-0 mt-0.5" />
                  <div className="space-y-2 text-xs text-indigo-900 leading-relaxed font-semibold">
                    <span className="font-extrabold uppercase tracking-wide text-sm block text-indigo-950">PANDUAN PENGECEKAN SALINAN TABEL QM</span>
                    <ul className="list-disc pl-4 space-y-1.5 text-indigo-900/95 font-medium">
                      <li><strong className="text-indigo-955">Kolom 1 (Standar Kelebaran)</strong> divalidasi harus tepat 4 digit angka (misal: 1248).</li>
                      <li><strong className="text-indigo-955">Kolom 2 (Standar Ketebalan)</strong> divalidasi harus memakai pemisah titik desimal (.) dan memiliki tepat 2 angka di belakang koma (misal: 2.50).</li>
                      <li>Jika status adalah <strong className="text-indigo-955 font-bold">"Y"</strong>, maka sistem otomatis mengecek apakah pengukuran aktual telah diisi di kolom berikutnya.</li>
                      <li><strong className="text-indigo-955">Ketebalan aktual</strong> salah jika melanggar toleransi terpilih (misal: untuk target 4.06 dengan toleransi ±0.05 mm, nilai aktual di bawah 4.01 atau di atas 4.11 mm dianggap salah).</li>
                      <li><strong className="text-indigo-955">Kelebaran aktual</strong> salah jika nilainya berada di bawah batas minimum yang ditentukan (misal: untuk target 1248 dengan toleransi -1mm, aktual di bawah 1247 mm dianggap salah).</li>
                      <li>Jika ada data pengukuran aktual tetapi status tertulis <strong className="text-rose-700 font-extrabold">"N"</strong>, maka sistem akan menampilkan <strong className="text-rose-700 font-extrabold">ERROR</strong> (harus ditulis Y).</li>
                    </ul>
                  </div>
                </div>

                {/* Kamus & Standar Aturan Section */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="spec-rules-grid">
                  {/* Thickness standards card */}
                  <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-2xs space-y-4">
                    <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                      <Hash className="h-5 w-5 text-indigo-500" />
                      <h3 className="text-sm font-extrabold text-slate-800 uppercase tracking-wide">
                        TOLERANSI KETEBALAN (THICKNESS)
                      </h3>
                    </div>

                    <div className="space-y-3 text-xs leading-relaxed font-medium text-slate-600">
                      <div>
                        <h4 className="font-extrabold text-slate-800 text-xs uppercase tracking-wider mb-1">
                          1. Target Tebal Standar (Standard Thickness)
                        </h4>
                        <p className="font-semibold text-slate-500">
                          Format penulisan harus berupa 1 atau 2 digit angka yang diikuti oleh tanda desimal titik (.) dan tepat 2 angka desimal di belakang koma (misal: 2.86, 12.50).
                        </p>
                      </div>

                      <div className="p-3.5 bg-slate-50 border border-slate-200/50 rounded-xl space-y-2">
                        <span className="text-[10px] font-bold text-slate-500 block uppercase tracking-wider">Standar Toleransi Ketebalan:</span>
                        <ul className="space-y-1.5 text-[11px] font-semibold text-slate-700">
                          <li className="flex items-center justify-between bg-white px-2.5 py-1.5 rounded-lg border border-slate-200">
                            <span className="font-bold text-indigo-700">±5.00mm</span>
                            <span className="text-slate-500 font-medium">(Standar Baja tebal &lt;6mm)</span>
                          </li>
                          <li className="flex items-center justify-between bg-white px-2.5 py-1.5 rounded-lg border border-slate-200">
                            <span className="font-bold text-indigo-700">±10.00mm</span>
                            <span className="text-slate-500 font-medium">(Standar Baja tebal &gt;6mm)</span>
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>

                  {/* Width standards card */}
                  <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-2xs space-y-4">
                    <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                      <Ruler className="h-5 w-5 text-indigo-500" />
                      <h3 className="text-sm font-extrabold text-slate-800 uppercase tracking-wide">
                        TOLERANSI KELEBARAN (WIDTH)
                      </h3>
                    </div>
                    
                    <div className="space-y-3 text-xs leading-relaxed font-medium text-slate-600">
                      <div>
                        <h4 className="font-extrabold text-slate-800 text-xs uppercase tracking-wider mb-1">
                          1. Target Lebar Standar (Standard Width)
                        </h4>
                        <p className="font-semibold text-slate-500">
                          Format penulisan harus berupa bilangan bulat positif tepat 4 digit (misal: 1248, 1278). Tidak diperbolehkan menggunakan huruf atau karakter khusus.
                        </p>
                      </div>
                      
                      <div className="p-3.5 bg-slate-50 border border-slate-200/50 rounded-xl space-y-2">
                        <span className="text-[10px] font-bold text-slate-500 block uppercase tracking-wider">Standar Toleransi Kelebaran:</span>
                        <ul className="space-y-1.5 text-[11px] font-semibold text-slate-700">
                          <li className="flex items-center justify-between bg-white px-2.5 py-1.5 rounded-lg border border-slate-200">
                            <span className="font-bold text-indigo-700">-1 s/d +10mm</span>
                            <span className="text-slate-500 font-medium">(Standar Pelanggan Yu Lien)</span>
                          </li>
                          <li className="flex items-center justify-between bg-white px-2.5 py-1.5 rounded-lg border border-slate-200">
                            <span className="font-bold text-indigo-700">-1 s/d +12mm</span>
                            <span className="text-slate-500 font-medium">(Standar Baja 4 Kaki)</span>
                          </li>
                          <li className="flex items-center justify-between bg-white px-2.5 py-1.5 rounded-lg border border-slate-200">
                            <span className="font-bold text-indigo-700">-1 s/d +14mm</span>
                            <span className="text-slate-500 font-medium">(Standar Baja 3 Kaki)</span>
                          </li>
                          <li className="flex items-center justify-between bg-white px-2.5 py-1.5 rounded-lg border border-slate-200">
                            <span className="font-bold text-indigo-700">-1 s/d +16mm</span>
                            <span className="text-slate-500 font-medium">(Standar Pelanggan YWI)</span>
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
 
            {/* Empty Search State for rules tab */}
            {!showAnatomy && !hasCacatGroup && !hasDetailGroup && !showRumus && (
              <div className="py-8 text-center bg-slate-50 border border-slate-200/50 rounded-2xl">
                <p className="text-xs text-slate-500 font-semibold">Tidak ada aturan yang cocok dengan kata kunci "{searchTerm}".</p>
              </div>
            )}
          </div>
        )}
 
        {/* Kode Cacat Section */}
        {filteredStands.length > 0 && (
          <div>
            <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-widest mb-3.5 flex items-center gap-1.5 border-b border-slate-150 pb-2">
              <Layers className="h-4 w-4 text-indigo-500" />
              Daftar Standar Kode Cacat ({filteredStands.length})
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {sortedStands.map(([code, info]) => {
                const isEdge = isEdgeStand(code);
                return (
                  <div 
                    key={code} 
                    onClick={() => handleCopyText(code)}
                    className="p-4 border border-slate-100 bg-white rounded-2xl hover:border-slate-300 hover:shadow-xs transition-all flex gap-3.5 relative overflow-hidden cursor-pointer active:scale-[0.98] select-none"
                    title="Klik untuk menyalin & menempel otomatis ke input draft"
                  >
                    <div className="flex-none flex items-center justify-center w-14 h-11 bg-slate-50 text-slate-850 font-mono text-xs font-extrabold rounded-xl border border-slate-200/70 shadow-2xs">
                      {code}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-xs font-bold text-slate-900 font-mono tracking-tight">{code}</h4>
                        <span className={`px-2 py-0.5 text-[9px] font-bold rounded-full border ${
                          isEdge 
                            ? 'bg-rose-50 text-rose-700 border-rose-200' 
                            : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                        }`}>
                          {isEdge ? 'TEPI' : 'PERMUKAAN'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1 font-semibold leading-relaxed">{info.name}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
 
        {/* Defect Codes Section */}
        {filteredDefects.length > 0 && (
          <div>
            <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-widest mb-3.5 flex items-center gap-1.5 border-b border-slate-150 pb-2">
              <AlertCircle className="h-4 w-4 text-amber-500" />
              Daftar Kode Lokasi Cacat ({filteredDefects.length})
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredDefects.map(([code, info]) => {
                const isEdge = isEdgeDefect(code);
                return (
                  <div 
                    key={code} 
                    onClick={() => handleCopyText(code)}
                    className="p-4 border border-slate-100 bg-white rounded-2xl hover:border-slate-300 hover:shadow-xs transition-all flex gap-3.5 relative overflow-hidden cursor-pointer active:scale-[0.98] select-none"
                    title="Klik untuk menyalin & menempel otomatis ke input draft"
                  >
                    <div className="flex-none flex items-center justify-center w-14 h-11 bg-amber-50 text-amber-950 font-mono text-xs font-extrabold rounded-xl border border-amber-200/80 shadow-2xs">
                      {code}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-xs font-bold text-slate-900 font-mono tracking-tight">{code}</h4>
                        <span className={`px-2 py-0.5 text-[9px] font-bold rounded-full border ${
                          isEdge 
                            ? 'bg-rose-50 text-rose-700 border-rose-200' 
                            : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                        }`}>
                          {isEdge ? 'TEPI' : 'PERMUKAAN'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1 font-semibold leading-relaxed">{info.name}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
 
        {/* Details Section */}
        {filteredDetails.length > 0 && (
          <div>
            <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-widest mb-3.5 flex items-center gap-1.5 border-b border-slate-150 pb-2">
              <FileText className="h-4 w-4 text-indigo-500" />
              Daftar Kode Parameter Detail ({filteredDetails.length})
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredDetails.map(([code, desc]) => (
                <div 
                  key={code} 
                  onClick={() => handleCopyText(code)}
                  className="p-4 border border-slate-100 bg-white rounded-2xl flex gap-3.5 items-center hover:border-slate-300 hover:shadow-xs transition-all cursor-pointer active:scale-[0.98] select-none"
                  title="Klik untuk menyalin & menempel otomatis ke input draft"
                >
                  <div className="flex-none flex items-center justify-center w-14 h-11 bg-indigo-50/60 text-indigo-950 font-mono text-xs font-extrabold rounded-xl border border-indigo-150 shadow-2xs">
                    {code}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 font-mono tracking-tight">{code}</h4>
                    <p className="text-xs text-slate-500 mt-1 font-semibold leading-relaxed">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
 
        {/* Severity Levels Section */}
        {filteredLevels.length > 0 && (
          <div>
            <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-widest mb-3.5 flex items-center gap-1.5 border-b border-slate-150 pb-2">
              <Flame className="h-4 w-4 text-rose-500 animate-pulse" />
              Tingkat Keparahan Cacat ({filteredLevels.length})
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {filteredLevels.map(([code, desc]) => (
                <div 
                  key={code} 
                  onClick={() => handleCopyText(code)}
                  className="p-4 border border-slate-100 bg-white rounded-2xl flex gap-3.5 items-center hover:border-slate-300 hover:shadow-xs transition-all cursor-pointer active:scale-[0.98] select-none"
                  title="Klik untuk menyalin & menempel otomatis ke input draft"
                >
                  <div className={`flex-none flex items-center justify-center w-11 h-11 font-mono text-sm font-extrabold rounded-xl border shadow-2xs ${
                    code === 'H' || code === 'S'
                      ? 'bg-rose-50 text-rose-955 border-rose-200'
                      : 'bg-amber-50 text-amber-955 border-amber-200'
                  }`}>
                    {code}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">{code}</h4>
                    <p className="text-xs text-slate-500 mt-0.5 font-semibold leading-tight">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
 
        {/* Keterangan Section */}
        {activeTab === 'remarks' && (
          <div className="space-y-6">
            {/* Keterangan List */}
            {filteredRemarks.length > 0 ? (
              <div>
                <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-widest mb-3.5 flex items-center gap-1.5 border-b border-slate-150 pb-2">
                  <MessageSquare className="h-4 w-4 text-indigo-500" />
                  Kode Keterangan Tambahan / Remarks ({filteredRemarks.length})
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredRemarks.map(([code, desc]) => (
                    <div 
                      key={code} 
                      onClick={() => handleCopyText(code === 'LDW:NMM' ? 'LDW:2MM' : code)}
                      className="p-4 border border-slate-100 bg-white rounded-2xl flex gap-3.5 items-center hover:border-slate-300 hover:shadow-xs transition-all cursor-pointer active:scale-[0.98] select-none"
                      title={code === 'LDW:NMM' ? "Klik untuk menyalin contoh valid 'LDW:2MM'" : "Klik untuk menyalin & menempel otomatis ke input draft"}
                    >
                      <div className="flex-none flex items-center justify-center px-3.5 py-2.5 bg-emerald-50 text-emerald-950 font-mono text-xs font-extrabold rounded-xl border border-emerald-200 min-h-[44px] text-center max-w-[150px] shadow-2xs">
                        {code}
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-slate-900 font-sans leading-snug">{code}</h4>
                        <p className="text-xs text-slate-500 mt-1 font-semibold leading-relaxed">{desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="py-8 text-center bg-slate-50 border border-slate-200/50 rounded-2xl">
                <p className="text-xs text-slate-500 font-semibold">Tidak ada keterangan yang cocok dengan kata kunci "{searchTerm}".</p>
              </div>
            )}
          </div>
        )}
 
        {/* Empty State */}
        {activeTab !== 'rules' && filteredStands.length === 0 && filteredDefects.length === 0 && filteredLevels.length === 0 && filteredDetails.length === 0 && filteredRemarks.length === 0 && (
          <div className="py-12 text-center bg-slate-50 border border-slate-200/50 rounded-2xl">
            <p className="text-xs text-slate-500 font-semibold">Tidak ada referensi yang cocok dengan kata kunci "{searchTerm}".</p>
          </div>
        )}
      </div>
    </div>
  );
}
