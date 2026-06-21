import React from 'react';
import { Satellite, Layers, RefreshCw, Cpu, AreaChart } from 'lucide-react';

const Pipeline = () => {
  const steps = [
    {
      icon: <Satellite size={16} />,
      title: "1. Sat Telemetry",
      subtitle: "INSAT-3D & TROPOMI",
      desc: "Captures thermal soundings & UV-Vis spectrometer column density.",
      chips: ["INSAT-3D AOD", "TROPOMI HCHO", "Coverage: IGP/North India", "Temporal: Daily"]
    },
    {
      icon: <Layers size={16} />,
      title: "2. Columnar Processing",
      subtitle: "Retrieval Models",
      desc: "Extracts trace gases (HCHO) & AOD column retrievals.",
      chips: ["HCHO Column", "AOD Retrieval", "NO2/SO2/CO/O3", "Cloud Filter"]
    },
    {
      icon: <RefreshCw size={16} />,
      title: "3. Ground Matching",
      subtitle: "CPCB Alignment",
      desc: "Geospatially correlates satellite pixels to CPCB ground stations.",
      chips: ["CPCB Stations", "Geo Buffer", "Station Alignment", "Validation Join"]
    },
    {
      icon: <Cpu size={16} />,
      title: "4. AI Calibration",
      subtitle: "ML Layer",
      desc: "Trains XGBoost regressor on boundary layer & column values for surface AQI.",
      chips: ["CNN-LSTM", "XGBoost/RF", "PBL Layer", "Model Ready"]
    },
    {
      icon: <AreaChart size={16} />,
      title: "5. Surface Output",
      subtitle: "Surface AQI",
      desc: "Generates calibrated surface AQI contours and alerts command.",
      chips: ["Surface AQI", "HCHO Hotspots", "Risk Class", "Report Ready"]
    }
  ];

  return (
    <div id="pipeline-panel" className="panel" style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div className="panel-header" style={{ marginBottom: '0.75rem' }}>
        <h2 className="panel-title">
          <Layers size={18} />
          <span>Satellite-to-Ground Calibration Pipeline</span>
          <span className="panel-subtitle">Real-time Data Processing Stack</span>
        </h2>
      </div>

      <div className="pipeline-container">
        {steps.map((step, index) => (
          <div className="pipeline-node" key={index}>
            <div className="pipeline-node-icon">
              {step.icon}
            </div>
            <div className="pipeline-node-content">
              <div className="pipeline-node-header" style={{ marginBottom: '0.2rem' }}>
                <span className="pipeline-node-title">{step.title}</span>
                <span className="pipeline-node-tag font-mono">{step.subtitle}</span>
              </div>
              <p className="pipeline-node-desc" style={{ marginBottom: '0.4rem', fontSize: '0.68rem', lineHeight: '1.3' }}>{step.desc}</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem', marginTop: 'auto' }}>
                {step.chips.map((chip, idx) => (
                  <span key={idx} style={{ 
                    fontSize: '0.55rem', 
                    padding: '1px 4px', 
                    background: 'rgba(6, 182, 212, 0.05)', 
                    border: '1px solid rgba(6, 182, 212, 0.2)', 
                    color: 'var(--accent-cyan)', 
                    borderRadius: '2px', 
                    whiteSpace: 'nowrap',
                    fontFamily: 'var(--font-mono)'
                  }}>
                    {chip}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Pipeline;
