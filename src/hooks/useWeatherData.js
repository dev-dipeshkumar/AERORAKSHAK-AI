import { useState, useEffect } from 'react';

export const useWeatherData = (lat, lng) => {
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (lat === undefined || lng === undefined || lat === null || lng === null) return;
    
    const fetchWeather = async () => {
      setLoading(true);
      setError(null);
      try {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,wind_direction_10m,surface_pressure,visibility,cloud_cover,precipitation`;
        const response = await fetch(url);
        if (!response.ok) throw new Error("Failed to fetch weather forecast data");
        const json = await response.json();
        
        if (json && json.current) {
          setWeatherData({
            temperature: json.current.temperature_2m,
            humidity: json.current.relative_humidity_2m,
            windSpeed: Number((json.current.wind_speed_10m / 3.6).toFixed(1)), // Convert km/h to m/s
            windDirection: json.current.wind_direction_10m,
            pressure: json.current.surface_pressure,
            visibility: Number((json.current.visibility / 1000).toFixed(1)), // Convert meters to km
            cloudCover: json.current.cloud_cover,
            precipitation: json.current.precipitation
          });
        }
      } catch (err) {
        console.error("Open-Meteo Integration Error:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchWeather();
  }, [lat, lng]);

  return { weatherData, loading, error };
};
