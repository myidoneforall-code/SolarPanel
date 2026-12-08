import { fmt } from "../utils.js";
import Live from "./Live.jsx";
import towerIcon from "../assets/icons/solar/grid-tower.svg";
import panelIcon from "../assets/icons/solar/solar-panel.svg";

export default function EnergyFlow({ gridImport, solar, gridExport }) {
  const boxes = [
    [towerIcon, "Grid Import", gridImport, "Energy taken from the EB grid today (night / auxiliary load)"],
    [panelIcon, "Solar Generation", solar, "Total energy produced by all inverters today"],
    [towerIcon, "Grid Export", gridExport, `Energy sent to the EB grid today (${fmt(solar ? (gridExport / solar) * 100 : 0, 1)}% of generation)`]
  ];
  return (
    <div className="card">
      <h2>Plant Energy Flow (Today)</h2>
      <div className="flow">
        {boxes.map(([icon, label, value, tip], i) => (
          <div key={label} style={{ display: "contents" }}>
            {i > 0 && <div className="arrow flowing">➜</div>}
            <div className="flow-box hover-row" data-tip={tip}><div className="fi"><img src={icon} alt="" /></div><span>{label}</span><b><Live>{fmt(value, 1)} kWh</Live></b></div>
          </div>
        ))}
      </div>
    </div>
  );
}
