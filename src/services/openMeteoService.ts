import { NormalizedWeatherData, mapOpenMeteoResponse } from '../utils/weatherMapper';
import { LocationConfig } from '../data/monitoredLocations';

const CACHE_KEY_PREFIX = 'aerorakshak_weather_';
const CACHE_EXPIRY_MS = 10 * 60 * 1000; // 10 minutes

export interface CachedData {
  timestamp: number;
  data: any;
}

export const fetchLocationsWeather = async (
  locations: LocationConfig[],
  forceRefresh = false
): Promise<Record<string, NormalizedWeatherData>> => {
  const result: Record<string, NormalizedWeatherData> = {};
  const locationsToFetch: LocationConfig[] = [];

  // 1. Try to load from localStorage Cache first
  for (const loc of locations) {
    const cached = localStorage.getItem(`${CACHE_KEY_PREFIX}${loc.id}`);
    if (cached && !forceRefresh) {
      try {
        const parsed: CachedData = JSON.parse(cached);
        const age = Date.now() - parsed.timestamp;
        if (age < CACHE_EXPIRY_MS) {
          result[loc.id] = {
            ...mapOpenMeteoResponse(loc.id, parsed.data, 'cache'),
            lastUpdated: new Date(parsed.timestamp).toISOString()
          };
          continue;
        }
      } catch (e) {
        console.warn(`Failed to parse cache for location ${loc.id}:`, e);
      }
    }
    locationsToFetch.push(loc);
  }

  // 2. Fetch missing locations from Open-Meteo API
  if (locationsToFetch.length > 0) {
    try {
      const lats = locationsToFetch.map(l => l.lat).join(',');
      const lngs = locationsToFetch.map(l => l.lng).join(',');

      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lngs}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,cloud_cover,pressure_msl,surface_pressure,wind_speed_10m,wind_direction_10m,wind_gusts_10m&hourly=temperature_2m,relative_humidity_2m,wind_speed_10m,wind_direction_10m,wind_gusts_10m,boundary_layer_height,pressure_msl,surface_pressure,visibility,cloud_cover,precipitation,precipitation_probability&forecast_hours=24&timezone=auto&wind_speed_unit=kmh&precipitation_unit=mm`;

      const response = await fetch(url);
      if (!response.ok) {
        throw new Error("Weather feed unavailable");
      }

      const data = await response.json();
      const rawResults = Array.isArray(data) ? data : [data];

      locationsToFetch.forEach((loc, index) => {
        const raw = rawResults[index];
        if (raw) {
          const mapped = mapOpenMeteoResponse(loc.id, raw, 'live');
          result[loc.id] = mapped;

          // Save to Cache
          const cachePayload: CachedData = {
            timestamp: Date.now(),
            data: raw
          };
          localStorage.setItem(`${CACHE_KEY_PREFIX}${loc.id}`, JSON.stringify(cachePayload));
        }
      });
    } catch (err) {
      console.error("Open-Meteo fetch failed:", err);
      // Fallback: If fetch fails, try to load expired cache as fallback
      for (const loc of locationsToFetch) {
        const cached = localStorage.getItem(`${CACHE_KEY_PREFIX}${loc.id}`);
        if (cached) {
          try {
            const parsed: CachedData = JSON.parse(cached);
            result[loc.id] = {
              ...mapOpenMeteoResponse(loc.id, parsed.data, 'cache'),
              lastUpdated: new Date(parsed.timestamp).toISOString()
            };
          } catch (e) {
            // No cache available
          }
        }
      }

      if (Object.keys(result).length === 0) {
        throw new Error("Weather feed unavailable");
      }
    }
  }

  return result;
};
