import { useMemo, useState } from "react";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import Modal from "../components/Modal.jsx";
import Live from "../components/Live.jsx";
import { fmt } from "../utils.js";

const COLS = [
  ["id", "Inverter"], ["block", "Block"], ["kw", "Live kW"], ["dcV", "DC V"], ["dcA", "DC A"],
  ["acV", "AC V"], ["freq", "Hz"], ["temp", "Temp °C"], ["today", "Today kWh"], ["total", "Total kWh"], ["status", "Status"]
];
const toTime = (h) => `${String(Math.floor(h)).padStart(2, "0")}:${String(Math.round((h % 1) * 60) % 60).padStart(2, "0")}`;

export default function Inverters({ live }) {
  const [q, setQ] = useState("");
  const [block, setBlock] = useState("all");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState({ key: "id", dir: 1 });
  const [selected, setSelected] = useState(null);

  const rows = useMemo(() => {
    return live.inverters
      .filter((i) => (block === "all" || i.block === block) && (status === "all" || i.status === status))
      .filter((i) => (i.id + " " + i.block).toLowerCase().includes(q.toLowerCase()))
      .sort((a, b) => (a[sort.key] > b[sort.key] ? 1 : a[sort.key] < b[sort.key] ? -1 : 0) * sort.dir);
  }, [live.inverters, q, block, status, sort]);

  const sel = selected && live.inverters.find((i) => i.id === selected);
  const runShare = live.inverters.filter((i) => i.status === "Running").reduce((a, i) => a + i.share, 0) || 1;
  const curve = sel ? live.trend.map((p) => ({ h: p.h, kw: Math.round((p.solar * sel.share) / runShare) })) : [];

  return (
    <>
      <section className="card">
        <h2>Inverters ({rows.length} of {live.inverters.length})</h2>
        <div className="toolbar">
          <input placeholder="Search inverter or block…" value={q} onChange={(e) => setQ(e.target.value)} />
          <select value={block} onChange={(e) => setBlock(e.target.value)}>
            <option value="all">All Blocks</option>
            {live.blocks.map((b) => <option key={b.block}>{b.block}</option>)}
          </select>
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="all">All Status</option>
            {["Running", "Standby", "Fault", "Offline"].map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {COLS.map(([k, label]) => (
                  <th key={k} className="sortable" onClick={() => setSort((s) => ({ key: k, dir: s.key === k ? -s.dir : 1 }))}>
                    {label}{sort.key === k ? (sort.dir > 0 ? " ▲" : " ▼") : ""}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((i) => (
                <tr key={i.id} className="clickable-row" onClick={() => setSelected(i.id)}>
                  <td><b>{i.id}</b></td><td>{i.block}</td><td><Live>{fmt(i.kw, 1)}</Live></td>
                  <td>{fmt(i.dcV, 0)}</td><td>{fmt(i.dcA, 1)}</td><td>{fmt(i.acV, 1)}</td><td>{fmt(i.freq, 2)}</td>
                  <td className={i.temp > 60 ? "bad" : ""}>{fmt(i.temp, 1)}</td>
                  <td><Live>{fmt(i.today, 1)}</Live></td><td>{fmt(i.total, 0)}</td>
                  <td><span className={"tag " + i.status.toLowerCase()}>{i.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {sel && (
        <Modal wide title={`${sel.id} · ${sel.block}`} onClose={() => setSelected(null)}>
          <div className="mini-kpis">
            <div><span>Live Power</span><b>{fmt(sel.kw, 1)} kW</b></div>
            <div><span>Today</span><b>{fmt(sel.today, 1)} kWh</b></div>
            <div><span>Efficiency</span><b>{fmt(sel.efficiency, 1)} %</b></div>
            <div><span>Temperature</span><b>{fmt(sel.temp, 1)} °C</b></div>
            <div><span>DC</span><b>{fmt(sel.dcV, 0)} V / {fmt(sel.dcA, 1)} A</b></div>
            <div><span>AC</span><b>{fmt(sel.acV, 0)} V / {fmt(sel.acA, 1)} A</b></div>
            <div><span>Status</span><b><span className={"tag " + sel.status.toLowerCase()}>{sel.status}</span></b></div>
            <div><span>EB Meter</span><b>{sel.id.replace("INV", "EB")}</b></div>
          </div>
          <h3 className="sub">Today's Power Curve</h3>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={curve} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid stroke="#e9edf2" vertical={false} />
              <XAxis dataKey="h" type="number" domain={[6, 18]} ticks={[6, 9, 12, 15, 18]} tickFormatter={toTime} tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} width={45} />
              <Tooltip labelFormatter={toTime} formatter={(v) => [fmt(v) + " kW", "Power"]} />
              <Area type="monotone" dataKey="kw" stroke="#22a447" fill="rgba(34,164,71,.2)" strokeWidth={2} isAnimationActive={false} />
            </AreaChart>
          </ResponsiveContainer>
        </Modal>
      )}
    </>
  );
}
