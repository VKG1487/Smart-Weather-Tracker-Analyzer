import { useState, useEffect, useCallback } from "react";
import AQIGauge from "./components/AQIGauge";
import PollutantChart from "./components/PollutantChart";
import HealthSuggestions from "./components/HealthSuggestions";
import WeatherCard from "./components/WeatherCard";
import SearchBar from "./components/SearchBar";
import StatCard from "./components/StatCard";
import "./App.css";

// Replace with your OpenWeatherMap API Key
const API_KEY = "c5cd910b6f4ff9de6f84b4cf98294046";
const AQI_LEVELS = [
  { label: "Good", color: "#00e5a0", bg: "#00e5a010", range: [0, 50] },
  { label: "Moderate", color: "#f5c542", bg: "#f5c54210", range: [51, 100] },
  { label: "Unhealthy for Sensitive", color: "#ff8c42", bg: "#ff8c4210", range: [101, 150] },
  { label: "Unhealthy", color: "#ff4d6d", bg: "#ff4d6d10", range: [151, 200] },
  { label: "Very Unhealthy", color: "#c77dff", bg: "#c77dff10", range: [201, 300] },
  { label: "Hazardous", color: "#ff0a54", bg: "#ff0a5410", range: [301, 500] },
];

function getAQILevel(aqi) {
  return AQI_LEVELS.find(l => aqi >= l.range[0] && aqi <= l.range[1]) || AQI_LEVELS[5];
}

// Convert OpenWeatherMap AQI (1-5) to US AQI scale
function convertAQI(owmAqi, components) {
  const { pm2_5, pm10, no2, o3, co } = components;
  // Simple approximation using PM2.5
  if (pm2_5 <= 12) return Math.round((pm2_5 / 12) * 50);
  if (pm2_5 <= 35.4) return Math.round(51 + ((pm2_5 - 12.1) / (35.4 - 12.1)) * 49);
  if (pm2_5 <= 55.4) return Math.round(101 + ((pm2_5 - 35.5) / (55.4 - 35.5)) * 49);
  if (pm2_5 <= 150.4) return Math.round(151 + ((pm2_5 - 55.5) / (150.4 - 55.5)) * 49);
  if (pm2_5 <= 250.4) return Math.round(201 + ((pm2_5 - 150.5) / (250.4 - 150.5)) * 99);
  return Math.min(500, Math.round(301 + ((pm2_5 - 250.5) / (500 - 250.5)) * 199));
}

