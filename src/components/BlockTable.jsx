import { useState } from "react";
import { fmt } from "../utils.js";
import Live from "./Live.jsx";

export default function BlockTable({ blocks, onRowClick }) {
  const [filter, setFilter] = useState("all");
  const rows = blocks.filter((b) => filter === "all" || b.block === filter);
  const total = rows.reduce((s, b) => s + b.count, 0);

  return (
    <section className="card">
      <div className="table-head">
        <h2>Inverter &amp; EB Check Meter Monitoring</h2>
        <div>
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="all">All Blocks</option>
            {blocks.map((b) => <option key={b.block} value={b.block}>{b.block}</option>)}
          </select>
          <span className="total">Total : {total} Inverters</span>
        </div>
      </div>
      <div className="table-wrap"><table>
        <thead>
          <tr>
            <th>S.No.</th><th>Block</th><th>Inverter ID</th><th>EB Check Meter ID</th>
            <th>DC Capacity (kWp)</th><th>AC Capacity (kW)</th>
            <th>Today's Generation (kWh)</th><th>Cumulative Generation (kWh)</th><th>Status</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((b, i) => (
            <tr key={b.block} className="clickable-row" onClick={() => onRowClick(b.block)} title="Click to see inverters in this block">
              <td>{i + 1}</td><td>{b.block}</td><td>{b.inverters}</td><td>{b.meters}</td>
              <td>{fmt(b.dc)}</td><td>{fmt(b.ac)}</td><td><Live>{fmt(b.today, 1)}</Live></td><td><Live>{fmt(b.total, 1)}</Live></td>
              <td><span className={"tag " + b.status.toLowerCase()}>{b.status}</span><small className="run-count">{b.running}/{b.count} running</small></td>
            </tr>
          ))}
        </tbody>
      </table></div>
    </section>
  );
}
