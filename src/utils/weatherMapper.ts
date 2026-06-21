export interface CurrentWeather {
  temperature: number;
  humidity: number;
  apparentTemperature: number;
  precipitation: number;
  weatherCode: number;
  cloudCover: number;
  pressureMsl: number;
  surfacePressure: number;
  windSpeed: number;
  windDirection: number;
  windGusts: number;
}

export interface HourlyWeather {
  time: string[];
  temperature: number[];
  humidity: number[];
  windSpeed: number[];
  windDirection: number[];
  windGusts: number[];
  boundaryLayerHeight: number[];
  pressureMsl: number[];
  surfacePressure: number[];
  visibility: number[];
  cloudCover: number[];
  precipitation: number[];
  precipitationProbability: number[];
}

export interface NormalizedWeatherData {
  locationId: string;
  latitude: number;
  longitude: number;
  current: CurrentWeather;
  hourly: HourlyWeather;
  lastUpdated: string;
  source: "live" | "cache";
}

export const mapOpenMeteoResponse = (
  locationId: string,
  raw: any,
  source: "live" | "cache" = "live"
): NormalizedWeatherData => {
  return {
    locationId,
    latitude: raw.latitude,
    longitude: raw.longitude,
    current: {
      temperature: raw.current.temperature_2m,
      humidity: raw.current.relative_humidity_2m,
      apparentTemperature: raw.current.apparent_temperature,
      precipitation: raw.current.precipitation,
      weatherCode: raw.current.weather_code,
      cloudCover: raw.current.cloud_cover,
      pressureMsl: raw.current.pressure_msl,
      surfacePressure: raw.current.surface_pressure,
      windSpeed: raw.current.wind_speed_10m,
      windDirection: raw.current.wind_direction_10m,
      windGusts: raw.current.wind_gusts_10m,
    },
    hourly: {
      time: raw.hourly.time,
      temperature: raw.hourly.temperature_2m,
      humidity: raw.hourly.relative_humidity_2m,
      windSpeed: raw.hourly.wind_speed_10m,
      windDirection: raw.hourly.wind_direction_10m,
      windGusts: raw.hourly.wind_gusts_10m,
      boundaryLayerHeight: raw.hourly.boundary_layer_height,
      pressureMsl: raw.hourly.pressure_msl,
      surfacePressure: raw.hourly.surface_pressure,
      visibility: raw.hourly.visibility,
      cloudCover: raw.hourly.cloud_cover,
      precipitation: raw.hourly.precipitation,
      precipitationProbability: raw.hourly.precipitation_probability,
    },
    lastUpdated: new Date().toISOString(),
    source,
  };
};
