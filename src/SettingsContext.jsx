import { createContext, useContext, useEffect, useState } from "react";
import { PLANT } from "./data/sampleData.js";

// Settings are saved in the browser (localStorage) for this sample.
// Later they will be saved in MySQL through the backend.
const DEFAULTS = {
  plant: { ...PLANT, name: "Sample Solar Plant", location: "Tamil Nadu, India" },
  thresholds: { lowPR: 75, lowIrradiation: 200, offlineMinutes: 10, highInverterTemp: 65 },
  users: [{ username: "admin", password: "admin123", role: "Admin" }]
};

const KEY = "solarSettings";
const Ctx = createContext(null);

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(() => {
    try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY)) }; } catch { return DEFAULTS; }
  });
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(settings)); }, [settings]);
  const reset = () => setSettings(DEFAULTS);
  return <Ctx.Provider value={{ settings, setSettings, reset }}>{children}</Ctx.Provider>;
}

export const useSettings = () => useContext(Ctx);
