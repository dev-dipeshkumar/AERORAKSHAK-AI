import React from 'react';
import { Globe, Flame, Shield, Wind, Compass, Radio } from 'lucide-react';
import fireThumb from '../assets/command-map-reference.png'; // Use a snippet/thumb of our reference map

const LeftIntelligenceRail = ({ selectedCity, weatherData, error }) => {
  // Fallback default city metrics if none selected
  const city = selectedCity || {
    name: "Delhi NCR",
    aqi: 412,
    hcho: "38.5",
    pm25: 238,
    confidence: 94,
    windSpeed: 5.0,
    windDirection: 240,
    fireCount: 34
  };

  // Helper to map degrees to wind direction label
  const getWindDirectionLabel = (deg) => {
    const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
    const index = Math.round(deg / 22.5) % 16;
    return directions[index];
  };

  // Extract metrics safely
  const aqi = city.aqi || 350;
  const hcho = city.hcho || "32.0";
  const pm25 = city.pm25 || Math.round(aqi * 0.58);
  const confidence = city.confidence || 92;
  // Wind and pressure parameters extracted in layout if weather is synced
  const fireCount = city.fireCount || 18;

  // Determine threat level color
  let threatColor = 'var(--hud-green)';
  let threatLabel = 'LOW';
  if (aqi > 300) {
    threatColor = 'var(--hud-red)';
    threatLabel = 'CRITICAL';
  } else if (aqi > 150) {
    threatColor = 'var(--hud-orange)';
    threatLabel = 'HIGH';
  }

  return (
    <div className="left-rail-container no-print">
      {/* 1. Globe/Mission Visual Card */}
      <div className="hud-panel visual-card">
        <div className="hud-panel-header">
          <span className="hud-title">
            <Globe size={14} className="animate-spin-slow text-cyan" />
            <span>Orbit Coverage</span>
          </span>
          <span className="hud-badge hud-success font-mono">Active</span>
        </div>
        
        <div className="globe-container">
          {/* Animated wireframe satellite globe */}
          <div className="radar-grid-bg" />
          <svg className="hud-globe" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="45" stroke="var(--hud-border)" strokeWidth="1" fill="none" strokeDasharray="4 4" />
            <circle cx="50" cy="50" r="35" stroke="var(--hud-cyan)" strokeWidth="1.5" fill="none" opacity="0.3" />
            <ellipse cx="50" cy="50" rx="45" ry="12" stroke="var(--hud-cyan)" strokeWidth="1.5" fill="none" transform="rotate(-20 50 50)" className="globe-orbit-line" />
            <ellipse cx="50" cy="50" rx="45" ry="12" stroke="var(--hud-orange)" strokeWidth="1" fill="none" transform="rotate(45 50 50)" opacity="0.4" />
            {/* Tilted Axis and Core Grid */}
            <line x1="50" y1="5" x2="50" y2="95" stroke="var(--hud-border)" strokeWidth="1" strokeDasharray="2 2" />
            <line x1="5" y1="50" x2="95" y2="50" stroke="var(--hud-border)" strokeWidth="1" strokeDasharray="2 2" />
            {/* Satellite Node on Orbit */}
            <circle cx="28" cy="38" r="4" fill="#FFFFFF" className="globe-sat-dot" />
            <circle cx="28" cy="38" r="8" stroke="var(--hud-cyan)" strokeWidth="1.5" fill="none" className="globe-sat-glow" />
          </svg>
          <div className="globe-metadata font-mono">
            <div>TARGET ID: <span className="text-cyan">IN-IGP-2026</span></div>
            <div>SENSOR SWATH: <span className="text-cyan">1800KM</span></div>
          </div>
        </div>
      </div>

      {/* 2. Smoke/Crop Fire Preview Card */}
      <div className="hud-panel visual-card">
        <div className="hud-panel-header">
          <span className="hud-title">
            <Flame size={14} className="hud-warning animate-pulse" />
            <span>Thermal Sounder</span>
          </span>
          <span className="hud-badge hud-warning font-mono">ANOMALY</span>
        </div>
        <div className="thermal-preview-container">
          <img src={fireThumb} alt="Thermal anomaly" className="thermal-image-thumb" />
          <div className="thermal-crosshair" />
          <div className="thermal-scanline" />
          <div className="thermal-readout font-mono">
            <span className="hud-danger">FIRE DETECTED</span>
            <span>COUNT: {fireCount}</span>
          </div>
        </div>
      </div>

      {/* 3. Real-Time Metric Readouts */}
      <div className="hud-panel metrics-card">
        <div className="hud-panel-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span className="hud-title">
            <Radio size={14} className="text-cyan" />
            <span>Telemetry: {city.name}</span>
          </span>
          <span style={{ padding: '1px 5px', fontSize: '0.55rem', borderRadius: '2px', background: 'rgba(139, 92, 246, 0.15)', border: '1px solid #8b5cf6', color: '#c084fc', fontWeight: 'bold' }} title="Source: Project satellite intelligence layer / Type: Derived / simulated / model-calibrated demo layer">SATELLITE LAYER</span>
        </div>

        <div className="rail-metrics-grid font-mono">
          <div className="rail-metric-item" style={{ position: 'relative' }}>
            <span className="rail-metric-label">CALIBRATED AQI</span>
            <span className="rail-metric-value" style={{ color: threatColor }}>{aqi}</span>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
              <span className="rail-metric-sub" style={{ color: threatColor }}>{threatLabel}</span>
              <span style={{ fontSize: '0.5rem', color: '#fda4af', border: '1px solid rgba(244, 63, 94, 0.3)', padding: '0px 2px', borderRadius: '1px' }}>MODEL DERIVED</span>
            </div>
          </div>

          <div className="rail-metric-item" style={{ position: 'relative' }}>
            <span className="rail-metric-label">S-5P HCHO</span>
            <span className="rail-metric-value text-orange">{hcho}</span>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
              <span className="rail-metric-sub">ppb density</span>
              <span style={{ fontSize: '0.5rem', color: '#c084fc', border: '1px solid rgba(139, 92, 246, 0.3)', padding: '0px 2px', borderRadius: '1px' }}>SATELLITE LAYER</span>
            </div>
          </div>

          <div className="rail-metric-item" style={{ position: 'relative' }}>
            <span className="rail-metric-label">PM2.5 DEDUCTION</span>
            <span className="rail-metric-value text-cyan">{pm25}</span>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
              <span className="rail-metric-sub">µg/m³ surface</span>
              <span style={{ fontSize: '0.5rem', color: '#fda4af', border: '1px solid rgba(244, 63, 94, 0.3)', padding: '0px 2px', borderRadius: '1px' }}>MODEL DERIVED</span>
            </div>
          </div>

          <div className="rail-metric-item" style={{ position: 'relative' }}>
            <span className="rail-metric-label">AI CONFIDENCE</span>
            <span className="rail-metric-value text-white">{confidence}%</span>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
              <span className="rail-metric-sub">prediction score</span>
              <span style={{ fontSize: '0.5rem', color: '#fda4af', border: '1px solid rgba(244, 63, 94, 0.3)', padding: '0px 2px', borderRadius: '1px' }}>MODEL DERIVED</span>
            </div>
          </div>
        </div>

        {/* Real-time Open-Meteo Weather Section */}
        <div className="rail-weather-section font-mono" style={{ borderTop: '1px solid rgba(255, 255, 255, 0.05)', marginTop: '0.6rem', paddingTop: '0.6rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
            <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 'bold' }}>MET WEATHER TELEMETRY</span>
            {error ? (
              <span style={{ padding: '1px 4px', fontSize: '0.55rem', borderRadius: '2px', background: 'rgba(239, 68, 68, 0.15)', border: '1px solid var(--color-critical)', color: 'var(--color-critical)', fontWeight: 'bold' }} title="Source: Open-Meteo Forecast API / Type: API Offline">API OFFLINE</span>
            ) : weatherData ? (
              weatherData.source === 'cache' ? (
                <span style={{ padding: '1px 4px', fontSize: '0.55rem', borderRadius: '2px', background: 'rgba(249, 115, 22, 0.15)', border: '1px solid var(--accent-orange)', color: 'var(--accent-orange)', fontWeight: 'bold' }} title="Source: Open-Meteo Forecast API / Type: Live forecast/model weather feed (Cached)">CACHED</span>
              ) : (
                <span style={{ padding: '1px 4px', fontSize: '0.55rem', borderRadius: '2px', background: 'rgba(6, 182, 212, 0.15)', border: '1px solid var(--accent-cyan)', color: 'var(--accent-cyan)', fontWeight: 'bold' }} title="Source: Open-Meteo Forecast API / Type: Live forecast/model weather feed">METEO LIVE</span>
              )
            ) : (
              <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>Syncing...</span>
            )}
          </div>

          {error ? (
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', padding: '0.35rem 0.25rem', textAlign: 'center', background: 'rgba(239, 68, 68, 0.03)', border: '1px dashed rgba(239, 68, 68, 0.2)', borderRadius: '3px' }}>
              ⚠️ Meteorological data stream disconnected.
            </div>
          ) : weatherData && weatherData.current ? (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.4rem 0.6rem', fontSize: '0.7rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: '0.55rem', color: 'var(--text-muted)' }}>TEMPERATURE</span>
                  <span style={{ color: '#fff', fontWeight: 'bold' }}>{weatherData.current.temperature.toFixed(1)} °C</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: '0.55rem', color: 'var(--text-muted)' }}>HUMIDITY</span>
                  <span style={{ color: '#fff', fontWeight: 'bold' }}>{weatherData.current.humidity}%</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: '0.55rem', color: 'var(--text-muted)' }}>WIND SPEED</span>
                  <span style={{ color: '#fff', fontWeight: 'bold' }}>{(weatherData.current.windSpeed / 3.6).toFixed(1)} m/s</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: '0.55rem', color: 'var(--text-muted)' }}>WIND DIRECTION</span>
                  <span style={{ color: '#fff', fontWeight: 'bold' }}>{weatherData.current.windDirection}° ({getWindDirectionLabel(weatherData.current.windDirection)})</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gridColumn: 'span 2' }}>
                  <span style={{ fontSize: '0.55rem', color: 'var(--text-muted)' }}>SURFACE PRESSURE</span>
                  <span style={{ color: '#fff', fontWeight: 'bold' }}>{weatherData.current.surfacePressure.toFixed(1)} hPa</span>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.4rem', borderTop: '1px dashed rgba(255,255,255,0.03)', paddingTop: '0.3rem', fontSize: '0.6rem', color: 'var(--text-muted)', flexDirection: 'column', gap: '0.2rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.55rem' }}>
                  <span>Source: Open-Meteo Forecast API</span>
                  <span>Type: Live weather feed</span>
                </div>
                <span>Updated: {(() => {
                  const d = new Date(weatherData.lastUpdated);
                  const hh = String(d.getHours()).padStart(2, '0');
                  const mm = String(d.getMinutes()).padStart(2, '0');
                  return `${hh}:${mm} local`;
                })()}</span>
              </div>
            </>
          ) : (
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textAlign: 'center', padding: '0.4rem' }}>
              Fusing atmospheric soundings...
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LeftIntelligenceRail;
