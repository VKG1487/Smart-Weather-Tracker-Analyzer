import "./StatCard.css";

export default function StatCard({ pollutant, value }) {
  const { label, unit, safe, warn } = pollutant;
  const safeVal = value ?? 0;
  
  let status = "good";
  let color = "var(--green)";
  if (safeVal > warn) { status = "bad"; color = "var(--red)"; }
  else if (safeVal > safe) { status = "moderate"; color = "var(--yellow)"; }

  const maxDisplay = warn * 2;
  const barPct = Math.min((safeVal / maxDisplay) * 100, 100);

  return (
    <div className="stat-card" style={{ "--card-color": color }}>
      <div className="stat-card-label">{label}</div>
      <div className="stat-card-value" style={{ color }}>
        {safeVal < 1 ? safeVal.toFixed(2) : safeVal < 10 ? safeVal.toFixed(1) : Math.round(safeVal)}
      </div>
      <div className="stat-card-unit">{unit}</div>
      <div className="stat-card-bar-track">
        <div className="stat-card-bar-fill" style={{ width: `${barPct}%`, background: color }} />
      </div>
      <div className="stat-card-status">{status}</div>
    </div>
  );
}