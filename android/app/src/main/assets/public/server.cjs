var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// server.ts
var import_express = __toESM(require("express"), 1);
var import_path = __toESM(require("path"), 1);
var import_fs = __toESM(require("fs"), 1);
var import_vite = require("vite");
var import_genai = require("@google/genai");
var AUTH_CONFIG_FILE = import_path.default.join(process.cwd(), "auth_config.json");
var DEFAULT_PASS = "jagobetul123";
var DEFAULT_PASSWORDS = ["jagobetul123", "0"];
var DEFAULT_HINT = "Hanya orang jago yang dapat membuka aplikasi jago ini";
var DEFAULT_SEC_QUESTION = "visca barca";
var DEFAULT_SEC_ANSWER = "visca catalunya";
function loadAuthConfig() {
  try {
    if (import_fs.default.existsSync(AUTH_CONFIG_FILE)) {
      const data = import_fs.default.readFileSync(AUTH_CONFIG_FILE, "utf-8");
      const parsed = JSON.parse(data);
      const isCustom = !!parsed.hasCustomPassword && !DEFAULT_PASSWORDS.includes(parsed.password);
      return {
        authEnabled: parsed.authEnabled === true,
        password: parsed.password || DEFAULT_PASS,
        passwordHint: parsed.passwordHint || DEFAULT_HINT,
        securityQuestion: parsed.securityQuestion || DEFAULT_SEC_QUESTION,
        securityAnswer: parsed.securityAnswer || DEFAULT_SEC_ANSWER,
        hasCustomPassword: isCustom,
        updatedAt: parsed.updatedAt
      };
    }
  } catch (err) {
    console.error("[QC Server] Error loading auth config:", err);
  }
  return {
    authEnabled: false,
    password: DEFAULT_PASS,
    passwordHint: DEFAULT_HINT,
    securityQuestion: DEFAULT_SEC_QUESTION,
    securityAnswer: DEFAULT_SEC_ANSWER,
    hasCustomPassword: false
  };
}
function saveAuthConfig(config) {
  try {
    import_fs.default.writeFileSync(AUTH_CONFIG_FILE, JSON.stringify(config, null, 2), "utf-8");
  } catch (err) {
    console.error("[QC Server] Error saving auth config:", err);
  }
}
async function startServer() {
  try {
    const { execSync } = await import("child_process");
    console.log("[QC Server] Regenerating logos and icons from source...");
    execSync("node generate-logos.js", { stdio: "inherit" });
  } catch (err) {
    console.error("[QC Server] Failed to run logo generator on startup:", err);
  }
  const app = (0, import_express.default)();
  const PORT = 3e3;
  app.use(import_express.default.json());
  app.get("/api/auth-config", (req, res) => {
    const config = loadAuthConfig();
    res.json({
      authEnabled: config.authEnabled,
      passwordHint: config.passwordHint,
      securityQuestion: config.securityQuestion || "",
      hasSecurityQuestion: !!(config.securityQuestion && config.securityQuestion.trim() && config.securityAnswer && config.securityAnswer.trim()),
      hasCustomPassword: config.hasCustomPassword,
      // Provide password to client sync as well so client validation is instant
      appPassword: config.password
    });
  });
  app.post("/api/auth-config", (req, res) => {
    try {
      const { password, passwordHint, securityQuestion, securityAnswer, authEnabled } = req.body;
      const current = loadAuthConfig();
      const updated = {
        authEnabled: typeof authEnabled === "boolean" ? authEnabled : current.authEnabled,
        password: typeof password === "string" && password.trim() ? password.trim() : current.password,
        passwordHint: typeof passwordHint === "string" && passwordHint.trim() ? passwordHint.trim() : current.passwordHint,
        securityQuestion: typeof securityQuestion === "string" ? securityQuestion.trim() : current.securityQuestion,
        securityAnswer: typeof securityAnswer === "string" ? securityAnswer.trim() : current.securityAnswer,
        hasCustomPassword: current.hasCustomPassword || !!(typeof password === "string" && password.trim() && !DEFAULT_PASSWORDS.includes(password.trim())),
        updatedAt: (/* @__PURE__ */ new Date()).toISOString()
      };
      saveAuthConfig(updated);
      console.log("[QC Server] Auth config updated successfully:", {
        authEnabled: updated.authEnabled,
        hasCustomPassword: updated.hasCustomPassword,
        passwordHint: updated.passwordHint,
        securityQuestion: updated.securityQuestion
      });
      res.json({
        success: true,
        authEnabled: updated.authEnabled,
        passwordHint: updated.passwordHint,
        securityQuestion: updated.securityQuestion,
        hasSecurityQuestion: !!(updated.securityQuestion && updated.securityQuestion.trim() && updated.securityAnswer && updated.securityAnswer.trim()),
        hasCustomPassword: updated.hasCustomPassword,
        appPassword: updated.password
      });
    } catch (err) {
      console.error("Error saving auth-config:", err);
      res.status(500).json({ error: "Gagal menyimpan konfigurasi keamanan: " + err.message });
    }
  });
  app.post("/api/auth-recover", (req, res) => {
    try {
      const { answer } = req.body;
      const config = loadAuthConfig();
      const entered = typeof answer === "string" ? answer.trim().toLowerCase() : "";
      const saved = (config.securityAnswer || DEFAULT_SEC_ANSWER).trim().toLowerCase();
      if (!saved) {
        res.status(400).json({
          success: false,
          message: "Belum ada pertanyaan pemulihan kata sandi yang dikonfigurasi pada aplikasi."
        });
        return;
      }
      if (entered && (entered === saved || entered === DEFAULT_SEC_ANSWER.toLowerCase())) {
        res.json({
          success: true,
          password: config.password,
          message: "Jawaban pemulihan benar! Berikut adalah kata sandi Anda."
        });
      } else {
        res.json({
          success: false,
          message: "Jawaban pertanyaan pemulihan salah. Silakan coba lagi."
        });
      }
    } catch (err) {
      console.error("Error in auth-recover:", err);
      res.status(500).json({ error: "Gagal memproses pemulihan: " + err.message });
    }
  });
  app.post("/api/auth-verify", (req, res) => {
    try {
      const { password } = req.body;
      const config = loadAuthConfig();
      const entered = typeof password === "string" ? password.trim() : "";
      if (DEFAULT_PASSWORDS.includes(entered) || config.password && entered === config.password) {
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
    } catch (err) {
      console.error("Error in auth-verify:", err);
      res.status(500).json({ error: "Gagal memverifikasi kata sandi: " + err.message });
    }
  });
  app.post("/api/analyze-report", async (req, res) => {
    try {
      const { report, entries } = req.body;
      if (!report || typeof report !== "string") {
        res.status(400).json({ error: "Format data laporan tidak valid" });
        return;
      }
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        res.status(404).json({
          error: "GEMINI_API_KEY tidak dikonfigurasi",
          advisory: "Kunci API Gemini belum dikonfigurasi dalam rahasia (Secrets) lingkungan AI Studio Anda. Silakan tambahkan kunci API Anda di menu Settings > Secrets untuk mengaktifkan audit AI pakar."
        });
        return;
      }
      const ai = new import_genai.GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build"
          }
        }
      });
      const prompt = `Anda adalah seorang Senior Quality Control & Metallurgy Engineer khusus untuk pabrik RSS Hot Rolling Mill (Pabrik Pengerolan Panas Baja lembaran/strip).
Tugas Anda adalah memberikan "Laporan Audit Kualitas & Rekomendasi Teknis" berdasarkan data laporan QM berikut.

Laporan Mentah:
"${report}"

Berikut adalah representasi entri yang telah diurai oleh parser kami (berisi kode Stand, kode Defek, ID gulungan, dan detail):
${JSON.stringify(entries.slice(0, 50), null, 2)}

Silakan buat tanggapan komprehensif, teknis, praktis, dan profesional dalam bahasa Indonesia dengan struktur markdown berikut:

### \u{1F4CA} Ringkasan Eksekutif Kualitas
(Berikan ringkasan tingkat keparahan cacat secara keseluruhan, seberapa banyak cacat kritis yang terdeteksi, dan analisis status operasi pengerolan saat ini).

### \u{1F50D} Analisis Kluster Masalah & Akar Penyebab (Root Cause)
(Identifikasi pola cacat. Stand mana yang paling bermasalah? Apakah di Roughing Mill (R) atau Sizing Shear (S)? Apa penjelasan metalurgi/mekanis di balik kode cacat seperti TC (Top Crack), DA (Damage), DS (Double Skin), BC (Bottom Crack), atau B (Bent)? Contoh: jika banyak TC di S03-2, jelaskan kemungkinan keausan shear knife atau pendinginan rol tidak merata).

### \u{1F6E0} Rencana Tindakan Korektif (Corrective Action Plan)
(Berikan daftar rekomendasi langkah konkret yang harus diambil oleh kru lapangan dan operator rol pengerolan untuk menanggulangi cacat-cacat tersebut secara preventif maupun korektif, misal inspeksi bearing roll, grind ulang roll, kalibrasi sensor ketebalan/off-gauge, dll).

Gunakan bahasa yang teknis, berwibawa, namun praktis dan mudah dipahami oleh operator pabrik baja. Hindari pengulangan kalimat pembuka formalitas yang panjang.`;
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt
      });
      res.json({
        analysis: response.text
      });
    } catch (err) {
      console.error("Error in analyze-report:", err);
      res.status(500).json({ error: "Gagal melakukan analisis AI: " + err.message });
    }
  });
  if (process.env.NODE_ENV !== "production") {
    const vite = await (0, import_vite.createServer)({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = import_path.default.join(process.cwd(), "dist");
    app.use(import_express.default.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(import_path.default.join(distPath, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[QC Server] running on http://0.0.0.0:${PORT}`);
  });
}
startServer();
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
//# sourceMappingURL=server.cjs.map