export default function App() {
  const [city, setCity] = useState("Delhi");
  const [aqiData, setAqiData] = useState(null);
  const [weatherData, setWeatherData] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchData = useCallback(async (cityName) => {
    if (!cityName.trim()) return;
    setLoading(true);
    setError(null);
    try {
      // Get coordinates
      const geoRes = await fetch(
        `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(cityName)}&limit=1&appid=${API_KEY}`
      );
      const geoData = await geoRes.json();
      if (!geoData.length) throw new Error("City not found");
      const { lat, lon, name, country } = geoData[0];

      // Get AQI
      const aqiRes = await fetch(
        `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${API_KEY}`
      );
      const aqi = await aqiRes.json();

      // Get Weather
      const weatherRes = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
      );
      const weather = await weatherRes.json();

      // Get forecast AQI for chart
      const forecastRes = await fetch(
        `https://api.openweathermap.org/data/2.5/air_pollution/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}`
      );
      const forecast = await forecastRes.json();

      const components = aqi.list[0].components;
      const calculatedAQI = convertAQI(aqi.list[0].main.aqi, components);

      const processedForecast = forecast.list.slice(0, 24).map((item, i) => ({
        time: new Date(item.dt * 1000).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        aqi: convertAQI(item.main.aqi, item.components),
        pm25: item.components.pm2_5,
        pm10: item.components.pm10,
        no2: item.components.no2,
      }));

      setAqiData({
        aqi: calculatedAQI,
        level: getAQILevel(calculatedAQI),
        components,
        city: name,
        country,
        forecast: processedForecast,
      });
      setWeatherData(weather);
      setLastUpdated(new Date());

      // Track search history
      setHistory(prev => {
        const updated = [cityName, ...prev.filter(c => c.toLowerCase() !== cityName.toLowerCase())].slice(0, 5);
        return updated;
      });
    } catch (err) {
      setError(err.message || "Failed to fetch data. Check your API key.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData(city);
  }, []);

  const handleSearch = (cityName) => {
    setCity(cityName);
    fetchData(cityName);
  };

  const handleRefresh = () => fetchData(city);

  return (
    <div className="app">
      <div className="grid-bg" />
      <div className="noise-overlay" />

      <header className="header">
        <div className="header-left">
          <div className="logo-mark">
            <span className="logo-icon">◎</span>
            <span className="logo-text">ATMOSCAN</span>
          </div>
          <span className="tagline">Real-time Air Intelligence</span>
        </div>
        <div className="header-right">
          {lastUpdated && (
            <span className="last-updated">
              Updated {lastUpdated.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            </span>
          )}
          <button className="refresh-btn" onClick={handleRefresh} disabled={loading}>
            <span className={`refresh-icon ${loading ? "spinning" : ""}`}>↻</span>
            Refresh
          </button>
        </div>
      </header>

      <main className="main">
        <SearchBar onSearch={handleSearch} history={history} currentCity={city} />

        {error && (
          <div className="error-banner">
            <span>⚠</span> {error}
          </div>
        )}

        {loading && (
          <div className="loading-state">
            <div className="pulse-rings">
              <div /><div /><div />
            </div>
            <p>Scanning atmosphere over <strong>{city}</strong>…</p>
          </div>
        )}

        {!loading && aqiData && (
          <>
            <div className="city-hero">
              <div className="city-name-block">
                <h1 className="city-name">{aqiData.city}</h1>
                <span className="country-badge">{aqiData.country}</span>
              </div>
              <div className="aqi-badge" style={{ background: aqiData.level.bg, borderColor: aqiData.level.color }}>
                <span className="aqi-label-sm">AIR QUALITY INDEX</span>
                <span className="aqi-number" style={{ color: aqiData.level.color }}>{aqiData.aqi}</span>
                <span className="aqi-status" style={{ color: aqiData.level.color }}>{aqiData.level.label}</span>
              </div>
            </div>

            <div className="dashboard-grid">
              <div className="gauge-section card">
                <AQIGauge aqi={aqiData.aqi} level={aqiData.level} />
              </div>

              {weatherData && (
                <div className="weather-section card">
                  <WeatherCard weather={weatherData} />
                </div>
              )}
            </div>

            <div className="pollutants-row">
              {[
                { key: "pm2_5", label: "PM₂.₅", unit: "μg/m³", safe: 12, warn: 35.4 },
                { key: "pm10", label: "PM₁₀", unit: "μg/m³", safe: 54, warn: 154 },
                { key: "no2", label: "NO₂", unit: "μg/m³", safe: 53, warn: 100 },
                { key: "o3", label: "O₃", unit: "μg/m³", safe: 54, warn: 124 },
                { key: "co", label: "CO", unit: "μg/m³", safe: 4400, warn: 9400 },
                { key: "so2", label: "SO₂", unit: "μg/m³", safe: 35, warn: 75 },
              ].map(p => (
                <StatCard key={p.key} pollutant={p} value={aqiData.components[p.key]} />
              ))}
            </div>

            <div className="chart-section card">
              <div className="section-header">
                <h2>24-Hour Forecast</h2>
                <span className="section-sub">Predicted air quality trend</span>
              </div>
              <PollutantChart data={aqiData.forecast} />
            </div>

            <div className="suggestions-section card">
              <HealthSuggestions aqi={aqiData.aqi} level={aqiData.level} components={aqiData.components} />
            </div>
          </>
        )}
      </main>

      <footer className="footer">
        <span>Powered by OpenWeatherMap · ATMOSCAN v1.0</span>
      </footer>
    </div>
  );
}