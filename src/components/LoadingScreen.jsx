import React, { useState, useEffect } from 'react';
import { Shield, Terminal, Cpu } from 'lucide-react';
import bgImage from '../assets/loading-satellite-bg.png';

const BOOT_LOGS = [
  "Booting AeroRakshak AI Command Core...",
  "Linking INSAT-3D Sounder Telemetry Feed...",
  "Syncing Sentinel-5P TROPOMI Multi-Pollutants...",
  "Calibrating CPCB Ground-Station Array...",
  "Loading MODIS / VIIRS Active Fire Pixels...",
  "Initializing Gaussian Plume Dispersion Simulator...",
  "Spatial-Temporal CNN-LSTM Model Synchronized.",
  "Mission Control Console Ready."
];

const LoadingScreen = ({ onComplete }) => {
  const [logs, setLogs] = useState([]);
  const [progress, setProgress] = useState(0);
  const [fadeAway, setFadeAway] = useState(false);

  useEffect(() => {
    // Print logs sequentially
    let currentLogIndex = 0;
    const logInterval = setInterval(() => {
      if (currentLogIndex < BOOT_LOGS.length) {
        setLogs((prev) => [...prev, BOOT_LOGS[currentLogIndex]]);
        setProgress((prev) => Math.min(100, Math.floor(((currentLogIndex + 1) / BOOT_LOGS.length) * 100)));
        currentLogIndex++;
      } else {
        clearInterval(logInterval);
        // Fade out slightly after the last log prints
        setTimeout(() => {
          setFadeAway(true);
          // Complete loading state after fade transition finishes
          setTimeout(() => {
            onComplete();
          }, 800);
        }, 600);
      }
    }, 400);

    return () => clearInterval(logInterval);
  }, [onComplete]);

  return (
    <div className={`loading-container ${fadeAway ? 'fade-out' : ''}`}>
      {/* Background Image with Dark HUD overlay */}
      <div 
        className="loading-bg" 
        style={{ backgroundImage: `url(${bgImage})` }}
      />
      <div className="loading-overlay" />

      {/* Cyber Grid Background */}
      <div className="loading-grid-overlay" />

      {/* Animated Satellite Scanning Beam */}
      <div className="scanning-beam-overlay" />

      {/* Loading HUD Panel */}
      <div className="loading-hud-panel">
        <div className="loading-header">
          <div className="loading-logo-box">
            <Shield size={40} className="loading-shield-icon" />
            <div>
              <h1 className="loading-title">AERORAKSHAK AI</h1>
              <span className="loading-subtitle">SATELLITE AIR INTELLIGENCE COMMAND</span>
            </div>
          </div>
          <div className="loading-status-badge">
            <Cpu size={14} className="animate-spin text-cyan" />
            <span className="font-mono">BOOTING ENGINE v3.4</span>
          </div>
        </div>

        {/* Console Terminal */}
        <div className="loading-terminal font-mono">
          <div className="terminal-header">
            <Terminal size={14} />
            <span>SECURE SYSTEM LOG</span>
          </div>
          <div className="terminal-body">
            {logs.map((log, index) => (
              <div key={index} className="terminal-log-line">
                <span className="terminal-prompt">SYSTEM@ISRO_NET:~$</span>
                <span className={index === BOOT_LOGS.length - 1 ? "text-success font-bold" : "text-cyan"}>
                  {log}
                </span>
              </div>
            ))}
            {logs.length < BOOT_LOGS.length && (
              <div className="terminal-log-line">
                <span className="terminal-prompt">SYSTEM@ISRO_NET:~$</span>
                <span className="terminal-cursor">█</span>
              </div>
            )}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="loading-progress-container">
          <div className="progress-bar-label font-mono">
            <span>SECURE LINK CALIBRATION</span>
            <span>{progress}%</span>
          </div>
          <div className="progress-bar-track">
            <div className="progress-bar-fill" style={{ width: `${progress}%` }} />
          </div>
        </div>
      </div>

      {/* Bottom Mission Clearance Notice */}
      <div className="loading-clearance font-mono">
        <span>AUTHENTICATION CLEARANCE LEVEL 4: SATELLITE COMMAND ONLY</span>
        <span>COSMIC SPATIAL SURVEY AREA: NORTH INDIA / IGP COORDINATES</span>
      </div>
    </div>
  );
};

export default LoadingScreen;
