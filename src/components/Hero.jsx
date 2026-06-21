import React, { useState, useEffect } from 'react';
import { Shield, Satellite, Cpu, Radio, Activity } from 'lucide-react';

const Hero = ({ backendStatus }) => {
  const [timestamp, setTimestamp] = useState(new Date().toISOString());
  const [satelliteAngle, setSatelliteAngle] = useState(75.6480);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimestamp(new Date().toISOString());
      setSatelliteAngle(prev => +(prev + 0.0002).toFixed(4));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const isOnline = backendStatus === 'online';

  return (
    <header className="hud-panel no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 1.5rem', marginBottom: '0px', width: '100%' }}>
      {/* HUD Header Left: Title & Mission */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <Shield size={26} className="text-cyan animate-pulse" style={{ filter: 'drop-shadow(0 0 6px var(--hud-cyan))' }} />
        <div>
          <h1 style={{ fontSize: '1.25rem', fontWeight: '900', letterSpacing: '0.08em', margin: 0, lineHeight: 1.1, fontFamily: 'var(--font-title)', color: '#ffffff' }}>
            AERORAKSHAK AI
          </h1>
          <span className="font-mono text-muted" style={{ fontSize: '0.65rem', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
            Satellite Air Quality Intelligence // PS3 COMMAND
          </span>
        </div>
      </div>

      {/* HUD Header Center: Dynamic Status Indicators */}
      <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
        {/* API Connection Indicator */}
        <div className="hud-badge" style={{ borderColor: isOnline ? 'rgba(0, 255, 157, 0.3)' : 'rgba(255, 138, 0, 0.3)', color: isOnline ? 'var(--hud-green)' : 'var(--hud-orange)' }}>
          <Radio size={10} className={isOnline ? 'animate-pulse' : ''} />
          <span>{isOnline ? "API: ONLINE" : "API: LOCAL"}</span>
        </div>

        {/* Orbit Tracking Indicator */}
        <div className="hud-badge" style={{ borderColor: 'rgba(0, 228, 255, 0.3)', color: 'var(--hud-cyan)' }}>
          <Satellite size={10} className="animate-spin-slow" />
          <span>ORBIT ACTIVE</span>
        </div>

        {/* Calibration Processor Status */}
        <div className="hud-badge" style={{ borderColor: 'rgba(0, 228, 255, 0.3)', color: 'var(--hud-cyan)' }}>
          <Activity size={10} className="animate-pulse" />
          <span>CALIBRATION RUNNING</span>
        </div>
      </div>

      {/* HUD Header Right: System Ticker info */}
      <div className="telemetry-ticker font-mono" style={{ textAlign: 'right', fontSize: '0.65rem', display: 'flex', flexDirection: 'column', gap: '0.15rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', justifyContent: 'flex-end', color: 'var(--hud-cyan)' }}>
          <Cpu size={10} />
          <span>INSAT-3D LOC: {satelliteAngle}° E</span>
        </div>
        <div>MISSION ID: <span className="text-white">AS-2026-IGP</span> // REGION: <span className="text-white">NORTH INDIA</span></div>
        <div>TIME: <span className="text-white">{timestamp}</span></div>
      </div>
    </header>
  );
};

export default Hero;
