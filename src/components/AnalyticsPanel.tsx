/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import { Activity, AlertTriangle, Layers, MapPin, Gauge } from 'lucide-react';
import { ParsedEntry } from '../utils/parser';

interface AnalyticsPanelProps {
  entries: ParsedEntry[];
}

export default function AnalyticsPanel({ entries }: AnalyticsPanelProps) {
  // 1. Filter for valid, standard entries (ignore invalid or system entries like shift headers)
  const validEntries = useMemo(() => {
    return entries.filter(e => e.isValid && !e.isSystemCode && e.parsedData);
  }, [entries]);

  // 2. Aggregate stands
  const standData = useMemo(() => {
    const counts: Record<string, number> = {};
    validEntries.forEach((e) => {
      const stand = e.parsedData?.stand || 'Unknown';
      counts[stand] = (counts[stand] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8); // Top 8 stands
  }, [validEntries]);

  // 3. Aggregate defect codes
  const defectData = useMemo(() => {
    const counts: Record<string, number> = {};
    validEntries.forEach((e) => {
      const defect = e.parsedData?.defect || 'Unknown';
      counts[defect] = (counts[defect] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  }, [validEntries]);

  // 4. Group by new Edge and Surface location codes
  const locationStats = useMemo(() => {
    let edgeCount = 0;
    let surfaceCount = 0;
    
    // Edge details
    const edgeLocs = { OS: 0, DS: 0, B: 0 };
    // Surface sides
    const surfaceSides = {
      Top: 0,     // TA, TC, TD, TO
      Bottom: 0,  // BA, BC, BD, BO
      Double: 0,  // DA, DC, DD, DO
    };
    // Surface horizontal sections
    const surfaceSections = {
      Center: 0, // DC, TC, BC
      DS: 0,     // DD, TD, BD
      OS: 0,     // DO, TO, BO
      All: 0,    // DA, TA, BA
    };

    validEntries.forEach((e) => {
      const data = e.parsedData;
      if (!data) return;

      if (data.isEdgeDefect) {
        edgeCount++;
        const code = data.locationCode;
        if (code in edgeLocs) {
          edgeLocs[code as keyof typeof edgeLocs]++;
        }
      } else {
        surfaceCount++;
        const code = data.locationCode;
        
        // Top vs Bottom vs Double
        if (['TA', 'TC', 'TD', 'TO'].includes(code)) {
          surfaceSides.Top++;
        } else if (['BA', 'BC', 'BD', 'BO'].includes(code)) {
          surfaceSides.Bottom++;
        } else if (['DA', 'DC', 'DD', 'DO', 'DB'].includes(code)) {
          surfaceSides.Double++;
        }

        // Center vs DS vs OS vs All
        if (['DC', 'TC', 'BC'].includes(code)) {
          surfaceSections.Center++;
        } else if (['DD', 'TD', 'BD'].includes(code)) {
          surfaceSections.DS++;
        } else if (['DO', 'TO', 'BO'].includes(code)) {
          surfaceSections.OS++;
        } else if (['DA', 'TA', 'BA', 'DB'].includes(code)) {
          surfaceSections.All++;
        }
      }
    });

    return {
      edgeCount,
      surfaceCount,
      edgeLocs,
      surfaceSides,
      surfaceSections
    };
  }, [validEntries]);

  // 5. Severity distribution using explicit levels with fallback
  const severityStats = useMemo(() => {
    let severe = 0; // H
    let serious = 0; // S
    let medium = 0; // M
    let light = 0; // L

    validEntries.forEach((e) => {
      const data = e.parsedData;
      if (!data) return;

      if (data.severityLevel) {
        if (data.severityLevel === 'H') severe++;
        else if (data.severityLevel === 'S') serious++;
        else if (data.severityLevel === 'M') medium++;
        else if (data.severityLevel === 'L') light++;
      } else {
        // Fallback to older dimension-based evaluation
        const crackStr = data.crackSize || '';
        const len = data.length || 0;
        const crackVal = crackStr.match(/\d+/);
        const kVal = crackVal ? parseInt(crackVal[0]) : 0;

        if (kVal > 0) {
          if (kVal <= 10) light++;
          else if (kVal <= 20) medium++;
          else severe++;
        } else if (len > 0) {
          if (len <= 0.5) light++;
          else if (len <= 1.5) medium++;
          else severe++;
        }
      }
    });

    const total = severe + serious + medium + light;
    return { severe, serious, medium, light, total };
  }, [validEntries]);

  if (validEntries.length === 0) {
    return (
      <div className="bg-white border border-slate-300 rounded p-8 text-center" id="analytics-panel-empty">
        <Activity className="h-8 w-8 text-slate-400 mx-auto mb-3" />
        <h3 className="text-sm font-semibold text-slate-900">Tidak ada data visualisasi</h3>
        <p className="text-xs text-slate-600 mt-1 max-w-sm mx-auto leading-relaxed">
          Silakan masukkan teks laporan Quality Management yang valid pada kolom di atas untuk menampilkan statistik analitik real-time.
        </p>
      </div>
    );
  }

  // Max count for chart scaling
  const maxStandCount = standData.length > 0 ? Math.max(...standData.map(d => d.count)) : 1;
  const maxDefectCount = defectData.length > 0 ? Math.max(...defectData.map(d => d.count)) : 1;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4" id="analytics-panel-grid">
      
      {/* 1. Bar Chart: Defect frequency per stand */}
      <div className="bg-white border border-slate-300 rounded p-4 md:p-5 flex flex-col justify-between shadow-xs">
        <div>
          <h3 className="text-xs font-semibold text-slate-800 uppercase tracking-wider flex items-center gap-1.5 mb-1">
            <Layers className="h-3.5 w-3.5 text-slate-700" />
            Frekuensi per Kode Cacat
          </h3>
          <p className="text-xs text-slate-500 mb-4">Grafik 8 Kode Cacat dengan kemunculan tertinggi.</p>
        </div>

        <div className="space-y-2.5 mt-2">
          {standData.map((d) => {
            const percent = (d.count / maxStandCount) * 100;
            return (
              <div key={d.name} className="space-y-1">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-mono font-bold text-slate-900">{d.name}</span>
                  <span className="font-semibold text-slate-600">{d.count} kali</span>
                </div>
                <div className="w-full bg-slate-100 rounded h-2 overflow-hidden border border-slate-200">
                  <div 
                    className="bg-slate-800 h-full rounded transition-all duration-500" 
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Bar Chart: Defect Types */}
      <div className="bg-white border border-slate-300 rounded p-4 md:p-5 flex flex-col justify-between shadow-xs">
        <div>
          <h3 className="text-xs font-semibold text-slate-800 uppercase tracking-wider flex items-center gap-1.5 mb-1">
            <AlertTriangle className="h-3.5 w-3.5 text-amber-700" />
            Penyebaran Kode Lokasi
          </h3>
          <p className="text-xs text-slate-500 mb-4">Distribusi kode lokasi yang tercantum dalam laporan.</p>
        </div>

        <div className="space-y-2.5 mt-2">
          {defectData.slice(0, 8).map((d) => {
            const percent = (d.count / maxDefectCount) * 100;
            return (
              <div key={d.name} className="space-y-1">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-mono font-bold text-amber-900 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">{d.name}</span>
                  <span className="font-semibold text-slate-600">{d.count} kali</span>
                </div>
                <div className="w-full bg-slate-100 rounded h-2 overflow-hidden border border-slate-200">
                  <div 
                    className="bg-amber-600 h-full rounded transition-all duration-500" 
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Strip Map: Defect location heatmap */}
      <div className="bg-white border border-slate-300 rounded p-4 md:p-5 md:col-span-1 flex flex-col justify-between shadow-xs">
        <div>
          <h3 className="text-xs font-semibold text-slate-800 uppercase tracking-wider flex items-center gap-1.5 mb-1">
            <MapPin className="h-3.5 w-3.5 text-green-700" />
            Distribusi Lokasi Cacat pada Strip
          </h3>
          <p className="text-xs text-slate-500 mb-4">Lokasi kemunculan defek pada bagian tepi (OS/DS) dan permukaan (Atas/Bawah).</p>
        </div>

        {/* Visual Strip 2D Representation */}
        <div className="mt-4 space-y-4">
          <div className="text-xs font-semibold text-slate-800 flex items-center justify-between">
            <span>Peta Distribusi Lokasi Cacat Strip</span>
            <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded border border-slate-300 font-mono">
              Total: {validEntries.length} Cacat
            </span>
          </div>

          <div className="relative border border-slate-300 bg-slate-50 rounded p-4 overflow-hidden shadow-xs flex flex-col gap-3">
            {/* Operator Side Edge */}
            <div className="flex items-center justify-between text-[11px] border-b border-dashed border-slate-200 pb-1.5">
              <span className="flex items-center gap-1.5 font-medium text-rose-700">
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                Sisi Operator (Tepi OS)
              </span>
              <span className="font-mono font-bold text-slate-900 bg-white border border-slate-200 px-1.5 py-0.5 rounded">
                {locationStats.edgeLocs.OS} kali
              </span>
            </div>

            {/* Surface Plat */}
            <div className="bg-slate-200/65 rounded border border-slate-300 p-3 relative flex flex-col gap-2">
              <div className="absolute top-1 right-2 text-[8px] font-mono text-slate-500 font-bold uppercase tracking-wider">Permukaan Pelat</div>
              
              {/* Surface Sides (Top / Bottom / Double) */}
              <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
                <div className="bg-indigo-50 border border-indigo-200 rounded p-1.5">
                  <div className="text-indigo-800 font-semibold">Hanya Atas (T)</div>
                  <div className="font-mono font-bold text-slate-950 mt-1">{locationStats.surfaceSides.Top}</div>
                </div>
                <div className="bg-purple-50 border border-purple-200 rounded p-1.5">
                  <div className="text-purple-800 font-semibold">Hanya Bawah (B)</div>
                  <div className="font-mono font-bold text-slate-950 mt-1">{locationStats.surfaceSides.Bottom}</div>
                </div>
                <div className="bg-sky-50 border border-sky-200 rounded p-1.5">
                  <div className="text-sky-800 font-semibold">Atas & Bawah (D)</div>
                  <div className="font-mono font-bold text-slate-950 mt-1">{locationStats.surfaceSides.Double}</div>
                </div>
              </div>

              {/* Surface Horizontal Sections */}
              <div className="grid grid-cols-3 gap-2 text-center text-[10px] mt-1 border-t border-slate-300/60 pt-2 text-slate-700">
                <div>
                  <div className="font-medium text-slate-600">Bagian OS</div>
                  <div className="font-mono font-bold text-slate-900 mt-0.5">{locationStats.surfaceSections.OS}</div>
                </div>
                <div className="border-x border-slate-300/60">
                  <div className="font-medium text-slate-600">Bagian Tengah</div>
                  <div className="font-mono font-bold text-slate-900 mt-0.5">{locationStats.surfaceSections.Center}</div>
                </div>
                <div>
                  <div className="font-medium text-slate-600">Bagian DS</div>
                  <div className="font-mono font-bold text-slate-900 mt-0.5">{locationStats.surfaceSections.DS}</div>
                </div>
              </div>
            </div>

            {/* Drive Side Edge */}
            <div className="flex items-center justify-between text-[11px] border-t border-dashed border-slate-200 pt-1.5">
              <span className="flex items-center gap-1.5 font-medium text-rose-700">
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                Sisi Drive (Tepi DS)
              </span>
              <span className="font-mono font-bold text-slate-900 bg-white border border-slate-200 px-1.5 py-0.5 rounded">
                {locationStats.edgeLocs.DS} kali
              </span>
            </div>
          </div>

          {/* Edge classification highlights */}
          <div className="grid grid-cols-2 gap-2 text-center text-xs font-semibold">
            <div className="bg-indigo-50 border border-indigo-100 p-2 rounded flex flex-col justify-center">
              <span className="text-indigo-800">Cacat Permukaan</span>
              <span className="font-mono text-slate-950 font-bold text-base mt-0.5">{locationStats.surfaceCount}</span>
              <span className="text-[9px] text-slate-500 font-normal mt-0.5">({((locationStats.surfaceCount / validEntries.length) * 100).toFixed(0)}%)</span>
            </div>
            <div className="bg-rose-50 border border-rose-100 p-2 rounded flex flex-col justify-center">
              <span className="text-rose-800">Cacat Tepi (Edge)</span>
              <span className="font-mono text-slate-950 font-bold text-base mt-0.5">{locationStats.edgeCount}</span>
              <span className="text-[9px] text-slate-500 font-normal mt-0.5">({((locationStats.edgeCount / validEntries.length) * 100).toFixed(0)}% termasuk {locationStats.edgeLocs.B} Kedua Sisi)</span>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Severity Analyzer */}
      <div className="bg-white border border-slate-300 rounded p-4 md:p-5 md:col-span-1 flex flex-col justify-between shadow-xs">
        <div>
          <h3 className="text-xs font-semibold text-slate-800 uppercase tracking-wider flex items-center gap-1.5 mb-1">
            <Gauge className="h-3.5 w-3.5 text-red-700" />
            Analisis Keparahan Defek (Severity)
          </h3>
          <p className="text-xs text-slate-500 mb-4">Pengelompokan tingkat keparahan berdasarkan kode klasifikasi (L/M/S/H) spesifik.</p>
        </div>

        <div className="mt-2 space-y-3">
          {severityStats.total > 0 ? (
            <div className="space-y-4">
              <div className="w-full bg-slate-100 rounded h-4 overflow-hidden flex border border-slate-200">
                <div 
                  className="bg-emerald-600 h-full transition-all duration-500" 
                  style={{ width: `${(severityStats.light / severityStats.total) * 100}%` }}
                  title={`Ringan (L): ${severityStats.light}`}
                />
                <div 
                  className="bg-amber-500 h-full transition-all duration-500" 
                  style={{ width: `${(severityStats.medium / severityStats.total) * 100}%` }}
                  title={`Sedang (M): ${severityStats.medium}`}
                />
                <div 
                  className="bg-orange-500 h-full transition-all duration-500" 
                  style={{ width: `${(severityStats.serious / severityStats.total) * 100}%` }}
                  title={`Serius (S): ${severityStats.serious}`}
                />
                <div 
                  className="bg-rose-600 h-full transition-all duration-500" 
                  style={{ width: `${(severityStats.severe / severityStats.total) * 100}%` }}
                  title={`Parah (H): ${severityStats.severe}`}
                />
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between p-1.5 border border-slate-200 bg-green-50/50 rounded text-slate-800">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 bg-emerald-600 rounded-full" />
                    <span className="font-medium text-slate-700">Tingkat Ringan (Light - L)</span>
                  </div>
                  <span className="font-mono font-bold text-slate-900">{severityStats.light} cacat ({((severityStats.light / severityStats.total) * 100).toFixed(0)}%)</span>
                </div>

                <div className="flex items-center justify-between p-1.5 border border-slate-200 bg-amber-50/50 rounded text-slate-800">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 bg-amber-500 rounded-full" />
                    <span className="font-medium text-slate-700">Tingkat Sedang (Medium - M)</span>
                  </div>
                  <span className="font-mono font-bold text-slate-900">{severityStats.medium} cacat ({((severityStats.medium / severityStats.total) * 100).toFixed(0)}%)</span>
                </div>

                <div className="flex items-center justify-between p-1.5 border border-slate-200 bg-orange-50/50 rounded text-slate-800">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 bg-orange-500 rounded-full" />
                    <span className="font-medium text-slate-700">Tingkat Serius (Serious - S)</span>
                  </div>
                  <span className="font-mono font-bold text-slate-900">{severityStats.serious} cacat ({((severityStats.serious / severityStats.total) * 100).toFixed(0)}%)</span>
                </div>

                <div className="flex items-center justify-between p-1.5 border border-slate-200 bg-red-50/50 rounded text-slate-800">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 bg-rose-600 rounded-full" />
                    <span className="font-medium text-slate-700">Tingkat Parah (Severe - H)</span>
                  </div>
                  <span className="font-mono font-bold text-slate-900">{severityStats.severe} cacat ({((severityStats.severe / severityStats.total) * 100).toFixed(0)}%)</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="py-6 text-center text-xs text-slate-500">
              Tidak ada data keparahan spesifik untuk dikelompokkan.
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
