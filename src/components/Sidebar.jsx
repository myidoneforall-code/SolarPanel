import Brand from "./Brand.jsx";
import psdasLogo from "../assets/psdas-logo.png";
const MENU = [
  ["⌂", "Overview"], ["▣", "Inverters"], ["◷", "EB Check Meters"], ["▦", "Energy Analysis"],
  ["↗", "Performance"], ["⚠", "Alarms & Events"], ["☰", "Reports"], ["⚙", "Settings"]
];

export default function Sidebar({ active, onSelect, alarmCount, open }) {
  return (
    <aside className={"sidebar" + (open ? " open" : "")}>
      <Brand />
      <div className="partner">
        <span>Technology &amp; Manufacturing Partner</span>
        <b>PHOTONIC SYSTEM PVT. LTD.</b>
        <span>Powered By</span>
        <img className="psdas-logo" src={psdasLogo} alt="PSDAS" />
      </div>
      <div className="side-panel">
      <nav>
        {MENU.map(([icon, name]) => (
          <a key={name} href="#" className={active === name ? "active" : ""}
             onClick={(e) => { e.preventDefault(); onSelect(name); }}>
            {icon} {name}
            {name === "Alarms & Events" && alarmCount > 0 && <span className="badge">{alarmCount}</span>}
          </a>
        ))}
      </nav>
      </div>
    </aside>
  );
}
