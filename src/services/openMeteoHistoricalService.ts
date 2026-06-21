import { LocationConfig } from '../data/monitoredLocations';
import { HistoricalBaselineData, computeHistoricalBaseline } from '../utils/weatherAnomalyMapper';

const CACHE_KEY_PREFIX = 'aerorakshak_historical_';
const CACHE_EXPIRY_MS = 24 * 60 * 60 * 1000; // 24 hours

export interface CachedHistoricalData {
  timestamp: number;
  data: any;
}

const getHistoricalDateRange = () => {
  // Target same day last year based on system time
  const date = new Date();
  date.setFullYear(date.getFullYear() - 1);
  const dateString = date.toISOString().split('T')[0];
  return { start: dateString, end: dateString };
};

export const fetchHistoricalBaselines = async (
  locations: LocationConfig[],
  forceRefresh = false
): Promise<Record<string, HistoricalBaselineData>> => {
  const result: Record<string, HistoricalBaselineData> = {};
  const locationsToFetch: LocationConfig[] = [];

  // 1. Check Local Cache
  for (const loc of locations) {
    const cached = localStorage.getItem(`${CACHE_KEY_PREFIX}${loc.id}`);
    if (cached && !forceRefresh) {
      try {
        const parsed: CachedHistoricalData = JSON.parse(cached);
        const age = Date.now() - parsed.timestamp;
        if (age < CACHE_EXPIRY_MS) {
          result[loc.id] = {
            ...computeHistoricalBaseline(loc.id, parsed.data, 'cache'),
            lastUpdated: new Date(parsed.timestamp).toISOString()
          };
          continue;
        }
      } catch (e) {
        console.warn(`Failed to parse historical cache for ${loc.id}:`, e);
      }
    }
    locationsToFetch.push(loc);
  }

  // 2. Fetch from Open-Meteo Archive API
  if (locationsToFetch.length > 0) {
    try {
      const lats = locationsToFetch.map(l => l.lat).join(',');
      const lngs = locationsToFetch.map(l => l.lng).join(',');
      const range = getHistoricalDateRange();

      const url = `https://archive-api.open-meteo.com/v1/archive?latitude=${lats}&longitude=${lngs}&start_date=${range.start}&end_date=${range.end}&hourly=temperature_2m,relative_humidity_2m,wind_speed_10m,wind_direction_10m,wind_gusts_10m,pressure_msl,surface_pressure,precipitation,cloud_cover,visibility,boundary_layer_height&wind_speed_unit=kmh`;

      const response = await fetch(url);
      if (!response.ok) {
        throw new Error("Historical baseline unavailable.");
      }

      const data = await response.json();
      const rawResults = Array.isArray(data) ? data : [data];

      locationsToFetch.forEach((loc, index) => {
        const raw = rawResults[index];
        if (raw) {
          // Open-Meteo Archive API outputs raw start_date and end_date in payload, or we inject them
          const rawWithDates = {
            ...raw,
            start_date: range.start,
            end_date: range.end
          };
          const mapped = computeHistoricalBaseline(loc.id, rawWithDates, 'live');
          result[loc.id] = mapped;

          // Save to Cache
          const cachePayload: CachedHistoricalData = {
            timestamp: Date.now(),
            data: rawWithDates
          };
          localStorage.setItem(`${CACHE_KEY_PREFIX}${loc.id}`, JSON.stringify(cachePayload));
        }
      });
    } catch (err) {
      console.error("Open-Meteo Historical Archive API fetch failed:", err);
      
      // Fallback: load expired cache if fetch fails
      for (const loc of locationsToFetch) {
        const cached = localStorage.getItem(`${CACHE_KEY_PREFIX}${loc.id}`);
        if (cached) {
          try {
            const parsed: CachedHistoricalData = JSON.parse(cached);
            result[loc.id] = {
              ...computeHistoricalBaseline(loc.id, parsed.data, 'cache'),
              lastUpdated: new Date(parsed.timestamp).toISOString()
            };
          } catch (e) {
            // Expired cache load failed
          }
        }
      }

      // If absolutely no cached or live data is resolved, throw an error
      if (Object.keys(result).length === 0) {
        throw new Error("Historical baseline unavailable.");
      }
    }
  }

  return result;
};
