import "./WeatherCard.css";

const ICON_URL = (icon) => `https://openweathermap.org/img/wn/${icon}@2x.png`;

export default function WeatherCard({ weather }) {
  const { main, wind, visibility, weather: conditions, sys } = weather;
  const condition = conditions[0];

  const stats = [
    { label: "HUMIDITY", value: `${main.humidity}%`, icon: "💧" },
    { label: "WIND", value: `${(wind.speed * 3.6).toFixed(1)} km/h`, icon: "💨" },
    { label: "PRESSURE", value: `${main.pressure} hPa`, icon: "⊙" },
    { label: "VISIBILITY", value: `${(visibility / 1000).toFixed(1)} km`, icon: "◎" },
    { label: "FEELS LIKE", value: `${Math.round(main.feels_like)}°C`, icon: "◈" },
    { label: "SUNRISE", value: new Date(sys.sunrise * 1000).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }), icon: "☀" },
  ];

  return (
    <div className="weather-card">
      <div className="weather-header">
        <div className="weather-section-label">WEATHER CONDITIONS</div>
        <div className="weather-main">
          <img src={ICON_URL(condition.icon)} alt={condition.description} className="weather-icon-img" />
          <div className="weather-temp-block">
            <span className="weather-temp">{Math.round(main.temp)}</span>
            <span className="weather-unit">°C</span>
          </div>
        </div>
        <div className="weather-desc">{condition.description.toUpperCase()}</div>
        <div className="weather-range">
          <span>↑ {Math.round(main.temp_max)}°</span>
          <span className="range-sep">·</span>
          <span>↓ {Math.round(main.temp_min)}°</span>
        </div>
      </div>

      <div className="weather-stats-grid">
        {stats.map(s => (
          <div key={s.label} className="weather-stat">
            <span className="stat-icon">{s.icon}</span>
            <span className="stat-value">{s.value}</span>
            <span className="stat-label">{s.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}