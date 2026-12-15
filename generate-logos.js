/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

const SOURCE_IMAGE = 'src/assets/images/autocheck_pro_matching_font_logo_1784211008819.jpg';
const PUBLIC_DIR = 'public';
const DIST_DIR = 'dist';

function generate() {
  console.log('[Logo Generator] Starting icon generation process...');

  if (!fs.existsSync(SOURCE_IMAGE)) {
    console.error(`[Logo Generator] ERROR: Source image not found at ${SOURCE_IMAGE}`);
    process.exit(1);
  }

  // Ensure directories exist
  if (!fs.existsSync(PUBLIC_DIR)) {
    fs.mkdirSync(PUBLIC_DIR, { recursive: true });
  }

  const targets = [
    {
      name: 'app_logo.jpg',
      cmd: `convert "${SOURCE_IMAGE}" -resize 1004x1004 -background white -gravity center -extent 1024x1024 "${path.join(PUBLIC_DIR, 'app_logo.jpg')}"`
    },
    {
      name: 'app_logo.png',
      cmd: `convert "${SOURCE_IMAGE}" -resize 1004x1004 -background white -gravity center -extent 1024x1024 "${path.join(PUBLIC_DIR, 'app_logo.png')}"`
    },
    {
      name: 'app_logo_512.png',
      cmd: `convert "${SOURCE_IMAGE}" -resize 502x502 -background white -gravity center -extent 512x512 "${path.join(PUBLIC_DIR, 'app_logo_512.png')}"`
    },
    {
      name: 'app_logo_maskable_512.png',
      cmd: `convert "${SOURCE_IMAGE}" -resize 400x400 -background white -gravity center -extent 512x512 "${path.join(PUBLIC_DIR, 'app_logo_maskable_512.png')}"`
    },
    {
      name: 'app_logo_192.png',
      cmd: `convert "${SOURCE_IMAGE}" -resize 188x188 -background white -gravity center -extent 192x192 "${path.join(PUBLIC_DIR, 'app_logo_192.png')}"`
    },
    {
      name: 'apple-touch-icon.png',
      cmd: `convert "${SOURCE_IMAGE}" -resize 152x152 -background white -gravity center -extent 180x180 "${path.join(PUBLIC_DIR, 'apple-touch-icon.png')}"`
    },
    {
      name: 'favicon.png',
      cmd: `convert "${SOURCE_IMAGE}" -resize 32x32 -background white -gravity center -extent 32x32 "${path.join(PUBLIC_DIR, 'favicon.png')}"`
    }
  ];

  for (const t of targets) {
    try {
      console.log(`[Logo Generator] Generating ${t.name}...`);
      execSync(t.cmd, { stdio: 'inherit' });
    } catch (err) {
      console.error(`[Logo Generator] Failed to generate ${t.name}:`, err);
    }
  }

  // Copy to dist if dist exists
  if (fs.existsSync(DIST_DIR)) {
    console.log('[Logo Generator] dist/ folder detected. Syncing icons to dist...');
    for (const t of targets) {
      const srcPath = path.join(PUBLIC_DIR, t.name);
      const destPath = path.join(DIST_DIR, t.name);
      if (fs.existsSync(srcPath)) {
        try {
          fs.copyFileSync(srcPath, destPath);
          console.log(`[Logo Generator] Copied ${t.name} to dist/`);
        } catch (err) {
          console.error(`[Logo Generator] Failed to copy ${t.name} to dist/`, err);
        }
      }
    }
  }

  // Sync Android launcher icons if Capacitor android project exists
  const androidResDir = path.join('android', 'app', 'src', 'main', 'res');
  if (fs.existsSync(androidResDir)) {
    const densities = [
      { dir: 'mipmap-mdpi', launcher: 48, fg: 108, fgInner: 72 },
      { dir: 'mipmap-hdpi', launcher: 72, fg: 162, fgInner: 108 },
      { dir: 'mipmap-xhdpi', launcher: 96, fg: 216, fgInner: 144 },
      { dir: 'mipmap-xxhdpi', launcher: 144, fg: 324, fgInner: 216 },
      { dir: 'mipmap-xxxhdpi', launcher: 192, fg: 432, fgInner: 288 },
    ];
    for (const d of densities) {
      const targetDir = path.join(androidResDir, d.dir);
      if (!fs.existsSync(targetDir)) continue;
      try {
        execSync(`convert "${SOURCE_IMAGE}" -resize ${d.launcher}x${d.launcher} -background white -gravity center -extent ${d.launcher}x${d.launcher} "${path.join(targetDir, 'ic_launcher.png')}"`, { stdio: 'inherit' });
        execSync(`convert "${SOURCE_IMAGE}" -resize ${d.launcher}x${d.launcher} -background white -gravity center -extent ${d.launcher}x${d.launcher} "${path.join(targetDir, 'ic_launcher_round.png')}"`, { stdio: 'inherit' });
        execSync(`convert "${SOURCE_IMAGE}" -resize ${d.fgInner}x${d.fgInner} -background white -gravity center -extent ${d.fg}x${d.fg} "${path.join(targetDir, 'ic_launcher_foreground.png')}"`, { stdio: 'inherit' });
      } catch (err) {
        console.error(`[Logo Generator] Failed to generate Android icons for ${d.dir}:`, err);
      }
    }
  }

  console.log('[Logo Generator] Generation process completed successfully!');
}

generate();
