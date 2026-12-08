import { fmt } from "../utils.js";
import Live from "./Live.jsx";

// EB check meter readings (simulated from the matching inverter)
export default function MeterTable({ inverters }) {
  return (
    <div className="table-wrap">
      <table className="small">
        <thead>
          <tr><th>EB Meter</th><th>Block</th><th>Export (kWh)</th><th>Import (kWh)</th><th>Power (kW)</th><th>Voltage (V)</th><th>PF</th></tr>
        </thead>
        <tbody>
          {inverters.map((i, n) => (
            <tr key={i.id}>
              <td>{i.id.replace("INV", "EB")}</td><td>{i.block}</td>
              <td><Live>{fmt(i.today * 0.995, 1)}</Live></td><td>{fmt(1.2 + n * 0.37, 1)}</td>
              <td><Live>{fmt(i.kw * 0.995, 1)}</Live></td><td>{fmt(413 + ((n * 7) % 9), 0)}</td><td>{(0.97 + ((n * 3) % 3) / 100).toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
