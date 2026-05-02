import { useEffect, useState } from "react";
import "./AQIGauge.css";

export default function AQIGauge({ aqi, level }) {
  const [animated, setAnimated] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setAnimated(aqi), 100);
    return () => clearTimeout(timer);
  }, [aqi]);

  const MAX_AQI = 500;
  const pct = Math.min(animated / MAX_AQI, 1);

  // SVG arc params
  const cx = 150, cy = 150, r = 110;
  const startAngle = 210;
  const sweepAngle = 300;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const arcPath = (start, sweep) => {
    const s = toRad(start);
    const e = toRad(start + sweep);
    const x1 = cx + r * Math.cos(s);
    const y1 = cy + r * Math.sin(s);
    const x2 = cx + r * Math.cos(e);
    const y2 = cy + r * Math.sin(e);
    const lg = sweep > 180 ? 1 : 0;
    return `M ${x1} ${y1} A ${r} ${r} 0 ${lg} 1 ${x2} ${y2}`;
  };

  const filledSweep = sweepAngle * pct;
  const needleAngle = startAngle + filledSweep;
  const needleRad = toRad(needleAngle);
  const needleLen = 80;
  const nx = cx + needleLen * Math.cos(needleRad);
  const ny = cy + needleLen * Math.sin(needleRad);

  const segments = [
    { color: "#00e5a0", sweep: 0.1 * sweepAngle },
    { color: "#f5c542", sweep: 0.1 * sweepAngle },
    { color: "#ff8c42", sweep: 0.1 * sweepAngle },
    { color: "#ff4d6d", sweep: 0.1 * sweepAngle },
    { color: "#c77dff", sweep: 0.2 * sweepAngle },
    { color: "#ff0a54", sweep: 0.4 * sweepAngle },
  ];

  let currentAngle = startAngle;

  return (
    <div className="gauge-container">
      <div className="gauge-label-top">
        <span className="font-mono text-xs">AQI GAUGE</span>
      </div>
      <svg viewBox="0 0 300 240" className="gauge-svg">
        <defs>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>

        {/* Background arc */}
        <path
          d={arcPath(startAngle, sweepAngle)}
          fill="none"
          stroke="#1c2632"
          strokeWidth="18"
          strokeLinecap="round"
        />

        {/* Colored segments */}
        {segments.map((seg, i) => {
          const path = arcPath(currentAngle, seg.sweep);
          currentAngle += seg.sweep;
          return (
            <path
              key={i}
              d={path}
              fill="none"
              stroke={seg.color}
              strokeWidth="18"
              opacity="0.25"
            />
          );
        })}

        {/* Filled arc */}
        {filledSweep > 0 && (
          <path
            d={arcPath(startAngle, filledSweep)}
            fill="none"
            stroke={level.color}
            strokeWidth="18"
            strokeLinecap="round"
            filter="url(#glow)"
            style={{ transition: "d 1.2s cubic-bezier(.4,0,.2,1)" }}
          />
        )}

        {/* Needle */}
        <line
          x1={cx} y1={cy}
          x2={nx} y2={ny}
          stroke={level.color}
          strokeWidth="3"
          strokeLinecap="round"
          style={{ transition: "all 1.2s cubic-bezier(.4,0,.2,1)" }}
          filter="url(#glow)"
        />
        <circle cx={cx} cy={cy} r="8" fill={level.color} filter="url(#glow)" />
        <circle cx={cx} cy={cy} r="4" fill="#080c10" />

        {/* Center text */}
        <text x={cx} y={cy - 20} textAnchor="middle" fill={level.color}
          style={{ fontFamily: "'Syne', sans-serif", fontSize: "42px", fontWeight: 800 }}>
          {Math.round(animated)}
        </text>
        <text x={cx} y={cy + 8} textAnchor="middle" fill="#4a6685"
          style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", letterSpacing: "2px" }}>
          OUT OF 500
        </text>

        {/* Labels */}
        <text x="58" y="220" fill="#4a6685"
          style={{ fontFamily: "'Space Mono', monospace", fontSize: "9px" }}>0</text>
        <text x="230" y="220" fill="#4a6685"
          style={{ fontFamily: "'Space Mono', monospace", fontSize: "9px" }}>500</text>
      </svg>

      <div className="gauge-status" style={{ color: level.color }}>
        <span className="status-dot" style={{ background: level.color }} />
        {level.label}
      </div>
    </div>
  );
}