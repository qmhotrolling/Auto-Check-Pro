# Panduan Membuat File Android (.apk) — Auto Check Pro - QM-RSS

Proyek ini sudah dilengkapi konfigurasi **PWA** dan **Capacitor Android** (`capacitor.config.ts`, `@capacitor/android`, serta GitHub Actions workflow `.github/workflows/build-android-apk.yml`).

Pilih salah satu dari 3 cara berikut sesuai perangkat yang Anda miliki:

---

## Cara 1: Build `.apk` Otomatis di Cloud (GitHub Actions — Tanpa Android Studio)
1. Unduh atau push seluruh kode proyek ini ke repositori GitHub Anda (branch `main`).
2. Buka tab **Actions** di GitHub Anda, lalu pilih workflow **Build Android APK** (atau jalankan lewat tombol **Run workflow**).
3. Setelah selesai (~3–5 menit), buka hasil run tersebut dan unduh artifact **`Auto-Check-Pro-QM-RSS-debug-apk`**.
4. Ekstrak file zip tersebut untuk mendapatkan `app-debug.apk`, lalu kirim ke HP Android Anda dan install.

---

## Cara 2: Build `.apk` di Komputer Lokal (Android Studio)
Pastikan komputer Anda sudah terpasang **Node.js 20/22+** dan **Android Studio** (dengan Android SDK & JDK 21). Folder `android/` sudah disiapkan di proyek ini, sehingga Anda cukup menjalankan:
```bash
npm install
npm run android:sync
npx cap open android
```
Di Android Studio: klik menu **Build → Build Bundle(s) / APK(s) → Build APK(s)**, lalu ambil file `.apk` di `android/app/build/outputs/apk/debug/app-debug.apk`.

---

## Cara 3: Build `.apk` Lewat PWABuilder (Dari URL Web)
1. Deploy aplikasi ini terlebih dahulu agar memiliki URL HTTPS publik (misal URL Shared App).
2. Buka **https://www.pwabuilder.com/**, masukkan URL aplikasi Anda, lalu klik **Package for stores → Android → Generate Package** untuk mengunduh file `.apk`.
