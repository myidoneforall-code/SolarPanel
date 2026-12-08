import { useMemo, useState } from "react";
import { lastDays, lastMonths } from "../data/history.js";
import { fmt } from "../utils.js";

const TYPES = ["Daily Generation (30 days)", "Monthly Summary (12 months)", "Inverter-wise (Today)", "Alarm Report"];

function toCSV(cols, rows) {
  const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  return [cols.map((c) => esc(c[1])).join(","), ...rows.map((r) => cols.map((c) => esc(r[c[0]])).join(","))].join("\r\n");
}

export default function Reports({ live, plant }) {
  const [type, setType] = useState(TYPES[0]);

  const { cols, rows } = useMemo(() => {
    if (type === TYPES[0]) return {
      cols: [["date", "Date"], ["generation", "Generation (kWh)"], ["exportKWh", "Export (kWh)"], ["importKWh", "Import (kWh)"], ["irradiation", "Irradiation (kWh/m²)"], ["pr", "PR (%)"], ["cuf", "CUF (%)"], ["yield", "Yield (kWh/kWp)"]],
      rows: lastDays(30)
    };
    if (type === TYPES[1]) return {
      cols: [["label", "Month"], ["generation", "Generation (kWh)"], ["exportKWh", "Export (kWh)"], ["importKWh", "Import (kWh)"], ["irradiation", "Avg Irradiation (kWh/m²/day)"], ["pr", "Avg PR (%)"], ["cuf", "CUF (%)"]],
      rows: lastMonths(12)
    };
    if (type === TYPES[2]) return {
      cols: [["id", "Inverter"], ["block", "Block"], ["meter", "EB Meter"], ["kw", "Live kW"], ["today", "Today (kWh)"], ["total", "Cumulative (kWh)"], ["status", "Status"]],
      rows: live.inverters.map((i) => ({ ...i, meter: i.id.replace("INV", "EB"), kw: i.kw.toFixed(1), today: i.today.toFixed(1), total: i.total.toFixed(1) }))
    };
    return {
      cols: [["id", "#"], ["time", "Raised"], ["device", "Device"], ["block", "Block"], ["type", "Alarm"], ["severity", "Severity"], ["state", "State"], ["ackText", "Acknowledged"]],
      rows: live.alarms.map((a) => ({ ...a, time: a.time.toLocaleString("en-GB"), state: a.active ? "Active" : "Cleared", ackText: a.ack ? "Yes" : "No" }))
    };
  }, [type, live.inverters, live.alarms]);

  const download = () => {
    const blob = new Blob(["﻿" + toCSV(cols, rows)], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${type.split(" (")[0].replace(/\s+/g, "_")}_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <section className="card report">
      <h2>Reports</h2>
      <div className="toolbar no-print">
        <select value={type} onChange={(e) => setType(e.target.value)}>
          {TYPES.map((t) => <option key={t}>{t}</option>)}
        </select>
        <button className="btn" onClick={download}>⬇ Download Excel (CSV)</button>
        <button className="btn outline" onClick={() => window.print()}>🖨 Print / Save PDF</button>
      </div>
      <div className="report-head">
        <b>{plant.name}</b> · {plant.capacityMWp.toFixed(2)} MWp · {type}
        <span>Generated {new Date().toLocaleString("en-GB")}</span>
      </div>
      <div className="table-wrap">
        <table className="small">
          <thead><tr>{cols.map((c) => <th key={c[0]}>{c[1]}</th>)}</tr></thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>{cols.map((c) => <td key={c[0]}>{typeof r[c[0]] === "number" ? fmt(r[c[0]], Number.isInteger(r[c[0]]) ? 0 : 2) : r[c[0]]}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
