import { useState, useEffect, useCallback } from 'react';
import { LocationConfig, monitoredLocations } from '../data/monitoredLocations';
import { fetchHistoricalBaselines } from '../services/openMeteoHistoricalService';
import { HistoricalBaselineData, computeWeatherAnomalies } from '../utils/weatherAnomalyMapper';
import { NormalizedWeatherData } from '../utils/weatherMapper';

export const useHistoricalWeatherBaseline = (
  liveWeather: Record<string, NormalizedWeatherData>,
  locations: LocationConfig[] = monitoredLocations,
  refreshIntervalMs = 24 * 60 * 60 * 1000 // 24 hours
) => {
  const [rawBaselineData, setRawBaselineData] = useState<Record<string, HistoricalBaselineData>>({});
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const loadBaseline = useCallback(async (force = false) => {
    if (locations.length === 0) return;
    setLoading(true);
    setError(null);
    try {
      const results = await fetchHistoricalBaselines(locations, force);
      setRawBaselineData(results);
    } catch (err: any) {
      setError(err.message || "Historical baseline unavailable.");
    } finally {
      setLoading(false);
    }
  }, [locations]);

  // Initial fetch on mount or locations change
  useEffect(() => {
    loadBaseline();
  }, [loadBaseline]);

  // Periodic refresh
  useEffect(() => {
    if (refreshIntervalMs <= 0) return;
    const interval = setInterval(() => {
      loadBaseline();
    }, refreshIntervalMs);
    return () => clearInterval(interval);
  }, [loadBaseline, refreshIntervalMs]);

  // Dynamic anomaly calculation: runs whenever rawBaselineData or liveWeather updates
  const [baselineDataWithAnomalies, setBaselineDataWithAnomalies] = useState<Record<string, HistoricalBaselineData>>({});

  useEffect(() => {
    const updated: Record<string, HistoricalBaselineData> = {};
    Object.keys(rawBaselineData).forEach(id => {
      const baseObj = rawBaselineData[id];
      const liveObj = liveWeather[id];
      if (baseObj && liveObj && liveObj.current) {
        const anomalies = computeWeatherAnomalies(baseObj.baseline, liveObj);
        updated[id] = {
          ...baseObj,
          anomalies
        };
      } else {
        updated[id] = baseObj;
      }
    });
    setBaselineDataWithAnomalies(updated);
  }, [rawBaselineData, liveWeather]);

  const refresh = () => loadBaseline(true);

  return {
    baselineData: baselineDataWithAnomalies,
    loading,
    error,
    refresh
  };
};
