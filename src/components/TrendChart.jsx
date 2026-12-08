import { useState } from "react";
import { ResponsiveContainer, ComposedChart, Area, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts";
import { fmt } from "../utils.js";

const toTime = (h) => {
  const hh = Math.floor(h), mm = Math.round((h - hh) * 60);
  return `${String(hh).padStart(2, "0")}:${String(mm === 60 ? 0 : mm).padStart(2, "0")}`;
};

function TipBox({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tip">
      <b>{toTime(label)}</b>
      {payload.map((p) => (
        <div key={p.dataKey}><span className="dot" style={{ background: p.color }}></span>{p.name}: <b>{fmt(p.value, 0)} kW</b></div>
      ))}
    </div>
  );
}

export default function TrendChart({ points }) {
  const [hidden, setHidden] = useState({});
  const toggle = (e) => setHidden((h) => ({ ...h, [e.dataKey]: !h[e.dataKey] }));

  return (
    <div className="card">
      <h2>Generation Trend (Today)</h2>
      <div className="chart-box">
        <ResponsiveContainer width="100%" height={270}>
          <ComposedChart data={points} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="solarFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#22a447" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#22a447" stopOpacity={0.03} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#e9edf2" vertical={false} />
            <XAxis dataKey="h" type="number" domain={[6, 18]} ticks={[6, 8, 10, 12, 14, 16, 18]} tickFormatter={toTime} tick={{ fontSize: 12 }} />
            <YAxis domain={[0, 2500]} tickFormatter={(v) => fmt(v)} tick={{ fontSize: 12 }} width={50} />
            <Tooltip content={<TipBox />} cursor={{ stroke: "#0d2f5e", strokeDasharray: "4 4" }} />
            <Legend onClick={toggle} wrapperStyle={{ cursor: "pointer", fontSize: 13 }} verticalAlign="top" height={30} />
            <Area type="monotone" dataKey="solar" name="Solar Generation" stroke="#22a447" strokeWidth={2.5}
                  fill="url(#solarFill)" hide={hidden.solar} isAnimationActive={false} activeDot={{ r: 6 }} />
            <Line type="monotone" dataKey="load" name="Plant Load" stroke="#1b6fd1" strokeWidth={2.5}
                  dot={false} hide={hidden.load} isAnimationActive={false} activeDot={{ r: 6 }} />
          </ComposedChart>
        </ResponsiveContainer>
        <p className="hint">Hover / touch the chart to see values. Click a legend item to hide or show it.</p>
      </div>
    </div>
  );
}
