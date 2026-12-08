import { fmt } from "../utils.js";
import Live from "./Live.jsx";

// Per-inverter list, used in popups
export default function InverterTable({ inverters }) {
  return (
    <div className="table-wrap">
      <table className="small">
        <thead>
          <tr><th>Inverter</th><th>Block</th><th>EB Meter</th><th>Live Power (kW)</th><th>Today (kWh)</th><th>Cumulative (kWh)</th><th>Status</th></tr>
        </thead>
        <tbody>
          {inverters.map((i) => (
            <tr key={i.id}>
              <td>{i.id}</td><td>{i.block}</td><td>{i.id.replace("INV", "EB")}</td>
              <td><Live>{fmt(i.kw, 1)}</Live></td><td><Live>{fmt(i.today, 1)}</Live></td><td>{fmt(i.total, 1)}</td>
              <td><span className={"tag " + i.status.toLowerCase()}>{i.status}</span></td>
            </tr>
          ))}
          {inverters.length === 0 && <tr><td colSpan="7" className="muted">No inverters in this state</td></tr>}
        </tbody>
      </table>
    </div>
  );
}
