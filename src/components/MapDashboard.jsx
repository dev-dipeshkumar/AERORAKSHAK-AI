import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Map, ZoomIn, ZoomOut, Maximize2 } from 'lucide-react';

const MapDashboard = ({ cities, selectedCity, onSelectCity, plumeEnabled, plumeParams, weatherData }) => {
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const markersGroupRef = useRef(null);
  const plumeLayersRef = useRef([]);

  // Initialize Map
  useEffect(() => {
    if (mapContainerRef.current && !mapRef.current) {
      // Centered on central India
      const map = L.map(mapContainerRef.current, {
        center: [22.8000, 79.5000],
        zoom: 5,
        minZoom: 4,
        maxZoom: 8,
        zoomControl: false,
        attributionControl: false
      });

      // Dark styled tiles using openstreetmap with our CSS filter layer
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);

      // Define Regional GIS Overlay Polygons (Bhartiya Antariksh PS3 Objective-2)
      const igpCoords = [
        [31.2, 74.0], [30.8, 77.5], [28.2, 81.5], [26.0, 85.5], [25.0, 88.5],
        [23.8, 88.0], [24.8, 84.5], [26.5, 80.5], [28.8, 76.5], [30.2, 73.8]
      ];
      const forestCoords = [
        [23.8, 77.8], [24.2, 81.8], [23.2, 84.8], [21.8, 86.5], [19.5, 85.5],
        [19.8, 81.8], [21.5, 78.2]
      ];

      // Indo-Gangetic Plain overlay (Agricultural Stubble Burning Corridor)
      const igpLayer = L.polygon(igpCoords, {
        color: 'var(--accent-orange)',
        fillColor: 'var(--accent-orange)',
        fillOpacity: 0.03,
        weight: 1.2,
        dashArray: '5, 5'
      }).addTo(map);
      
      igpLayer.bindTooltip(
        "<b>Indo-Gangetic Plain (IGP) Biomass Belt</b><br/>" +
        "MODIS Active Fires: 842 Hotspots (Stubble Burning)<br/>" +
        "Spatio-Temporal Correlation (r): 0.884 (Strong Positive)<br/>" +
        "Atmospheric Trajectory: NW-to-SE Transport Corridor",
        { sticky: true }
      );

      // Central Indian Forest Fire Belt overlay
      const forestLayer = L.polygon(forestCoords, {
        color: 'var(--color-critical)',
        fillColor: 'var(--color-critical)',
        fillOpacity: 0.03,
        weight: 1.2,
        dashArray: '5, 5'
      }).addTo(map);
      
      forestLayer.bindTooltip(
        "<b>Central Indian Forest Fire Zone</b><br/>" +
        "VIIRS Thermal Pixels: 2,416 anomalies (Forest Fire season)<br/>" +
        "Primary Source: Seasonal Deciduous Biomass Burning",
        { sticky: true }
      );

      // Create group for markers
      const markersGroup = L.layerGroup().addTo(map);
      markersGroupRef.current = markersGroup;
      mapRef.current = map;
    }

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  // Update Markers when cities or selectedCity changes
  useEffect(() => {
    if (!mapRef.current || !markersGroupRef.current) return;

    // Clear existing markers
    markersGroupRef.current.clearLayers();

    cities.forEach(city => {
      const isSelected = selectedCity && selectedCity.id === city.id;
      const riskClass = city.risk.toLowerCase();

      // Custom pulsing HTML/CSS divIcon marker
      const customIcon = L.divIcon({
        className: `custom-leaflet-marker marker-${riskClass} ${isSelected ? 'marker-selected' : ''}`,
        html: `
          <div class="marker-pulse" style="background-color: var(--color-${riskClass});"></div>
          <div class="marker-pin" style="background-color: var(--color-${riskClass}); transform: ${isSelected ? 'scale(1.4)' : 'scale(1)'}; border: ${isSelected ? '2px solid #00f0ff' : '2px solid #ffffff'}"></div>
        `,
        iconSize: [24, 24],
        iconAnchor: [12, 12]
      });

      const popupContent = `
        <div class="popup-wrapper">
          <div class="popup-header">${city.name}</div>
          <div class="popup-row">
            <span class="popup-label">Risk Category:</span>
            <span class="popup-value popup-risk-badge" style="background-color: rgba(${
              riskClass === 'critical' ? '239, 68, 68' :
              riskClass === 'high' ? '249, 115, 22' :
              riskClass === 'moderate' ? '234, 179, 8' : '16, 185, 129'
            }, 0.2); color: var(--color-${riskClass}); border: 1px solid var(--color-${riskClass})">${city.risk}</span>
          </div>
          <div class="popup-row">
            <span class="popup-label">Calibrated AQI:</span>
            <span class="popup-value" style="color: var(--color-${riskClass})">${city.aqi}</span>
          </div>
          <div class="popup-row">
            <span class="popup-label">HCHO Density:</span>
            <span class="popup-value" style="color: var(--accent-cyan)">${city.hcho} ppb</span>
          </div>
          <div class="popup-row">
            <span class="popup-label">Conf. Score:</span>
            <span class="popup-value" style="color: #ffffff">${city.confidence}%</span>
          </div>
          <div class="popup-cause"><strong>Likely Cause:</strong> ${city.cause}</div>
          <div class="popup-action"><strong>Active Advisory:</strong> ${city.action}</div>
        </div>
      `;

      const marker = L.marker([city.lat, city.lng], { icon: customIcon });
      
      // Bind Leaflet popup
      marker.bindPopup(popupContent, {
        maxWidth: 260,
        closeButton: false
      });

      // Handle marker click (Select city in React state)
      marker.on('click', () => {
        onSelectCity(city);
      });

      marker.addTo(markersGroupRef.current);

      // Draw CPCB Urban Monitoring Range Circle around each active station (Objective-1 Calibration Grid)
      L.circle([city.lat, city.lng], {
        radius: 40000, // 40 km calibration grid radius
        color: '#06b6d4',
        weight: 0.8,
        dashArray: '3, 5',
        fill: true,
        fillColor: '#06b6d4',
        fillOpacity: 0.015,
        interactive: false
      }).addTo(markersGroupRef.current);

      // Keep popup open if selected
      if (isSelected) {
        setTimeout(() => {
          marker.openPopup();
        }, 100);
      }
    });
  }, [cities, selectedCity, onSelectCity]);

  // Fly to selected city
  useEffect(() => {
    if (mapRef.current && selectedCity) {
      mapRef.current.flyTo([selectedCity.lat, selectedCity.lng], 6, {
        duration: 1.2,
        easeLinearity: 0.25
      });
    }
  }, [selectedCity]);

  // Plume Dispersion Overlay Effect
  useEffect(() => {
    // Clear existing plume overlays
    if (plumeLayersRef.current) {
      plumeLayersRef.current.forEach(layer => {
        if (mapRef.current) mapRef.current.removeLayer(layer);
      });
      plumeLayersRef.current = [];
    }

    if (!mapRef.current || !plumeEnabled || !selectedCity) return;

    const drawPlume = (contours) => {
      if (!mapRef.current) return;
      
      const styles = {
        core: { color: 'var(--color-critical)', fillColor: 'var(--color-critical)', fillOpacity: 0.45, weight: 1.5, dashArray: 'none' },
        mid: { color: 'var(--color-high)', fillColor: 'var(--color-high)', fillOpacity: 0.25, weight: 1.2, dashArray: '4, 4' },
        outer: { color: 'var(--accent-cyan)', fillColor: 'var(--accent-cyan)', fillOpacity: 0.12, weight: 1, dashArray: '3, 6' }
      };

      // Draw Outer, then Mid, then Core to ensure correct SVG stacking order
      ['outer', 'mid', 'core'].forEach(layerKey => {
        const coords = contours[layerKey];
        if (coords && coords.length > 0) {
          const poly = L.polygon(coords, styles[layerKey]).addTo(mapRef.current);
          plumeLayersRef.current.push(poly);
        }
      });
    };

    // Native JS fallback generator if API fails or backend is offline
    const generateLocalPlumeContours = () => {
      const getLocalContour = (threshold) => {
        const windDirToRad = ((plumeParams.windDirection + 180) % 360) * Math.PI / 180;
        const metersPerDegreeLat = 111120.0;
        const metersPerDegreeLng = 111120.0 * Math.cos(selectedCity.lat * Math.PI / 180);
        
        const rightPoints = [];
        const leftPoints = [];
        
        const PG_PARAMS = {
          A: { ay: 213.0, by: 0.894, az: 440.8, bz: 1.941 },
          B: { ay: 156.0, by: 0.894, az: 106.6, bz: 1.149 },
          C: { ay: 104.0, by: 0.894, az: 61.0,  bz: 0.911 },
          D: { ay: 68.0,  by: 0.894, az: 33.2,  bz: 0.725 },
          E: { ay: 50.5,  by: 0.894, az: 22.8,  bz: 0.678 },
          F: { ay: 34.0,  by: 0.894, az: 14.35, bz: 0.740 }
        };
        
        const p = PG_PARAMS[plumeParams.stabilityClass] || PG_PARAMS['D'];
        const distances = [];
        for (let d = 20; d <= 4000; d += 100) distances.push(d);
        
        distances.forEach(x => {
          const x_km = Math.max(0.01, x / 1000.0);
          const sigma_y = p.ay * Math.pow(x_km, p.by);
          const sigma_z = p.az * Math.pow(x_km, p.bz);
          
          const exponent = -Math.pow(plumeParams.stackHeight, 2) / (2 * Math.pow(sigma_z, 2));
          const c0 = (plumeParams.emissionRate / (Math.PI * plumeParams.windSpeed * sigma_y * sigma_z)) * Math.exp(exponent);
          
          if (c0 > threshold) {
            const y_max = sigma_y * Math.sqrt(2 * Math.log(c0 / threshold));
            
            const de_r = x * Math.sin(windDirToRad) + y_max * Math.cos(windDirToRad);
            const dn_r = x * Math.cos(windDirToRad) - y_max * Math.sin(windDirToRad);
            const lat_r = selectedCity.lat + (dn_r / metersPerDegreeLat);
            const lng_r = selectedCity.lng + (de_r / metersPerDegreeLng);
            rightPoints.push([lat_r, lng_r]);
            
            const de_l = x * Math.sin(windDirToRad) - y_max * Math.cos(windDirToRad);
            const dn_l = x * Math.cos(windDirToRad) + y_max * Math.sin(windDirToRad);
            const lat_l = selectedCity.lat + (dn_l / metersPerDegreeLat);
            const lng_l = selectedCity.lng + (de_l / metersPerDegreeLng);
            leftPoints.push([lat_l, lng_l]);
          }
        });
        
        if (rightPoints.length === 0) return [];
        return [[selectedCity.lat, selectedCity.lng], ...rightPoints, ...leftPoints.reverse(), [selectedCity.lat, selectedCity.lng]];
      };

      return {
        core: getLocalContour(5.0),
        mid: getLocalContour(1.5),
        outer: getLocalContour(0.3)
      };
    };

    const fetchPlumeContours = async () => {
      try {
        const response = await fetch('http://127.0.0.1:5000/api/dispersion', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            lat: selectedCity.lat,
            lng: selectedCity.lng,
            emission_rate: plumeParams.emissionRate,
            stack_height: plumeParams.stackHeight,
            stability_class: plumeParams.stabilityClass,
            wind_speed: plumeParams.windSpeed,
            wind_direction: plumeParams.windDirection
          })
        });
        if (!response.ok) throw new Error("Dispersion API offline");
        const contours = await response.json();
        drawPlume(contours);
      } catch (err) {
        // Fallback to local JS simulation
        const localContours = generateLocalPlumeContours();
        drawPlume(localContours);
      }
    };

    fetchPlumeContours();

    return () => {
      if (plumeLayersRef.current) {
        plumeLayersRef.current.forEach(layer => {
          if (mapRef.current) mapRef.current.removeLayer(layer);
        });
        plumeLayersRef.current = [];
      }
    };
  }, [plumeEnabled, plumeParams, selectedCity]);

  // Map controls handlers
  const handleZoomIn = () => {
    if (mapRef.current) mapRef.current.zoomIn();
  };

  const handleZoomOut = () => {
    if (mapRef.current) mapRef.current.zoomOut();
  };

  const handleRecenter = () => {
    if (mapRef.current) {
      mapRef.current.flyTo([22.8000, 79.5000], 5, { duration: 1 });
    }
  };

  const handleIGPView = () => {
    if (mapRef.current) {
      mapRef.current.flyTo([28.5000, 80.0000], 6, { duration: 1 });
    }
  };

  const handleCityView = () => {
    if (mapRef.current && selectedCity) {
      mapRef.current.flyTo([selectedCity.lat, selectedCity.lng], 7, { duration: 1 });
    }
  };

  const getWindIntensityLabel = (speedMs) => {
    if (speedMs < 2) return "CALM";
    if (speedMs < 6) return "MODERATE";
    if (speedMs < 10) return "FRESH";
    return "STRONG";
  };

  return (
    <div className="panel" style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
      <div className="panel-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 className="panel-title">
          <Map size={18} />
          <span>National Intelligence Radar</span>
          <span className="panel-subtitle">Calibrated Surface AQI Overlay</span>
        </h2>
        
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <span style={{ padding: '2px 6px', fontSize: '0.6rem', borderRadius: '3px', background: 'rgba(139, 92, 246, 0.15)', border: '1px solid #8b5cf6', color: '#c084fc', fontWeight: 'bold', marginRight: '0.5rem' }} title="Source: Project satellite intelligence layer / Type: Derived / simulated / model-calibrated demo layer">SATELLITE LAYER</span>
          <button 
            onClick={handleZoomIn}
            className="btn-telemetry" 
            style={{ padding: '0.25rem 0.5rem', fontSize: '0.7rem' }}
            title="Zoom In"
          >
            <ZoomIn size={12} />
          </button>
          <button 
            onClick={handleZoomOut}
            className="btn-telemetry" 
            style={{ padding: '0.25rem 0.5rem', fontSize: '0.7rem' }}
            title="Zoom Out"
          >
            <ZoomOut size={12} />
          </button>
          <button 
            onClick={handleRecenter}
            className="btn-telemetry" 
            style={{ padding: '0.25rem 0.75rem', fontSize: '0.7rem' }}
            title="Recenter India Map"
          >
            <Maximize2 size={12} />
            <span style={{ marginLeft: '2px' }}>Recenter</span>
          </button>
        </div>
      </div>

      {/* Map Mode & Region Context Controls */}
      <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.4rem 0.8rem', background: 'rgba(0,0,0,0.15)', borderBottom: '1px solid rgba(255,255,255,0.05)', fontSize: '0.7rem', flexWrap: 'wrap', gap: '0.5rem', fontFamily: 'var(--font-title)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <span style={{ color: 'var(--text-muted)' }}>📍 REGION PROFILE:</span>
          <span style={{ color: 'var(--accent-orange)', fontWeight: 'bold' }}>Indo-Gangetic Plain / North India</span>
        </div>
        <div style={{ display: 'flex', gap: '0.4rem' }}>
          <button 
            onClick={handleRecenter}
            className="btn-telemetry" 
            style={{ padding: '0.2rem 0.5rem', fontSize: '0.65rem' }}
          >
            India View
          </button>
          <button 
            onClick={handleIGPView}
            className="btn-telemetry" 
            style={{ padding: '0.2rem 0.5rem', fontSize: '0.65rem' }}
          >
            IGP View
          </button>
          <button 
            onClick={handleCityView}
            disabled={!selectedCity}
            className="btn-telemetry" 
            style={{ padding: '0.2rem 0.5rem', fontSize: '0.65rem', opacity: selectedCity ? 1 : 0.5 }}
          >
            City View
          </button>
        </div>
      </div>
      
      <div className="map-container-wrapper" style={{ position: 'relative' }}>
        <div ref={mapContainerRef}></div>

        {/* Real-time Meteorological HUD Badge */}
        {weatherData && weatherData.current && (
          <div className="map-hud-overlay font-mono no-print" style={{
            position: 'absolute',
            bottom: '15px',
            left: '15px',
            zIndex: 1000,
            background: 'rgba(5, 8, 20, 0.85)',
            border: '1px solid var(--border-glow)',
            backdropFilter: 'blur(4px)',
            padding: '0.6rem 0.8rem',
            borderRadius: '4px',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.4rem',
            boxShadow: '0 4px 20px rgba(0,0,0,0.5)',
            pointerEvents: 'none'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '0.25rem', gap: '1.5rem' }}>
              <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 'bold' }}>MET WEATHER HUDS</span>
              {weatherData.source === 'cache' ? (
                <span style={{ padding: '1px 4px', fontSize: '0.5rem', borderRadius: '2px', background: 'rgba(249, 115, 22, 0.15)', border: '1px solid var(--accent-orange)', color: 'var(--accent-orange)', fontWeight: 'bold' }} title="Source: Open-Meteo Forecast API / Type: Live forecast/model weather feed (Cached)">CACHED</span>
              ) : (
                <span style={{ padding: '1px 4px', fontSize: '0.5rem', borderRadius: '2px', background: 'rgba(6, 182, 212, 0.15)', border: '1px solid var(--accent-cyan)', color: 'var(--accent-cyan)', fontWeight: 'bold' }} title="Source: Open-Meteo Forecast API / Type: Live forecast/model weather feed">METEO LIVE</span>
              )}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', color: '#fff' }}>
              <span>WIND FIELD:</span>
              <span style={{ color: 'var(--accent-cyan)' }}>{(weatherData.current.windSpeed / 3.6).toFixed(1)} m/s</span>
              <span style={{ 
                display: 'inline-flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                transform: `rotate(${weatherData.current.windDirection}deg)`, 
                color: 'var(--accent-orange)', 
                fontWeight: 'bold',
                fontSize: '0.9rem' 
              }}>↑</span>
              <span style={{ 
                fontSize: '0.6rem', 
                padding: '0.1rem 0.3rem', 
                borderRadius: '2px', 
                background: 'rgba(255,255,255,0.1)', 
                color: 'var(--text-secondary)' 
              }}>
                {getWindIntensityLabel(weatherData.current.windSpeed / 3.6)}
              </span>
            </div>
            <div style={{ display: 'flex', gap: '0.4rem', fontSize: '0.65rem' }}>
              <span style={{ padding: '2px 4px', background: 'rgba(6, 182, 212, 0.08)', border: '1px solid rgba(6, 182, 212, 0.2)', borderRadius: '2px', color: 'var(--accent-cyan)' }}>
                ☁ CLOUDS: {weatherData.current.cloudCover}%
              </span>
              <span style={{ padding: '2px 4px', background: 'rgba(249, 115, 22, 0.08)', border: '1px solid rgba(249, 115, 22, 0.2)', borderRadius: '2px', color: 'var(--accent-orange)' }}>
                ☔ RAIN PROB: {weatherData.hourly?.precipitationProbability?.[0] ?? 0}%
              </span>
            </div>
          </div>
        )}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.75rem', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <span>Risk Index:</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: 'var(--color-low)' }}></span> Low
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: 'var(--color-moderate)' }}></span> Mod
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: 'var(--color-high)' }}></span> High
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: 'var(--color-critical)' }}></span> Critical
          </span>
        </div>
        <div className="font-mono" style={{ color: 'var(--accent-cyan)' }}>
          {selectedCity ? `TRACKING: ${selectedCity.name.toUpperCase()} [${selectedCity.lat.toFixed(2)}°N, ${selectedCity.lng.toFixed(2)}°E]` : 'RADAR SYSTEM READY'}
        </div>
      </div>
    </div>
  );
};

export default MapDashboard;
