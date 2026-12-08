import { fmt } from "../utils.js";
import Live from "./Live.jsx";

export default function LiveGeneration({ plant, liveKW, todayKWh, onOpen }) {
  const pct = Math.min(liveKW / (plant.capacityMWp * 1000), 1);
  const c = 2 * Math.PI * 50;
  const rows = [
    ["☀ Today's Generation", fmt(todayKWh, 1) + " kWh", "Energy generated since sunrise today"],
    ["📅 Month Generation", fmt(plant.monthGenerationKWh + todayKWh) + " kWh", "Total for this month including today"],
    ["📅 Year Generation", fmt(plant.yearGenerationKWh + todayKWh) + " kWh", "Total for this year including today"],
    ["🌿 CO₂ Avoided (YTD)", fmt(((plant.yearGenerationKWh + todayKWh) * plant.co2FactorKgPerKWh) / 1000, 1) + " tCO₂",
      `Year generation × ${plant.co2FactorKgPerKWh} kg CO₂ per kWh`]
  ];
  return (
    <div className="card">
      <h2>Live Generation</h2>
      <div className="live">
        <button className="gauge clickable-plain" onClick={onOpen} data-tip={`${fmt(liveKW, 0)} kW of ${fmt(plant.capacityMWp * 1000)} kW capacity. Click for block-wise power`}>
          <svg viewBox="0 0 120 120">
            <circle cx="60" cy="60" r="50" className="ring-bg" />
            <circle cx="60" cy="60" r="50" className="ring" style={{ strokeDasharray: c, strokeDashoffset: c * (1 - pct) }} />
          </svg>
          <div className="gauge-text">
            <b><Live>{(liveKW / 1000).toFixed(2)} MW</Live></b>
            <span>({(pct * 100).toFixed(1)}%)</span>
          </div>
        </button>
        <ul className="stats">
          {rows.map(([label, value, tip]) => (
            <li key={label} className="hover-row" data-tip={tip}><span>{label}</span><b><Live>{value}</Live></b></li>
          ))}
        </ul>
      </div>
    </div>
  );
}
