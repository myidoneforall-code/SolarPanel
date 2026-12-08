import { fmt } from "../utils.js";
import Live from "./Live.jsx";

const bar = (v, max) => ({ width: Math.min(100, (v / max) * 100) + "%" });

export default function Performance({ pr, efficiency, irradiation }) {
  const rows = [
    ["◎ Performance Ratio (PR)", pr.toFixed(1) + " %", bar(pr, 100), "PR = actual kWh ÷ (DC kWp × irradiation kWh/m²). Above 80% is good."],
    ["⚙ Plant Efficiency", efficiency.toFixed(1) + " %", bar(efficiency, 100), "AC energy out compared with expected energy from irradiation"],
    ["☀ Solar Irradiation", fmt(irradiation) + " W/m²", bar(irradiation, 1100), "Sunlight on the panels right now, from the pyranometer"]
  ];
  return (
    <div className="card">
      <h2>Plant Performance</h2>
      <ul className="stats perf">
        {rows.map(([label, value, style, tip]) => (
          <li key={label} className="hover-row with-bar" data-tip={tip}>
            <span>{label}</span><b><Live>{value}</Live></b>
            <div className="mini-bar"><i style={style}></i></div>
          </li>
        ))}
      </ul>
    </div>
  );
}
