import { fmt } from "../utils.js";
import Live from "./Live.jsx";
import panelIcon from "../assets/icons/top-card/solar-panel.svg";
import capacityIcon from "../assets/icons/top-card/installed-capacity.svg";
import inverterIcon from "../assets/icons/top-card/inverter.svg";
import meterIcon from "../assets/icons/top-card/eb-check-meter.svg";
import statusIcon from "../assets/icons/top-card/plant-status.svg";

export default function KpiCards({ plant, inverterCount, counts, night, onOpen }) {
  const status = night ? "Idle (Night)" : counts.Running > 0 ? "Running" : "Stopped";
  const cls = status === "Running" ? "ok" : status === "Stopped" ? "bad" : "warn";
  const cards = [
    [panelIcon, "Total PV Panels", fmt(plant.totalPanels) + " Nos.", "plant"],
    [capacityIcon, "Installed Capacity", plant.capacityMWp.toFixed(2) + " MWp", "plant"],
    [inverterIcon, "Total Inverters", inverterCount + " Nos.", "inverters"],
    [meterIcon, "EB Check Meters", inverterCount + " Nos.", "meters"]
  ];
  return (
    <section className="kpis">
      {cards.map(([icon, label, value, target]) => (
        <button className="card kpi clickable" key={label} onClick={() => onOpen(target)} title="Click for details">
          <div className="kpi-ico"><img src={icon} alt="" /></div>
          <div><span>{label}</span><b>{value}</b></div>
          <i className="go">›</i>
        </button>
      ))}
      <button className="card kpi clickable" onClick={() => onOpen("alarms")} title="Open alarms">
        <div className="kpi-ico"><img src={statusIcon} alt="" /></div>
        <div>
          <span>Plant Status</span>
          <b className={cls}><Live>{status}</Live></b>
          {counts.Fault > 0 && <small className="bad">{counts.Fault} inverter fault</small>}
        </div>
        <i className="go">›</i>
      </button>
    </section>
  );
}
