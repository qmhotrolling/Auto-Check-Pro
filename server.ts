/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

const AUTH_CONFIG_FILE = path.join(process.cwd(), 'auth_config.json');
const DEFAULT_PASS = 'jagobetul123';
const DEFAULT_PASSWORDS = ['jagobetul123', '0'];
const DEFAULT_HINT = 'Hanya orang jago yang dapat membuka aplikasi jago ini';
const DEFAULT_SEC_QUESTION = 'visca barca';
const DEFAULT_SEC_ANSWER = 'visca catalunya';

interface AuthConfig {
  authEnabled: boolean;
  password: string;
  passwordHint: string;
  securityQuestion?: string;
  securityAnswer?: string;
  hasCustomPassword: boolean;
  updatedAt?: string;
}

function loadAuthConfig(): AuthConfig {
  try {
    if (fs.existsSync(AUTH_CONFIG_FILE)) {
      const data = fs.readFileSync(AUTH_CONFIG_FILE, 'utf-8');
      const parsed = JSON.parse(data);
      const isCustom = !!parsed.hasCustomPassword && !DEFAULT_PASSWORDS.includes(parsed.password);
      return {
        authEnabled: parsed.authEnabled === true,
        password: parsed.password || DEFAULT_PASS,
        passwordHint: parsed.passwordHint || DEFAULT_HINT,
        securityQuestion: parsed.securityQuestion || DEFAULT_SEC_QUESTION,
        securityAnswer: parsed.securityAnswer || DEFAULT_SEC_ANSWER,
        hasCustomPassword: isCustom,
        updatedAt: parsed.updatedAt,
      };
    }
  } catch (err) {
    console.error('[QC Server] Error loading auth config:', err);
  }
  return {
    authEnabled: false,
    password: DEFAULT_PASS,
    passwordHint: DEFAULT_HINT,
    securityQuestion: DEFAULT_SEC_QUESTION,
    securityAnswer: DEFAULT_SEC_ANSWER,
    hasCustomPassword: false,
  };
}

function saveAuthConfig(config: AuthConfig): void {
  try {
    fs.writeFileSync(AUTH_CONFIG_FILE, JSON.stringify(config, null, 2), 'utf-8');
  } catch (err) {
    console.error('[QC Server] Error saving auth config:', err);
  }
}

