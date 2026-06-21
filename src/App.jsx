import React, { useState, useEffect } from 'react';
import Hero from './components/Hero';
import MapDashboard from './components/MapDashboard';
import HotspotsPanel from './components/HotspotsPanel';
import Pipeline from './components/Pipeline';
import ValidationPanel from './components/ValidationPanel';
import AlertsReport from './components/AlertsReport';
import PrintDossier from './components/PrintDossier';
import localSampleData from './data/sampleData.json';
import SpaceTelemetryBackground from './components/SpaceTelemetryBackground';
import TelemetryConsole from './components/TelemetryConsole';
import LoadingScreen from './components/LoadingScreen';
import LeftIntelligenceRail from './components/LeftIntelligenceRail';
import { useOpenMeteoWeather } from './hooks/useOpenMeteoWeather';
import { useHistoricalWeatherBaseline } from './hooks/useHistoricalWeatherBaseline';
import { Radio } from 'lucide-react';

const API_BASE_URL = "/api";

// Dynamic SVG generator for live favicon animations (bypasses Chromium static rendering freeze)
const generateFaviconSVG = (t) => {
  const telemetryRotate = (t * 1.5) % 360;
  const reticleRotate = (360 - (t * 2)) % 360;
  const fireScale = 0.95 + 0.05 * Math.sin(t * 0.15);

  // Satellite orbit math (rx = 240, ry = 70, rotated by -30deg around center 256, 256)
  const angleRad = (t * 0.04) % (2 * Math.PI);
  const dx = 240 * Math.cos(angleRad);
  const dy = 70 * Math.sin(angleRad);
  const cos30 = 0.866025;
  const sin30 = 0.5;
  const rotX = 256 + (dx * cos30 - dy * -sin30);
  const rotY = 256 + (dx * -sin30 + dy * cos30);

  const sensorColor = Math.sin(t * 0.2) > 0 ? "#FF8C00" : "#00F5FF";
  const sensorRadius = 5 + 1.5 * Math.abs(Math.sin(t * 0.2));

  const waveProgress = (t * 0.03) % 1.0;
  const waveRadius = 10 + 80 * waveProgress;
  const waveOpacity = 0.8 * (1 - waveProgress);

  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" fill="none">
  <defs>
    <radialGradient id="bgGradient" cx="50%" cy="50%" r="50%" fx="50%" fy="50%">
      <stop offset="0%" stop-color="#0E172A" />
      <stop offset="100%" stop-color="#050814" />
    </radialGradient>
    <linearGradient id="cyanGlow" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#00F5FF" />
      <stop offset="100%" stop-color="#0084FF" />
    </linearGradient>
    <linearGradient id="fireGlow" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FF5A15" />
      <stop offset="70%" stop-color="#FF2E93" />
      <stop offset="100%" stop-color="#FF8C00" />
    </linearGradient>
    <linearGradient id="shieldBorder" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FF8C00" />
      <stop offset="50%" stop-color="#F97316" />
      <stop offset="100%" stop-color="#FF4500" />
    </linearGradient>
    <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="8" result="blur" />
      <feComposite in="SourceGraphic" in2="blur" operator="over" />
    </filter>
  </defs>
  <circle cx="256" cy="256" r="236" fill="url(#bgGradient)" stroke="#1E293B" stroke-width="10" />
  <circle transform="rotate(${telemetryRotate} 256 256)" cx="256" cy="256" r="216" stroke="url(#cyanGlow)" stroke-width="12" stroke-dasharray="12 16" opacity="0.8" />
  <circle cx="256" cy="256" r="186" stroke="#00F5FF" stroke-width="2" opacity="0.3" />
  <path d="M 256 90 C 370 130 380 220 380 300 C 380 400 256 450 256 450 C 256 450 132 400 132 300 C 132 230 142 130 256 90 Z" fill="#0A0F1D" stroke="url(#shieldBorder)" stroke-width="22" stroke-linejoin="round" />
  <line x1="256" y1="120" x2="256" y2="420" stroke="#00F5FF" stroke-width="4" stroke-dasharray="10 8" opacity="0.5" />
  <line x1="160" y1="280" x2="352" y2="280" stroke="#00F5FF" stroke-width="4" stroke-dasharray="10 8" opacity="0.5" />
  
  <!-- Faint laser sensor scanning line connecting satellite telemetry to calibration target -->
  <line x1="${rotX}" y1="${rotY}" x2="256" y2="280" stroke="#00F5FF" stroke-width="2" opacity="0.4" stroke-dasharray="6 6" />

  <circle transform="rotate(${reticleRotate} 256 280)" cx="256" cy="280" r="76" stroke="url(#cyanGlow)" stroke-width="4" stroke-dasharray="8 6" fill="none" opacity="0.75" />
  <circle cx="256" cy="280" r="${waveRadius}" stroke="#00F5FF" stroke-width="2" fill="none" opacity="${waveOpacity}" />
  <ellipse cx="256" cy="256" rx="240" ry="70" stroke="url(#cyanGlow)" stroke-width="8" fill="none" transform="rotate(-30 256 256)" stroke-dasharray="120 40 40 40" opacity="0.9" />
  <g transform="translate(${rotX}, ${rotY})">
    <rect x="-16" y="-10" width="32" height="20" rx="3" fill="#00F5FF" stroke="#FFFFFF" stroke-width="2" />
    <rect x="-42" y="-5" width="22" height="10" rx="1" fill="#1E293B" stroke="#00F5FF" stroke-width="2" />
    <rect x="20" y="-5" width="22" height="10" rx="1" fill="#1E293B" stroke="#00F5FF" stroke-width="2" />
    <circle cx="0" cy="14" r="${sensorRadius}" fill="${sensorColor}" />
    <line x1="0" y1="10" x2="0" y2="14" stroke="${sensorColor}" stroke-width="2" />
  </g>
  <g transform="translate(256, 310) scale(${fireScale}) translate(-256, -310)" filter="url(#glow)">
    <path d="M 256 200 C 295 235 315 270 315 310 C 315 345 288 370 256 370 C 224 370 197 345 197 310 C 197 270 217 235 256 200 Z" fill="url(#fireGlow)" />
    <path d="M 256 245 C 278 270 288 290 288 315 C 288 332 273 345 256 345 C 239 345 224 332 224 315 C 224 290 234 270 256 245 Z" fill="#FFFFFF" opacity="0.95" />
  </g>
</svg>
  `.trim();
};

function App() {
  const [cities, setCities] = useState(localSampleData.cities);
  const [hotspots, setHotspots] = useState(localSampleData.hotspots);
  const [validationMetrics, setValidationMetrics] = useState(localSampleData.validationMetrics);
  
  const [selectedCity, setSelectedCity] = useState(localSampleData.cities[0]);
  const [loading, setLoading] = useState(true);
  const [isBooting, setIsBooting] = useState(true);
  const [backendStatus, setBackendStatus] = useState('offline'); // 'online' | 'offline'
  
  const { weatherData, error: weatherError } = useOpenMeteoWeather();
  const activeWeather = weatherData[selectedCity?.id];
  const { baselineData, error: baselineError } = useHistoricalWeatherBaseline(weatherData);
  const activeBaseline = baselineData[selectedCity?.id];

  // Guided Demo Tour (Judge Mode) State
  const [tourActive, setTourActive] = useState(false);
  const [tourStep, setTourStep] = useState(1);
  const [tooltipStyle, setTooltipStyle] = useState({ display: 'none' });

  // Guided Tour Scrolling / Highlighting effect
  useEffect(() => {
    if (tourActive) {
      const stepsConfig = [
        { selector: '.status-card' },
        { selector: '.map-frame-hud' },
        { selector: '#pipeline-panel' },
        { selector: '#validation-engine-panel' },
        { selector: '#validation-engine-panel' },
        { selector: '#alerts-report-panel' }
      ];
      
      const config = stepsConfig[tourStep - 1];
      if (config) {
        // Remove previous highlighted classes
        document.querySelectorAll('.tour-highlighted').forEach(el => {
          el.classList.remove('tour-highlighted');
        });
        
        const el = document.querySelector(config.selector);
        if (el) {
          el.classList.add('tour-highlighted');
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          
          // Calculate tooltip coordinates
          setTimeout(() => {
            const rect = el.getBoundingClientRect();
            let top = window.scrollY + rect.top + rect.height / 2 - 100;
            let left = window.scrollX + rect.left + rect.width + 20;
            
            // Adjust if tooltip goes off-screen
            if (left + 350 > window.innerWidth) {
              left = window.scrollX + rect.left - 360; // position on left
            }
            if (left < 0) {
              left = window.scrollX + rect.left + rect.width / 2 - 175; // center on top
              top = window.scrollY + rect.top - 200;
            }
            if (top < 0) {
              top = window.scrollY + 20;
            }
            
            setTooltipStyle({
              position: 'absolute',
              top: `${top}px`,
              left: `${left}px`,
              zIndex: 10000,
              width: '340px',
              display: 'block'
            });
          }, 400); // delay slightly for scrolling
        }
      }
    } else {
      document.querySelectorAll('.tour-highlighted').forEach(el => {
        el.classList.remove('tour-highlighted');
      });
      setTooltipStyle({ display: 'none' });
    }
  }, [tourStep, tourActive]);

  // Plume Simulation State
  const [plumeEnabled, setPlumeEnabled] = useState(false);
  const [plumeParams, setPlumeParams] = useState({
    windDirection: 240,
    windSpeed: 5.0,
    emissionRate: 100,
    stabilityClass: 'D',
    stackHeight: 50,
    windGusts: 0,
    boundaryLayerHeight: 800
  });

  // Sync plume simulation wind parameters with real weather data
  useEffect(() => {
    if (activeWeather && activeWeather.current) {
      const windSpeedMs = Number((activeWeather.current.windSpeed / 3.6).toFixed(1));
      setPlumeParams(prev => ({
        ...prev,
        windDirection: activeWeather.current.windDirection,
        windSpeed: windSpeedMs,
        windGusts: activeWeather.current.windGusts,
        boundaryLayerHeight: activeWeather.hourly.boundaryLayerHeight?.[0] ?? 800
      }));
    }
  }, [activeWeather]);

  // Dynamic Favicon Animation (runs only when tab is visible to preserve CPU)
  useEffect(() => {
    let tick = 0;
    const intervalId = setInterval(() => {
      if (document.hidden) return;
      tick++;
      const svgText = generateFaviconSVG(tick);
      const link = document.querySelector("link[rel~='icon']");
      if (link) {
        link.href = `data:image/svg+xml;utf8,${encodeURIComponent(svgText)}`;
      }
    }, 120);

    return () => clearInterval(intervalId);
  }, []);

  // Fetch Telemetry Data from Flask Backend API
  useEffect(() => {
    const fetchTelemetry = async () => {
      try {
        const [citiesRes, hotspotsRes, validateRes] = await Promise.all([
          fetch(`${API_BASE_URL}/cities`),
          fetch(`${API_BASE_URL}/hotspots`),
          fetch(`${API_BASE_URL}/validate`)
        ]);

        if (!citiesRes.ok || !hotspotsRes.ok || !validateRes.ok) {
          throw new Error("Failed to fetch from telemetry endpoints");
        }

        const citiesData = await citiesRes.json();
        const hotspotsData = await hotspotsRes.json();
        const validateData = await validateRes.json();

        setCities(citiesData);
        setHotspots(hotspotsData);
        setValidationMetrics(validateData);
        
        if (citiesData.length > 0) {
          setSelectedCity(prev => {
            const found = citiesData.find(c => c.id === prev?.id);
            return found || citiesData[0];
          });
        }
        
        setBackendStatus('online');
      } catch (error) {
        console.warn("AeroRakshak API server offline. Fusing local static telemetry as fallback.", error);
        setBackendStatus('offline');
      } finally {
        setLoading(false);
      }
    };

    fetchTelemetry();
  }, []);

  const handleSelectCity = (city) => {
    setSelectedCity(city);
  };

  return (
    <>
      {isBooting ? (
        <LoadingScreen onComplete={() => setIsBooting(false)} />
      ) : (
        <>
          <SpaceTelemetryBackground />
          <div className="app-container">
            {/* Top Hero / Mission Banner - Hidden during Print */}
            <div className="no-print">
              <Hero backendStatus={backendStatus} />
              {/* Objective Mapping Strip */}
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-around', 
                alignItems: 'center', 
                background: 'rgba(5, 8, 20, 0.75)', 
                border: '1px solid var(--border-glow)', 
                borderTop: 'none',
                borderRadius: '0 0 6px 6px',
                padding: '0.4rem 1rem', 
                fontSize: '0.7rem', 
                fontFamily: 'var(--font-title)', 
                gap: '1rem',
                flexWrap: 'wrap',
                boxShadow: '0 4px 10px rgba(0,0,0,0.5)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <span style={{ color: 'var(--accent-cyan)', fontWeight: 'bold', border: '1px solid rgba(6, 182, 212, 0.3)', padding: '1px 4px', borderRadius: '2px', fontSize: '0.6rem' }}>OBJECTIVE 1</span>
                  <span style={{ color: '#ffffff' }}>Surface AQI Calibration: INSAT-3D + CPCB + Meteorology</span>
                </div>
                <div style={{ width: '1px', height: '14px', background: 'rgba(255,255,255,0.1)' }} className="no-print" />
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <span style={{ color: 'var(--accent-orange)', fontWeight: 'bold', border: '1px solid rgba(249, 115, 22, 0.3)', padding: '1px 4px', borderRadius: '2px', fontSize: '0.6rem' }}>OBJECTIVE 2</span>
                  <span style={{ color: '#ffffff' }}>HCHO Hotspots Mapping: Sentinel-5P + MODIS/VIIRS + Wind Dispersion</span>
                </div>
                <div style={{ width: '1px', height: '14px', background: 'rgba(255,255,255,0.1)' }} className="no-print" />
                
                {/* JUDGE MODE Trigger Button */}
                <button 
                  onClick={() => {
                    setTourActive(true);
                    setTourStep(1);
                  }}
                  className="btn-telemetry"
                  style={{
                    background: 'rgba(6, 182, 212, 0.15)',
                    border: '1px solid var(--accent-cyan)',
                    color: 'var(--accent-cyan)',
                    padding: '0.2rem 0.75rem',
                    fontSize: '0.7rem',
                    fontWeight: 'bold',
                    borderRadius: '3px',
                    cursor: 'pointer',
                    boxShadow: '0 0 10px rgba(6, 182, 212, 0.2)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em'
                  }}
                >
                  ⚖️ JUDGE MODE
                </button>
              </div>
            </div>

            {/* Loading Overlay */}
            {loading && (
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '2rem', background: 'var(--bg-panel)', border: '1px solid var(--border-glow)', borderRadius: '8px' }}>
                <div className="live-dot" style={{ marginRight: '8px' }}></div>
                <span className="font-title" style={{ fontSize: '0.9rem', color: 'var(--accent-cyan)' }}>BOOTING SATELLITE CALIBRATION CORRELATOR...</span>
              </div>
            )}

            {/* Main Dashboard Panel Layout */}
            {!loading && (
              <main className="dashboard-hud-layout">
                {/* Main Workspace (Left and Center columns grouped) */}
                <div className="hud-main-workspace">
                  {/* First Row: Left Rail & Main Map */}
                  <div className="hud-first-row">
                    {/* Left Intelligence Rail (Phase 4) */}
                    <aside className="hud-left-rail">
                      <LeftIntelligenceRail selectedCity={selectedCity} weatherData={activeWeather} error={weatherError} />
                    </aside>

                    {/* Center Main Map Stage (Phase 4) */}
                    <section className="hud-center-stage" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                      <div className="map-frame-hud scanline-overlay glow-border">
                        {/* Retro Corner Accents */}
                        <div className="hud-corner top-left" />
                        <div className="hud-corner top-right" />
                        <div className="hud-corner bottom-left" />
                        <div className="hud-corner bottom-right" />
                        <div className="hud-map-label font-mono">INSAT-3D SCAN ACTIVE // SURFACE CALIBRATION GRID</div>
                        
                        <MapDashboard 
                          cities={cities} 
                          selectedCity={selectedCity} 
                          onSelectCity={handleSelectCity} 
                          plumeEnabled={plumeEnabled}
                          plumeParams={plumeParams}
                          weatherData={activeWeather}
                        />
                      </div>

                      {/* Data Source Status Panel */}
                      <div className="hud-panel status-card font-mono" style={{ fontSize: '0.65rem', margin: 0 }}>
                        <div className="hud-panel-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem', borderBottom: '1px solid rgba(255, 255, 255, 0.05)', paddingBottom: '0.3rem' }}>
                          <span className="hud-title" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                            <Radio size={12} className="text-cyan animate-pulse" />
                            <span>Data Source Status</span>
                          </span>
                          <span style={{ padding: '1px 5px', fontSize: '0.55rem', borderRadius: '2px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', fontWeight: 'bold' }}>SYSTEM</span>
                        </div>
                        
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '0.5rem' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.02)', padding: '0.35rem 0.5rem', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.03)' }}>
                            <span style={{ color: 'var(--text-secondary)' }}>INSAT-3D AOD</span>
                            <span style={{ padding: '0px 4px', fontSize: '0.55rem', borderRadius: '2px', background: 'rgba(234, 179, 8, 0.15)', border: '1px solid rgba(234, 179, 8, 0.4)', color: '#fbbf24' }}>Cached</span>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.02)', padding: '0.35rem 0.5rem', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.03)' }}>
                            <span style={{ color: 'var(--text-secondary)' }}>Sentinel-5P HCHO/NO2</span>
                            <span style={{ padding: '0px 4px', fontSize: '0.55rem', borderRadius: '2px', background: 'rgba(139, 92, 246, 0.15)', border: '1px solid rgba(139, 92, 246, 0.4)', color: '#c084fc' }}>SATELLITE LAYER</span>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.02)', padding: '0.35rem 0.5rem', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.03)' }}>
                            <span style={{ color: 'var(--text-secondary)' }}>CPCB Ground AQI</span>
                            <span style={{ padding: '0px 4px', fontSize: '0.55rem', borderRadius: '2px', background: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16, 185, 129, 0.4)', color: '#34d399' }}>CPCB VALIDATION</span>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.02)', padding: '0.35rem 0.5rem', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.03)' }}>
                            <span style={{ color: 'var(--text-secondary)' }}>MODIS / VIIRS Fire Count</span>
                            <span style={{ padding: '0px 4px', fontSize: '0.55rem', borderRadius: '2px', background: 'rgba(234, 179, 8, 0.15)', border: '1px solid rgba(234, 179, 8, 0.4)', color: '#fbbf24' }}>Cached</span>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.02)', padding: '0.35rem 0.5rem', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.03)' }}>
                            <span style={{ color: 'var(--text-secondary)' }}>Open-Meteo Weather</span>
                            <span style={{ 
                              padding: '0px 4px', 
                              fontSize: '0.55rem', 
                              borderRadius: '2px', 
                              background: weatherError ? 'rgba(239, 68, 68, 0.15)' : 'rgba(6, 182, 212, 0.15)', 
                              border: `1px solid ${weatherError ? 'var(--color-critical)' : 'var(--accent-cyan)'}`, 
                              color: weatherError ? 'var(--color-critical)' : 'var(--accent-cyan)' 
                            }}>
                              {weatherError ? 'API OFFLINE' : activeWeather?.source === 'cache' ? 'CACHED' : 'METEO LIVE'}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Second Row: Pipeline & Incident Command Panel */}
                      <div className="hud-second-row-container">
                        <Pipeline />
                        <AlertsReport 
                          cities={cities} 
                          selectedCity={selectedCity} 
                          onSelectCity={handleSelectCity} 
                          plumeEnabled={plumeEnabled}
                          setPlumeEnabled={setPlumeEnabled}
                          plumeParams={plumeParams}
                          setPlumeParams={setPlumeParams}
                          weatherData={activeWeather}
                          baselineData={activeBaseline}
                          activeTabOverride={tourActive && tourStep === 6 ? 'advisories' : null}
                        />
                      </div>
                    </section>
                  </div>
                </div>

                {/* Right Analytics Rail (Phase 4) */}
                <aside className="hud-right-rail">
                  <HotspotsPanel 
                    hotspots={hotspots} 
                    cities={cities}
                    selectedCity={selectedCity}
                    onSelectCity={handleSelectCity}
                  />
                  <ValidationPanel 
                    validationMetrics={validationMetrics}
                    backendStatus={backendStatus}
                    weatherData={activeWeather}
                    baselineData={activeBaseline}
                    activeTabOverride={tourActive && tourStep === 4 ? 'calibration' : tourActive && tourStep === 5 ? 'biomass' : null}
                  />
                </aside>

                {/* Third Row: Live Atmospheric Telemetry Stream */}
                <div className="hud-third-row-container no-print">
                  <TelemetryConsole weatherData={activeWeather} selectedCity={selectedCity} baselineData={activeBaseline} />
                </div>
              </main>
            )}

            {/* Footer and Security Clearance Label - Hidden during Print */}
            <footer className="no-print" style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid rgba(255, 255, 255, 0.05)', paddingTop: '1rem', marginTop: '0.5rem', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
              <span>MISSION OPERATIONAL COMMAND CODE: AS-2026-AQI-DELHI</span>
              <span>AERORAKSHAK AI SURVEILLANCE LAYER © BHARTIYA ANTARIKSH LABS 2026</span>
            </footer>
          </div>
          <PrintDossier selectedCity={selectedCity} weatherData={activeWeather} baselineData={activeBaseline} />
          {tourActive && (
            <div 
              className="tour-tooltip-hud no-print" 
              style={{
                ...tooltipStyle,
                background: 'rgba(5, 11, 20, 0.95)',
                border: '2px solid var(--accent-cyan)',
                boxShadow: '0 0 25px rgba(6, 182, 212, 0.4), inset 0 0 10px rgba(6, 182, 212, 0.1)',
                borderRadius: '6px',
                padding: '0.85rem',
                color: '#fff',
                fontFamily: 'var(--font-title)',
                fontSize: '0.75rem',
                lineHeight: '1.4',
                backdropFilter: 'blur(10px)',
                pointerEvents: 'auto',
                transition: 'top 0.3s ease, left 0.3s ease'
              }}
            >
              {/* Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem', borderBottom: '1px solid rgba(6, 182, 212, 0.2)', paddingBottom: '0.35rem' }}>
                <span style={{ color: 'var(--accent-cyan)', fontWeight: 'bold', fontSize: '0.7rem', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                  ⚖️ Judge Mode // Step {tourStep} of 6
                </span>
                <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                  {tourStep === 1 && "Data Source Status"}
                  {tourStep === 2 && "National Intelligence Radar"}
                  {tourStep === 3 && "Calibration Pipeline"}
                  {tourStep === 4 && "Model Validation Engine"}
                  {tourStep === 5 && "Biomass Correlation"}
                  {tourStep === 6 && "Incident Command"}
                </span>
              </div>

              {/* Content */}
              <p style={{ margin: '0 0 0.75rem 0', fontSize: '0.72rem', color: '#e2e8f0' }}>
                {tourStep === 1 && "Shows source transparency across INSAT-3D, Sentinel-5P, CPCB, MODIS/VIIRS, and Open-Meteo."}
                {tourStep === 2 && "Visualizes surface AQI layer, HCHO hotspot zones, fire influence, and regional risk mapping."}
                {tourStep === 3 && "Explains the scientific workflow from satellite column data to calibrated surface AQI output."}
                {tourStep === 4 && "Displays RMSE, MAE, correlation, CPCB validation, and historical meteorological baseline."}
                {tourStep === 5 && "Shows biomass burning influence on HCHO levels using fire activity, lag window, and wind transport."}
                {tourStep === 6 && "Converts AQI/HCHO intelligence into actionable advisories and mission report output."}
              </p>

              {/* Footer Controls */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                <button 
                  onClick={() => setTourActive(false)}
                  style={{
                    background: 'rgba(239, 68, 68, 0.1)',
                    border: '1px solid rgba(239, 68, 68, 0.4)',
                    color: '#ef4444',
                    padding: '0.2rem 0.5rem',
                    fontSize: '0.65rem',
                    borderRadius: '3px',
                    cursor: 'pointer',
                    fontFamily: 'var(--font-mono)'
                  }}
                >
                  EXIT
                </button>
                <div style={{ display: 'flex', gap: '0.35rem' }}>
                  <button 
                    disabled={tourStep === 1}
                    onClick={() => setTourStep(prev => prev - 1)}
                    style={{
                      background: 'rgba(255,255,255,0.05)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      color: tourStep === 1 ? 'var(--text-muted)' : '#fff',
                      padding: '0.2rem 0.5rem',
                      fontSize: '0.65rem',
                      borderRadius: '3px',
                      cursor: tourStep === 1 ? 'not-allowed' : 'pointer',
                      fontFamily: 'var(--font-mono)'
                    }}
                  >
                    &lt; PREV
                  </button>
                  <button 
                    onClick={() => {
                      if (tourStep < 6) {
                        setTourStep(prev => prev + 1);
                      } else {
                        setTourActive(false);
                      }
                    }}
                    style={{
                      background: 'rgba(6, 182, 212, 0.15)',
                      border: '1px solid var(--accent-cyan)',
                      color: 'var(--accent-cyan)',
                      padding: '0.2rem 0.5rem',
                      fontSize: '0.65rem',
                      borderRadius: '3px',
                      cursor: 'pointer',
                      fontWeight: 'bold',
                      fontFamily: 'var(--font-mono)'
                    }}
                  >
                    {tourStep === 6 ? "FINISH" : "NEXT >"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </>
  );
}

export default App;
