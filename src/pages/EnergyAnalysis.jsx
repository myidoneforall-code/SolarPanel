import { useMemo, useState } from "react";
import { ResponsiveContainer, ComposedChart, Bar, Line, XAxis, YAxis, Tooltip, Legend, CartesianGrid, PieChart, Pie, Cell } from "recharts";
import { lastDays, lastMonths, lastYears } from "../data/history.js";
import { fmt } from "../utils.js";

const COLORS = ["#1b6fd1", "#22a447", "#f2b705", "#8e44ad", "#e67e22"];

export default function EnergyAnalysis({ live, todayKWh }) {
  const [view, setView] = useState("Daily");
  const data = useMemo(() => {
    if (view === "Daily") return lastDays(30).concat([{ label: "Today", generation: Math.round(todayKWh), exportKWh: Math.round(todayKWh * 0.994), importKWh: +live.gridImport.toFixed(1) }]);
    if (view === "Monthly") return lastMonths(12);
    return lastYears();
  }, [view, todayKWh, live.gridImport]);

  const total = data.reduce((a, d) => a + d.generation, 0);
  const best = data.reduce((a, d) => (d.generation > a.generation ? d : a), data[0]);
  const pie = live.blocks.map((b) => ({ name: b.block, value: Math.round(b.today) }));

  return (
    <>
      <div className="tabs">
        {["Daily", "Monthly", "Yearly"].map((t) => <button key={t} className={view === t ? "active" : ""} onClick={() => setView(t)}>{t}</button>)}
      </div>
      <section className="kpis three">
        <div className="card kpi"><div className="kpi-ico">Σ</div><div><span>Total ({view})</span><b>{fmt(total)} kWh</b></div></div>
        <div className="card kpi"><div className="kpi-ico">⌀</div><div><span>Average per {view === "Daily" ? "day" : view === "Monthly" ? "month" : "year"}</span><b>{fmt(total / data.length)} kWh</b></div></div>
        <div className="card kpi"><div className="kpi-ico">★</div><div><span>Best {view === "Daily" ? "day" : view === "Monthly" ? "month" : "year"}</span><b>{best.label} · {fmt(best.generation)}</b></div></div>
      </section>
      <section className="card">
        <h2>{view} Generation</h2>
        <div className="chart-box">
          <ResponsiveContainer width="100%" height={300}>
            <ComposedChart data={data} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
              <CartesianGrid stroke="#e9edf2" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 11 }} interval={view === "Daily" ? 2 : 0} />
              <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => (v >= 1e6 ? v / 1e6 + "M" : v >= 1000 ? v / 1000 + "k" : v)} width={50} />
              <Tooltip formatter={(v, n) => [fmt(v) + " kWh", n]} cursor={{ fill: "rgba(27,111,209,.08)" }} />
              <Legend verticalAlign="top" height={30} />
              <Bar dataKey="generation" name="Generation" fill="#22a447" radius={[4, 4, 0, 0]} isAnimationActive={false} />
              {view !== "Yearly" && <Line dataKey="exportKWh" name="Grid Export" stroke="#1b6fd1" strokeWidth={2} dot={false} isAnimationActive={false} />}
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </section>
      <section className="row r2">
        <div className="card">
          <h2>Block-wise Share (Today)</h2>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={pie} dataKey="value" nameKey="name" outerRadius="80%" label={(e) => e.name.replace("Block - ", "")} isAnimationActive={false}>
                {pie.map((p, i) => <Cell key={p.name} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip formatter={(v) => fmt(v) + " kWh"} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <h2>Grid Import (last 30 days)</h2>
          <ResponsiveContainer width="100%" height={260}>
            <ComposedChart data={lastDays(30)} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid stroke="#e9edf2" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 11 }} interval={4} />
              <YAxis tick={{ fontSize: 12 }} width={40} />
              <Tooltip formatter={(v) => [fmt(v, 1) + " kWh", "Import"]} />
              <Bar dataKey="importKWh" fill="#1b6fd1" radius={[3, 3, 0, 0]} isAnimationActive={false} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </section>
    </>
  );
}
