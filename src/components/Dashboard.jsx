import { useState } from "react";
import useLiveData from "../hooks/useLiveData.js";
import { useSettings } from "../SettingsContext.jsx";
import Sidebar from "./Sidebar.jsx";
import Topbar from "./Topbar.jsx";
import Overview from "../pages/Overview.jsx";
import Inverters from "../pages/Inverters.jsx";
import Meters from "../pages/Meters.jsx";
import EnergyAnalysis from "../pages/EnergyAnalysis.jsx";
import PerformancePage from "../pages/PerformancePage.jsx";
import Alarms from "../pages/Alarms.jsx";
import Reports from "../pages/Reports.jsx";
import Settings from "../pages/Settings.jsx";

export default function Dashboard({ user, onLogout }) {
  const [page, setPage] = useState("Overview");
  const [menuOpen, setMenuOpen] = useState(false);
  const live = useLiveData();
  const { settings } = useSettings();
  const plant = settings.plant;

  const todayKWh = live.blocks.reduce((s, b) => s + b.today, 0);
  const alarmCount = live.alarms.filter((a) => a.active && !a.ack).length;
  const go = (name) => { setPage(name); setMenuOpen(false); window.scrollTo(0, 0); };
  const props = { live, plant, todayKWh, go };

  return (
    <div className="app">
      <Sidebar active={page} onSelect={go} alarmCount={alarmCount} open={menuOpen} />
      {menuOpen && <div className="overlay" onClick={() => setMenuOpen(false)} />}
      <main>
        <Topbar user={user} title={page === "Overview" ? "Solar Power Plant Monitoring" : page} plantName={plant.name}
                alarmCount={alarmCount} updatedAt={live.updatedAt} onMenu={() => setMenuOpen(true)} onBell={() => go("Alarms & Events")} onLogout={onLogout} />
        {page === "Overview" && <Overview {...props} />}
        {page === "Inverters" && <Inverters {...props} />}
        {page === "EB Check Meters" && <Meters {...props} />}
        {page === "Energy Analysis" && <EnergyAnalysis {...props} />}
        {page === "Performance" && <PerformancePage {...props} />}
        {page === "Alarms & Events" && <Alarms {...props} />}
        {page === "Reports" && <Reports {...props} />}
        {page === "Settings" && <Settings currentUser={user} />}
        <footer className="site-footer">
          © {new Date().getFullYear()} Photonic System Pvt. Ltd. All rights reserved. · Powered by <b>PSDAS</b>
        </footer>
      </main>
    </div>
  );
}
