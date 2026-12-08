import { useMemo } from "react";
import { ResponsiveContainer, ComposedChart, Line, Bar, XAxis, YAxis, Tooltip, Legend, CartesianGrid, ReferenceLine, BarChart } from "recharts";
import { lastDays } from "../data/history.js";
import { useSettings } from "../SettingsContext.jsx";
import { fmt } from "../utils.js";

export default function PerformancePage({ live, todayKWh, plant }) {
  const { settings } = useSettings();
  const days = useMemo(() => lastDays(30), []);
  const kwp = plant.capacityMWp * 1000;
  const avgPR = days.reduce((a, d) => a + d.pr, 0) / days.length;
  const avgCUF = days.reduce((a, d) => a + d.cuf, 0) / days.length;
  const ranking = [...live.inverters].sort((a, b) => b.efficiency - a.efficiency)
    .map((i) => ({ name: i.id, efficiency: +i.efficiency.toFixed(1), status: i.status }));

  return (
    <>
      <section className="kpis">
        <div className="card kpi"><div className="kpi-ico">◎</div><div><span>PR (live)</span><b>{live.pr.toFixed(1)} %</b></div></div>
        <div className="card kpi"><div className="kpi-ico">⌀</div><div><span>PR (30-day avg)</span><b>{avgPR.toFixed(1)} %</b></div></div>
        <div className="card kpi"><div className="kpi-ico">%</div><div><span>CUF (30-day avg)</span><b>{avgCUF.toFixed(1)} %</b></div></div>
        <div className="card kpi"><div className="kpi-ico">⚡</div><div><span>Specific Yield Today</span><b>{(todayKWh / kwp).toFixed(2)} kWh/kWp</b></div></div>
        <div className="card kpi"><div className="kpi-ico">☀</div><div><span>Irradiation (live)</span><b>{fmt(live.irradiation)} W/m²</b></div></div>
      </section>
      <section className="card">
        <h2>Performance Ratio &amp; Irradiation (last 30 days)</h2>
        <div className="chart-box">
          <ResponsiveContainer width="100%" height={300}>
            <ComposedChart data={days} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid stroke="#e9edf2" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 11 }} interval={3} />
              <YAxis yAxisId="pr" domain={[60, 100]} tick={{ fontSize: 12 }} width={40} unit="%" />
              <YAxis yAxisId="irr" orientation="right" tick={{ fontSize: 12 }} width={40} />
              <Tooltip formatter={(v, n) => [n === "Irradiation" ? v + " kWh/m²" : v + " %", n]} />
              <Legend verticalAlign="top" height={30} />
              <ReferenceLine yAxisId="pr" y={settings.thresholds.lowPR} stroke="#e23b3b" strokeDasharray="4 4" label={{ value: "Low PR alarm", fontSize: 11, fill: "#e23b3b" }} />
              <Bar yAxisId="irr" dataKey="irradiation" name="Irradiation" fill="#f2b705" opacity={0.6} radius={[3, 3, 0, 0]} isAnimationActive={false} />
              <Line yAxisId="pr" dataKey="pr" name="PR" stroke="#22a447" strokeWidth={2.5} isAnimationActive={false} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </section>
      <section className="card">
        <h2>Inverter Efficiency Ranking</h2>
        <div className="chart-box">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={ranking} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid stroke="#e9edf2" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 10 }} interval={0} angle={-45} textAnchor="end" height={50} />
              <YAxis domain={[96, 99]} allowDataOverflow tick={{ fontSize: 12 }} width={40} unit="%" />
              <Tooltip formatter={(v) => [v + " %", "Efficiency"]} cursor={{ fill: "rgba(27,111,209,.08)" }} />
              <Bar dataKey="efficiency" fill="#1b6fd1" radius={[4, 4, 0, 0]} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
          <p className="hint">Hover a bar to see the value. Inverters that are not running show no bar.</p>
        </div>
      </section>
    </>
  );
}