async function startServer() {
  // Regenerate pristine logos and icons on start to prevent corruption
  try {
    const { execSync } = await import('child_process');
    console.log('[QC Server] Regenerating logos and icons from source...');
    execSync('node generate-logos.js', { stdio: 'inherit' });
  } catch (err) {
    console.error('[QC Server] Failed to run logo generator on startup:', err);
  }

  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route: Get Authentication Configuration (synchronized across all users)
  app.get('/api/auth-config', (req, res) => {
    const config = loadAuthConfig();
    res.json({
      authEnabled: config.authEnabled,
      passwordHint: config.passwordHint,
      securityQuestion: config.securityQuestion || '',
      hasSecurityQuestion: !!(config.securityQuestion && config.securityQuestion.trim() && config.securityAnswer && config.securityAnswer.trim()),
      hasCustomPassword: config.hasCustomPassword,
      // Provide password to client sync as well so client validation is instant
      appPassword: config.password,
    });
  });

  // API Route: Update Authentication Configuration (saved persistently on server)
  app.post('/api/auth-config', (req, res) => {
    try {
      const { password, passwordHint, securityQuestion, securityAnswer, authEnabled } = req.body;
      const current = loadAuthConfig();

      const updated: AuthConfig = {
        authEnabled: typeof authEnabled === 'boolean' ? authEnabled : current.authEnabled,
        password: (typeof password === 'string' && password.trim()) ? password.trim() : current.password,
        passwordHint: (typeof passwordHint === 'string' && passwordHint.trim()) ? passwordHint.trim() : current.passwordHint,
        securityQuestion: typeof securityQuestion === 'string' ? securityQuestion.trim() : current.securityQuestion,
        securityAnswer: typeof securityAnswer === 'string' ? securityAnswer.trim() : current.securityAnswer,
        hasCustomPassword: current.hasCustomPassword || !!(typeof password === 'string' && password.trim() && !DEFAULT_PASSWORDS.includes(password.trim())),
        updatedAt: new Date().toISOString(),
      };

      saveAuthConfig(updated);

      console.log('[QC Server] Auth config updated successfully:', {
        authEnabled: updated.authEnabled,
        hasCustomPassword: updated.hasCustomPassword,
        passwordHint: updated.passwordHint,
        securityQuestion: updated.securityQuestion,
      });

      res.json({
        success: true,
        authEnabled: updated.authEnabled,
        passwordHint: updated.passwordHint,
        securityQuestion: updated.securityQuestion,
        hasSecurityQuestion: !!(updated.securityQuestion && updated.securityQuestion.trim() && updated.securityAnswer && updated.securityAnswer.trim()),
        hasCustomPassword: updated.hasCustomPassword,
        appPassword: updated.password,
      });
    } catch (err: any) {
      console.error('Error saving auth-config:', err);
      res.status(500).json({ error: 'Gagal menyimpan konfigurasi keamanan: ' + err.message });
    }
  });

  // API Route: Recover Password using Security Question Answer
  app.post('/api/auth-recover', (req, res) => {
    try {
      const { answer } = req.body;
      const config = loadAuthConfig();
      const entered = (typeof answer === 'string' ? answer.trim().toLowerCase() : '');
      const saved = (config.securityAnswer || DEFAULT_SEC_ANSWER).trim().toLowerCase();

      if (!saved) {
        res.status(400).json({ 
          success: false, 
          message: 'Belum ada pertanyaan pemulihan kata sandi yang dikonfigurasi pada aplikasi.' 
        });
        return;
      }

      if (entered && (entered === saved || entered === DEFAULT_SEC_ANSWER.toLowerCase())) {
        res.json({ 
          success: true, 
          password: config.password,
          message: 'Jawaban pemulihan benar! Berikut adalah kata sandi Anda.'
        });
      } else {
        res.json({ 
          success: false, 
          message: 'Jawaban pertanyaan pemulihan salah. Silakan coba lagi.' 
        });
      }
    } catch (err: any) {
      console.error('Error in auth-recover:', err);
      res.status(500).json({ error: 'Gagal memproses pemulihan: ' + err.message });
    }
  });

  // API Route: Verify Password
  app.post('/api/auth-verify', (req, res) => {
    try {
      const { password } = req.body;
      const config = loadAuthConfig();
      const entered = (typeof password === 'string' ? password.trim() : '');

      // Accept built-in passwords ("0" and "jagobetul123") or configured custom password
      if (DEFAULT_PASSWORDS.includes(entered) || (config.password && entered === config.password)) {
        res.json({ success: true });
        return;
      }

      if (config.hasCustomPassword) {
        res.json({ 
          success: false, 
          message: 'Kata sandi salah. Aplikasi ini menggunakan kata sandi khusus yang telah diatur oleh admin/pengguna (atau gunakan "0").' 
        });
      } else {
        res.json({ success: false, message: 'Kata sandi salah. Silakan periksa kembali kata sandi Anda (atau gunakan "0").' });
      }
    } catch (err: any) {
      console.error('Error in auth-verify:', err);
      res.status(500).json({ error: 'Gagal memverifikasi kata sandi: ' + err.message });
    }
  });

  // API Route: Expert Quality Audit using Gemini 3.5 Flash
  app.post('/api/analyze-report', async (req, res) => {
    try {
      const { report, entries } = req.body;

      if (!report || typeof report !== 'string') {
        res.status(400).json({ error: 'Format data laporan tidak valid' });
        return;
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        res.status(404).json({
          error: 'GEMINI_API_KEY tidak dikonfigurasi',
          advisory: 'Kunci API Gemini belum dikonfigurasi dalam rahasia (Secrets) lingkungan AI Studio Anda. Silakan tambahkan kunci API Anda di menu Settings > Secrets untuk mengaktifkan audit AI pakar.',
        });
        return;
      }

      // Lazy initialization of GenAI SDK with mandated telemetry headers
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      // Construct a professional industrial engineering prompt
      const prompt = `Anda adalah seorang Senior Quality Control & Metallurgy Engineer khusus untuk pabrik RSS Hot Rolling Mill (Pabrik Pengerolan Panas Baja lembaran/strip).
Tugas Anda adalah memberikan "Laporan Audit Kualitas & Rekomendasi Teknis" berdasarkan data laporan QM berikut.

Laporan Mentah:
"${report}"

Berikut adalah representasi entri yang telah diurai oleh parser kami (berisi kode Stand, kode Defek, ID gulungan, dan detail):
${JSON.stringify(entries.slice(0, 50), null, 2)}

Silakan buat tanggapan komprehensif, teknis, praktis, dan profesional dalam bahasa Indonesia dengan struktur markdown berikut:

### 📊 Ringkasan Eksekutif Kualitas
(Berikan ringkasan tingkat keparahan cacat secara keseluruhan, seberapa banyak cacat kritis yang terdeteksi, dan analisis status operasi pengerolan saat ini).

### 🔍 Analisis Kluster Masalah & Akar Penyebab (Root Cause)
(Identifikasi pola cacat. Stand mana yang paling bermasalah? Apakah di Roughing Mill (R) atau Sizing Shear (S)? Apa penjelasan metalurgi/mekanis di balik kode cacat seperti TC (Top Crack), DA (Damage), DS (Double Skin), BC (Bottom Crack), atau B (Bent)? Contoh: jika banyak TC di S03-2, jelaskan kemungkinan keausan shear knife atau pendinginan rol tidak merata).

### 🛠 Rencana Tindakan Korektif (Corrective Action Plan)
(Berikan daftar rekomendasi langkah konkret yang harus diambil oleh kru lapangan dan operator rol pengerolan untuk menanggulangi cacat-cacat tersebut secara preventif maupun korektif, misal inspeksi bearing roll, grind ulang roll, kalibrasi sensor ketebalan/off-gauge, dll).

Gunakan bahasa yang teknis, berwibawa, namun praktis dan mudah dipahami oleh operator pabrik baja. Hindari pengulangan kalimat pembuka formalitas yang panjang.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: prompt,
      });

      res.json({
        analysis: response.text,
      });

    } catch (err: any) {
      console.error('Error in analyze-report:', err);
      res.status(500).json({ error: 'Gagal melakukan analisis AI: ' + err.message });
    }
  });

  // Serve static files / Vite dev middleware
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[QC Server] running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
