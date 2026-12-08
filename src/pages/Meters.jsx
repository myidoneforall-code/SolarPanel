import { useState } from "react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, CartesianGrid } from "recharts";
import MeterTable from "../components/MeterTable.jsx";
import { fmt } from "../utils.js";

export default function Meters({ live }) {
  const [block, setBlock] = useState("all");
  const list = live.inverters.filter((i) => block === "all" || i.block === block);
  const data = list.map((i, n) => ({ name: i.id.replace("INV", "EB"), export: Math.round(i.today * 0.995), import: +(1.2 + n * 0.37).toFixed(1) }));
  const totalExp = data.reduce((a, d) => a + d.export, 0);
  const totalImp = data.reduce((a, d) => a + d.import, 0);

  return (
    <>
      <section className="kpis three">
        <div className="card kpi"><div className="kpi-ico">⬆</div><div><span>Total Export Today</span><b>{fmt(totalExp)} kWh</b></div></div>
        <div className="card kpi"><div className="kpi-ico">⬇</div><div><span>Total Import Today</span><b>{fmt(totalImp, 1)} kWh</b></div></div>
        <div className="card kpi"><div className="kpi-ico">⚖</div><div><span>Net Export</span><b className="ok">{fmt(totalExp - totalImp)} kWh</b></div></div>
      </section>
      <section className="card">
        <h2>Export vs Import per Meter (Today)</h2>
        <div className="toolbar">
          <select value={block} onChange={(e) => setBlock(e.target.value)}>
            <option value="all">All Blocks</option>
            {live.blocks.map((b) => <option key={b.block}>{b.block}</option>)}
          </select>
        </div>
        <div className="chart-box">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid stroke="#e9edf2" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} angle={-45} textAnchor="end" height={50} />
              <YAxis tick={{ fontSize: 12 }} width={50} />
              <Tooltip formatter={(v, n) => [fmt(v, 1) + " kWh", n]} cursor={{ fill: "rgba(27,111,209,.08)" }} />
              <Legend verticalAlign="top" height={30} />
              <Bar dataKey="export" name="Export" fill="#22a447" radius={[4, 4, 0, 0]} isAnimationActive={false} />
              <Bar dataKey="import" name="Import" fill="#1b6fd1" radius={[4, 4, 0, 0]} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
      <section className="card">
        <h2>Meter Readings (live)</h2>
        <MeterTable inverters={list} />
      </section>
    </>
  );
}
