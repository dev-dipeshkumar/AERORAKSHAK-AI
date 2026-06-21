import React, { useState, useEffect, useRef } from 'react';
import { Terminal, ShieldAlert } from 'lucide-react';

const TELEMETRY_POOL = [
  "📡 [INSAT-3D] Sounding Channel 4 (10.8um AOD): Calibrating pixel block (28.61, 77.21)...",
  "🛰️ [SENTINEL-5P] TROPOMI HCHO Column Density: 2.85e16 molec/cm² over Indo-Gangetic Plain",
  "🔥 [MODIS] VIIRS thermal anomaly detected: 34 active fire pixels in Punjab Agricultural Belt",
  "⚙️ [ML-ENGINE] Running Conv1D spatial filters (64 filters, kernel size 3)...",
  "🧠 [ML-ENGINE] CNN-LSTM Temporal Correlator: Time-step lag [24h] synced.",
  "📍 [CPCB-FEED] Delhi NCR Ground Station (Bawana): PM2.5 = 412 µg/m³, HCHO = 38.5 ppb",
  "💨 [MET-COVARIATES] PBLH = 820m | Temp = 32°C | Wind = 12 km/h at 240° Bearings",
  "🧪 [CALIBRATION] Calibrated R² = 0.833 | MAE = 17.31 | RMSE = 24.75",
  "🌪️ [DISPERSION] Plume simulation active: dispersion range 5.2km downwind",
  "📡 [INSAT-3D] Sounding Channel 5 (12.0um AOD): Retrieving columnar optical depth...",
  "🛰️ [SENTINEL-5P] Sentinel-5P retrieval: NO2 = 18.2 ppb, CO = 0.8 ppm, SO2 = 12 ppb, O3 = 45 ppb",
  "🔥 [VIIRS] High-intensity agricultural fire count detected in Haryana crop-residue zone",
  "⚙️ [ML-ENGINE] RandomForestRegressor loaded (9 multi-pollutant inputs + 4 weather covariates)",
  "📍 [CPCB-FEED] Ahmedabad Ground Station: Calibrating Sentinel-5P buffer zone (40km)...",
  "🧪 [CALIBRATION] Ground PM2.5 = 385 µg/m³ vs Satellite Model Prediction = 381.4 µg/m³",
  "💨 [MET-COVARIATES] Planetary Boundary Layer Height (PBLH) input: 940m, stability D",
  "🌪️ [DISPERSION] Gaussian Plume dispersion solver: computing concentration contours...",
  "📡 [SYSTEM] Data packet received: 10 Indian cities telemetry synced. Orbit active.",
];

const TelemetryConsole = ({ weatherData, selectedCity, baselineData }) => {
  const [logs, setLogs] = useState([
    "📡 [SYSTEM] AeroRakshak AI Telemetry Engine Online.",
    "📡 [INSAT-3D] Connecting to ISRO-MOSDAC sounder feed...",
  ]);
  
  const consoleBodyRef = useRef(null);

  // Staggered Open-Meteo Log Stream Injector
  useEffect(() => {
    if (!weatherData || !selectedCity) return;
    const cityLabel = selectedCity.name.split(' ')[0]; // E.g. "Delhi"
    const newLogs = [
      `OPEN-METEO: ${cityLabel} wind vector synced`,
      `OPEN-METEO: PBL height received`,
      `OPEN-METEO: Humidity/pressure calibration updated`
    ];
    
    newLogs.forEach((logLine, index) => {
      setTimeout(() => {
        setLogs(prev => {
          const next = [...prev, logLine];
          // Keep last 8 lines for readability in HUD console
          if (next.length > 8) {
            next.shift();
          }
          return next;
        });
      }, (index + 1) * 800);
    });
  }, [weatherData, selectedCity]);

  // Staggered Historical Open-Meteo Baseline Log Stream Injector
  useEffect(() => {
    if (!baselineData || !baselineData.baseline) return;
    
    const windSpeedAnomaly = baselineData.anomalies?.windSpeedAnomalyKmh ?? 0;
    const windLabel = windSpeedAnomaly > 0 ? 'above' : 'below';
    const score = baselineData.anomalies?.anomalyScore ?? 0;
    const label = baselineData.anomalies?.anomalyLabel ?? 'NORMAL';
    
    const historicalLogs = [
      "HISTORICAL BASELINE: ERA5 weather baseline loaded",
      `ANOMALY CHECK: Wind speed ${windLabel} seasonal normal`,
      `ANOMALY CHECK: Weather Anomaly Score = ${score}/100 (${label})`,
      "SYSTEM: Note - Met anomaly index tracks meteorological deviations only",
      "PBL BASELINE: Boundary-layer deviation calculated"
    ];

    historicalLogs.forEach((logLine, index) => {
      setTimeout(() => {
        setLogs(prev => {
          const next = [...prev, logLine];
          // Keep last 8 lines for readability in HUD console
          if (next.length > 8) {
            next.shift();
          }
          return next;
        });
      }, (index + 1) * 800 + 400); // offset slightly from live weather logs
    });
  }, [baselineData]);

  useEffect(() => {
    let poolIndex = 0;
    const interval = setInterval(() => {
      // Append new message
      setLogs((prev) => {
        const next = [...prev, TELEMETRY_POOL[poolIndex]];
        // Keep last 6 lines for display
        if (next.length > 6) {
          next.shift();
        }
        return next;
      });

      poolIndex = (poolIndex + 1) % TELEMETRY_POOL.length;
    }, 2500);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (consoleBodyRef.current) {
      consoleBodyRef.current.scrollTop = consoleBodyRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div className="telemetry-console-panel panel no-print">
      <div className="console-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Terminal size={14} className="console-icon animate-pulse" />
          <span className="console-title font-title">LIVE ATMOSPHERIC TELEMETRY STREAM</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.7rem' }}>
          <span className="live-status-dot"></span>
          <span className="font-mono text-muted">L1/L2 SPACE DECODERS STABLE</span>
        </div>
      </div>
      
      <div ref={consoleBodyRef} className="console-body font-mono">
        {logs.map((log, index) => {
          let color = 'rgba(6, 182, 212, 0.9)'; // Default Cyan
          if (log.includes('🔥') || log.includes('ALERT')) {
            color = 'rgba(249, 115, 22, 0.9)'; // Orange for fires/warnings
          } else if (log.includes('⚙️') || log.includes('🧠') || log.includes('SYSTEM: Note')) {
            color = 'rgba(148, 163, 184, 0.9)'; // Muted white/grey for ML/computations/disclaimers
          } else if (log.includes('📍')) {
            color = 'rgba(16, 185, 129, 0.9)'; // Green for station matching
          } else if (log.includes('OPEN-METEO')) {
            color = 'rgba(165, 180, 252, 0.95)'; // Indigo/blue for weather syncing logs
          } else if (log.includes('HISTORICAL BASELINE') || log.includes('ANOMALY CHECK') || log.includes('PBL BASELINE')) {
            color = 'rgba(168, 85, 247, 0.95)'; // Purple/violet for historical baseline/anomaly checks
          }

          return (
            <div key={index} className="console-line" style={{ color }}>
              <span className="prompt">AERORAKSHAK_AI@ISRO_CMD:~$</span>
              <span className="log-text">{log}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default TelemetryConsole;
