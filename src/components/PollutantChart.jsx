import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend
} from "recharts";
import "./PollutantChart.css";

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tooltip">
      <p className="tooltip-time">{label}</p>
      {payload.map(p => (
        <div key={p.dataKey} className="tooltip-row">
          <span className="tooltip-dot" style={{ background: p.color }} />
          <span className="tooltip-key">{p.name}</span>
          <span className="tooltip-val" style={{ color: p.color }}>{p.value?.toFixed(1)}</span>
        </div>
      ))}
    </div>
  );
};

export default function PollutantChart({ data }) {
  // Show every 4th label to avoid crowding
  const tickFormatter = (val, idx) => (idx % 4 === 0 ? val : "");

  return (
    <div className="chart-wrap">
      <ResponsiveContainer width="100%" height={280}>
        <AreaChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
          <defs>
            <linearGradient id="gradAqi" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#00c8ff" stopOpacity={0.25} />
              <stop offset="95%" stopColor="#00c8ff" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="gradPm25" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#ff4d6d" stopOpacity={0.2} />
              <stop offset="95%" stopColor="#ff4d6d" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="gradPm10" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#f5c542" stopOpacity={0.2} />
              <stop offset="95%" stopColor="#f5c542" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#1c2632" vertical={false} />
          <XAxis
            dataKey="time"
            tickFormatter={tickFormatter}
            tick={{ fill: "#4a6685", fontSize: 10, fontFamily: "'Space Mono', monospace" }}
            axisLine={{ stroke: "#1e2d3d" }}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: "#4a6685", fontSize: 10, fontFamily: "'Space Mono', monospace" }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            wrapperStyle={{ fontFamily: "'Space Mono', monospace", fontSize: "11px", paddingTop: "16px" }}
          />
          <Area type="monotone" dataKey="aqi" name="AQI" stroke="#00c8ff" strokeWidth={2}
            fill="url(#gradAqi)" dot={false} activeDot={{ r: 4, fill: "#00c8ff" }} />
          <Area type="monotone" dataKey="pm25" name="PM2.5" stroke="#ff4d6d" strokeWidth={2}
            fill="url(#gradPm25)" dot={false} activeDot={{ r: 4, fill: "#ff4d6d" }} />
          <Area type="monotone" dataKey="pm10" name="PM10" stroke="#f5c542" strokeWidth={2}
            fill="url(#gradPm10)" dot={false} activeDot={{ r: 4, fill: "#f5c542" }} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}