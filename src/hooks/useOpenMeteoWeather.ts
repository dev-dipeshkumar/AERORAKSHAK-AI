import { useState, useEffect, useCallback } from 'react';
import { LocationConfig, monitoredLocations } from '../data/monitoredLocations';
import { fetchLocationsWeather } from '../services/openMeteoService';
import { NormalizedWeatherData } from '../utils/weatherMapper';

export const useOpenMeteoWeather = (
  locations: LocationConfig[] = monitoredLocations,
  refreshIntervalMs = 12 * 60 * 1000 // default 12 minutes
) => {
  const [weatherData, setWeatherData] = useState<Record<string, NormalizedWeatherData>>({});
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const loadWeather = useCallback(async (force = false) => {
    if (locations.length === 0) return;
    setLoading(true);
    setError(null);
    try {
      const results = await fetchLocationsWeather(locations, force);
      setWeatherData(results);
    } catch (err: any) {
      setError(err.message || "Weather feed unavailable");
    } finally {
      setLoading(false);
    }
  }, [locations]);

  // Initial fetch on mount or locations change
  useEffect(() => {
    loadWeather();
  }, [loadWeather]);

  // Periodic auto-refresh every 10-15 minutes
  useEffect(() => {
    if (refreshIntervalMs <= 0) return;

    const interval = setInterval(() => {
      loadWeather();
    }, refreshIntervalMs);

    return () => clearInterval(interval);
  }, [loadWeather, refreshIntervalMs]);

  const refresh = () => loadWeather(true);

  return {
    weatherData,
    loading,
    error,
    refresh
  };
};
