import React from 'react';
import { AlertOctagon, ShieldAlert, ChevronRight } from 'lucide-react';

const HotspotsPanel = ({ hotspots, cities, selectedCity, onSelectCity }) => {
  
  const handleCardClick = (hotspot) => {
    // Find matching city to select globally
    const matchedCity = cities.find(
      c => c.name.toLowerCase().includes(hotspot.city.toLowerCase()) || 
           hotspot.city.toLowerCase().includes(c.name.toLowerCase())
    );
    if (matchedCity) {
      onSelectCity(matchedCity);
    }
  };

  return (
    <div className="panel hotspots-panel">
      <div className="panel-header">
        <h2 className="panel-title">
          <ShieldAlert size={18} style={{ color: 'var(--color-critical)' }} />
          <span>Active Hotspots</span>
          <span className="panel-subtitle">Top 5 Critical Zones Detected</span>
        </h2>
      </div>

      <div className="hotspots-list">
        {hotspots.map((hotspot, index) => {
          const isSelected = selectedCity && selectedCity.name.toLowerCase().includes(hotspot.city.toLowerCase());
          const badgeClass = hotspot.risk === 'Critical' ? 'hotspot-badge-critical' : 'hotspot-badge-high';
          
          return (
            <div 
              key={index} 
              className={`hotspot-card ${isSelected ? 'selected' : ''}`}
              onClick={() => handleCardClick(hotspot)}
            >
              <div className="hotspot-card-top">
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span className="hotspot-region">{hotspot.region}</span>
                  <span className="hotspot-city-tag">{hotspot.city}</span>
                </div>
                <span className={`hotspot-badge ${badgeClass}`}>
                  {hotspot.risk}
                </span>
              </div>

              <div className="hotspot-card-metrics">
                <div>
                  AQI: <span className="hotspot-metric-val">{hotspot.aqi}</span>
                </div>
                <div>
                  HCHO: <span className="hotspot-metric-val">{hotspot.hcho} ppb</span>
                </div>
                <div>
                  Confidence: <span className="hotspot-metric-val">{hotspot.confidence}%</span>
                </div>
              </div>

              {/* Confidence Mini Progress Bar */}
              <div style={{ width: '100%', height: '4px', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: '2px', overflow: 'hidden' }}>
                <div 
                  style={{ 
                    width: `${hotspot.confidence}%`, 
                    height: '100%', 
                    backgroundColor: hotspot.risk === 'Critical' ? 'var(--color-critical)' : 'var(--color-high)',
                    borderRadius: '2px' 
                  }}
                ></div>
              </div>

              <div className="hotspot-action-desc">
                <strong>Admin Action:</strong> {hotspot.action}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default HotspotsPanel;
