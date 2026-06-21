import { CurrentWeather, NormalizedWeatherData } from './weatherMapper';

export interface WeatherBaseline {
  meanTemperature: number;
  meanHumidity: number;
  meanWindSpeed: number;
  dominantWindDirection: number;
  meanPressure: number;
  meanPblHeight: number;
  totalPrecipitation: number;
  meanVisibility: number;
}

export interface WeatherAnomalies {
  temperatureAnomalyC: number;
  humidityAnomalyPct: number;
  windSpeedAnomalyKmh: number;
  pressureAnomalyHpa: number;
  pblAnomalyM: number;
  precipitationAnomalyMm: number;
  visibilityAnomalyKm: number;
  anomalyScore?: number;
  anomalyLabel?: 'NORMAL' | 'ELEVATED' | 'HIGH' | 'EXTREME';
  anomalyInterpretation?: string;
}

export interface HistoricalBaselineData {
  locationId: string;
  latitude: number;
  longitude: number;
  startDate: string;
  endDate: string;
  baseline: WeatherBaseline;
  anomalies: WeatherAnomalies | null;
  lastUpdated: string;
  source: 'live' | 'cache';
}

export const computeHistoricalBaseline = (
  locationId: string,
  raw: any,
  source: 'live' | 'cache' = 'live'
): HistoricalBaselineData => {
  const hourly = raw.hourly;
  
  const temps = hourly.temperature_2m || [];
  const hums = hourly.relative_humidity_2m || [];
  const winds = hourly.wind_speed_10m || [];
  const dirs = hourly.wind_direction_10m || [];
  const pressures = hourly.surface_pressure || [];
  const pbls = hourly.boundary_layer_height || [];
  const precips = hourly.precipitation || [];
  const visibilities = hourly.visibility || [];
  
  const mean = (arr: number[]) => {
    const valid = arr.filter(x => x !== null && x !== undefined);
    return valid.length > 0 ? valid.reduce((a, b) => a + b, 0) / valid.length : 0;
  };
  
  // Trignometric angle resolution for dominant wind direction
  let dominantWindDirection = 0;
  const validDirs = dirs.filter((d: any) => d !== null && d !== undefined);
  if (validDirs.length > 0) {
    let sumSin = 0;
    let sumCos = 0;
    validDirs.forEach((deg: number) => {
      const rad = (deg * Math.PI) / 180;
      sumSin += Math.sin(rad);
      sumCos += Math.cos(rad);
    });
    dominantWindDirection = Math.round((Math.atan2(sumSin, sumCos) * 180) / Math.PI);
    if (dominantWindDirection < 0) {
      dominantWindDirection += 360;
    }
  }

  const baseline: WeatherBaseline = {
    meanTemperature: Number(mean(temps).toFixed(1)),
    meanHumidity: Math.round(mean(hums)),
    meanWindSpeed: Number(mean(winds).toFixed(1)),
    dominantWindDirection,
    meanPressure: Number(mean(pressures).toFixed(1)),
    meanPblHeight: Math.round(mean(pbls)),
    totalPrecipitation: Number(precips.filter((p: any) => p !== null && p !== undefined).reduce((a: number, b: number) => a + b, 0).toFixed(1)),
    meanVisibility: Number((mean(visibilities) / 1000).toFixed(1))
  };

  return {
    locationId,
    latitude: raw.latitude,
    longitude: raw.longitude,
    startDate: raw.start_date || '',
    endDate: raw.end_date || '',
    baseline,
    anomalies: null,
    lastUpdated: new Date().toISOString(),
    source
  };
};

export const computeWeatherAnomalies = (
  baseline: WeatherBaseline,
  currentWeather: NormalizedWeatherData
): WeatherAnomalies => {
  const current = currentWeather.current;
  const currentPbl = currentWeather.hourly?.boundaryLayerHeight?.[0] ?? 800;
  const currentVisibility = (currentWeather.hourly?.visibility?.[0] ?? 10000) / 1000; // convert to km
  
  const tempAnomaly = Number((current.temperature - baseline.meanTemperature).toFixed(1));
  const humAnomaly = Math.round(current.humidity - baseline.meanHumidity);
  const windAnomaly = Number((current.windSpeed - baseline.meanWindSpeed).toFixed(1));
  const pressAnomaly = Number((current.surfacePressure - baseline.meanPressure).toFixed(1));
  const pblAnomaly = Math.round(currentPbl - baseline.meanPblHeight);
  const precipAnomaly = Number((current.precipitation - baseline.totalPrecipitation).toFixed(1));
  const visAnomaly = Number((currentVisibility - baseline.meanVisibility).toFixed(1));

  // Compute Weather Anomaly Score (0 to 100)
  const tScore = Math.min(100, (Math.abs(tempAnomaly) / 10) * 100);
  const hScore = Math.min(100, (Math.abs(humAnomaly) / 40) * 100);
  const wScore = Math.min(100, (Math.abs(windAnomaly) / 15) * 100);
  const pScore = Math.min(100, (Math.abs(pressAnomaly) / 10) * 100);
  const pblScore = Math.min(100, (Math.abs(pblAnomaly) / 500) * 100);
  const precipScore = Math.min(100, (Math.abs(precipAnomaly) / 10) * 100);

  const anomalyScore = Math.round(
    tScore * 0.15 +
    hScore * 0.15 +
    wScore * 0.20 +
    pScore * 0.10 +
    pblScore * 0.20 +
    precipScore * 0.20
  );

  let anomalyLabel: 'NORMAL' | 'ELEVATED' | 'HIGH' | 'EXTREME' = 'NORMAL';
  if (anomalyScore >= 75) {
    anomalyLabel = 'EXTREME';
  } else if (anomalyScore >= 50) {
    anomalyLabel = 'HIGH';
  } else if (anomalyScore >= 25) {
    anomalyLabel = 'ELEVATED';
  }

  // Interpret dynamic conditions
  let anomalyInterpretation = "Current meteorology aligns closely with historical seasonal norms.";
  if (pblAnomaly < -150) {
    anomalyInterpretation = "Low boundary layer height may trap pollutants near surface.";
  } else if (windAnomaly > 5) {
    anomalyInterpretation = "Current meteorology is favorable for smoke transport.";
  } else if (windAnomaly < -5) {
    anomalyInterpretation = "Low wind velocity inhibits horizontal pollutant dispersion.";
  } else if (precipAnomaly > 2.0) {
    anomalyInterpretation = "Active precipitation anomaly supports wet scavenging of particles.";
  }

  return {
    temperatureAnomalyC: tempAnomaly,
    humidityAnomalyPct: humAnomaly,
    windSpeedAnomalyKmh: windAnomaly,
    pressureAnomalyHpa: pressAnomaly,
    pblAnomalyM: pblAnomaly,
    precipitationAnomalyMm: precipAnomaly,
    visibilityAnomalyKm: visAnomaly,
    anomalyScore,
    anomalyLabel,
    anomalyInterpretation
  };
};
