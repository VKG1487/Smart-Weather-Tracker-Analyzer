import "./HealthSuggestions.css";

const SUGGESTIONS = {
  0: {
    general: "Air quality is excellent today! Perfect conditions for all outdoor activities.",
    activities: ["Go for a run or bike ride", "Open windows for fresh air", "Outdoor sports & exercise", "Spend time in parks"],
    avoid: [],
    mask: "No mask needed",
    maskColor: "var(--green)",
    groups: ["All population groups can enjoy outdoor activities freely"],
    icon: "✓",
  },
  1: {
    general: "Air quality is acceptable. Unusually sensitive people should consider limiting outdoor exertion.",
    activities: ["Normal outdoor activities", "Light to moderate exercise", "Outdoor dining"],
    avoid: ["Prolonged heavy outdoor exertion if sensitive"],
    mask: "Optional for sensitive groups",
    maskColor: "var(--yellow)",
    groups: ["Sensitive individuals may want to reduce prolonged outdoor exposure"],
    icon: "!",
  },
  2: {
    general: "Members of sensitive groups may experience health effects. Reduce prolonged or heavy exertion.",
    activities: ["Short outdoor walks", "Light indoor exercise", "Limit time outdoors"],
    avoid: ["Heavy outdoor exertion", "Prolonged outdoor exposure", "Children playing outside for long periods"],
    mask: "Recommended for sensitive groups",
    maskColor: "var(--orange)",
    groups: ["Children", "Elderly", "People with respiratory conditions"],
    icon: "⚠",
  },
  3: {
    general: "Everyone may begin to experience health effects. Limit outdoor activities.",
    activities: ["Stay indoors with windows closed", "Indoor exercise only", "Use air purifiers"],
    avoid: ["All outdoor physical activity", "Opening windows", "Long outdoor exposure"],
    mask: "N95/KN95 mask recommended outdoors",
    maskColor: "var(--red)",
    groups: ["Everyone, especially children, elderly, and those with heart/lung disease"],
    icon: "✕",
  },
  4: {
    general: "Health alert! Everyone may experience serious health effects. Avoid outdoor activity.",
    activities: ["Stay indoors", "Keep windows & doors sealed", "Run air purifiers on max"],
    avoid: ["Any outdoor activity", "Exercise outdoors", "Travel unless essential"],
    mask: "N95 mask required outdoors",
    maskColor: "var(--purple)",
    groups: ["Entire population at risk", "Immediate action recommended for vulnerable groups"],
    icon: "✕",
  },
  5: {
    general: "EMERGENCY: Hazardous air quality. Entire population is at serious health risk.",
    activities: ["Stay indoors at all times", "Seal gaps in doors/windows", "Evacuate if possible"],
    avoid: ["Any outdoor exposure", "Physical activity of any kind outdoors", "Driving with windows open"],
    mask: "Full respirator if you must go outside",
    maskColor: "var(--red)",
    groups: ["Entire population", "Evacuate if advised by authorities"],
    icon: "✕",
  },
};

function getSuggestionIndex(aqi) {
  if (aqi <= 50) return 0;
  if (aqi <= 100) return 1;
  if (aqi <= 150) return 2;
  if (aqi <= 200) return 3;
  if (aqi <= 300) return 4;
  return 5;
}

export default function HealthSuggestions({ aqi, level, components }) {
  const idx = getSuggestionIndex(aqi);
  const s = SUGGESTIONS[idx];

  return (
    <div className="health-wrap">
      <div className="health-header">
        <div className="health-title-row">
          <h2 className="health-title">Health Recommendations</h2>
          <span className="health-sub">Based on current AQI: {aqi}</span>
        </div>
        <div className="alert-badge" style={{ borderColor: level.color, background: level.bg }}>
          <span className="alert-icon" style={{ color: level.color }}>{s.icon}</span>
          <span className="alert-text" style={{ color: level.color }}>{level.label}</span>
        </div>
      </div>

      <p className="health-general">{s.general}</p>

      <div className="health-grid">
        <div className="health-column">
          <div className="col-header col-safe">
            <span>✓</span> SAFE ACTIVITIES
          </div>
          <ul className="suggestion-list">
            {s.activities.map((a, i) => (
              <li key={i} className="suggestion-item safe">
                <span className="si-dot" style={{ background: "var(--green)" }} />
                {a}
              </li>
            ))}
          </ul>
        </div>

        <div className="health-column">
          <div className="col-header col-avoid">
            <span>✕</span> AVOID
          </div>
          {s.avoid.length === 0 ? (
            <p className="no-restrictions">No restrictions today</p>
          ) : (
            <ul className="suggestion-list">
              {s.avoid.map((a, i) => (
                <li key={i} className="suggestion-item avoid">
                  <span className="si-dot" style={{ background: "var(--red)" }} />
                  {a}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="health-column">
          <div className="col-header col-groups">
            <span>⚐</span> SENSITIVE GROUPS
          </div>
          <ul className="suggestion-list">
            {s.groups.map((g, i) => (
              <li key={i} className="suggestion-item group">
                <span className="si-dot" style={{ background: "var(--yellow)" }} />
                {g}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mask-rec" style={{ borderColor: s.maskColor, background: `${s.maskColor}10` }}>
        <span className="mask-icon">◉</span>
        <div className="mask-text">
          <span className="mask-label">MASK RECOMMENDATION</span>
          <span className="mask-value" style={{ color: s.maskColor }}>{s.mask}</span>
        </div>
      </div>

      {components.pm2_5 > 35 && (
        <div className="pm-alert">
          <span>⚠</span>
          <span>PM2.5 levels ({components.pm2_5.toFixed(1)} μg/m³) exceed WHO 24-hr guideline of 15 μg/m³.
          Use HEPA air purifiers indoors.</span>
        </div>
      )}
    </div>
  );
}