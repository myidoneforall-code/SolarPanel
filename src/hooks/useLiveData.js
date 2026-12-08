import { useEffect, useRef, useState } from "react";
import { PLANT, BLOCKS, LIVE } from "../data/sampleData.js";

// ------------------------------------------------------------
// Live data SIMULATOR.
// Generates realistic readings from the current clock time and
// updates every TICK_MS. Later this hook will be replaced by
// data from the backend API / WebSocket (MQTT -> Python -> MySQL).
// ------------------------------------------------------------
export const TICK_MS = 2000;
const CAP_KW = PLANT.capacityMWp * 1000;
const SUNRISE = 6, SUNSET = 18;

const rnd = (a, b) => a + Math.random() * (b - a);
const hourOf = (d) => d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600;

// Clear-sky solar curve (kW) for a decimal hour
function solarCurve(h) {
  if (h <= SUNRISE || h >= SUNSET) return 0;
  return CAP_KW * 0.65 * Math.sin((Math.PI * (h - SUNRISE)) / (SUNSET - SUNRISE));
}
const loadCurve = (h) => 800 + 140 * ((h - SUNRISE) / (SUNSET - SUNRISE));

// kWh produced from sunrise until hour h (numeric integral)
function energyUntil(h) {
  let e = 0;
  for (let t = SUNRISE; t < Math.min(h, SUNSET); t += 0.05) e += solarCurve(t) * 0.05;
  return e;
}

// One entry per inverter, built from the BLOCKS config
function buildInverters(todayTotal) {
  const list = [];
  let n = 1;
  const totalAc = BLOCKS.reduce((s, b) => s + b.ac, 0);
  BLOCKS.forEach((b) => {
    for (let i = 0; i < b.count; i++) {
      const share = b.ac / totalAc / b.count;
      list.push({
        id: "INV-" + String(n).padStart(2, "0"),
        block: b.block,
        share,
        status: "Running",
        today: todayTotal * share,
        total: (b.total / b.count) + todayTotal * share
      });
      n++;
    }
  });
  // start with one inverter in fault (like a real plant would sometimes have)
  list[list.length - 2].status = "Fault";
  return list;
}

function seedTrend(now) {
  const pts = [];
  const h = hourOf(now);
  for (let t = SUNRISE; t <= Math.min(h, SUNSET); t += 0.25) {
    pts.push({ h: t, solar: solarCurve(t) * rnd(0.95, 1.03), load: loadCurve(t) + rnd(-20, 20) });
  }
  return pts;
}

function computeStatusCounts(inverters, nightTime) {
  const c = { Running: 0, Standby: 0, Fault: 0, Offline: 0 };
  inverters.forEach((inv) => {
    const s = nightTime && inv.status === "Running" ? "Standby" : inv.status;
    c[s]++;
  });
  return c;
}

export default function useLiveData() {
  const init = useRef(null);
  if (!init.current) {
    const now = new Date();
    const today = energyUntil(hourOf(now));
    init.current = {
      inverters: buildInverters(today),
      trend: seedTrend(now),
      gridImport: PLANT.gridImportKWh,
      liveKW: solarCurve(hourOf(now)),
      loadKW: loadCurve(hourOf(now)),
      irradiation: LIVE.irradiation,
      pr: LIVE.pr,
      efficiency: LIVE.efficiency,
      updatedAt: now,
      events: [],
      alarms: [{ id: 1, time: new Date(now.getTime() - 42 * 60000), device: "INV-24", block: "Block - E",
                 type: "Inverter Fault", severity: "High", active: true, ack: false }],
      nextAlarmId: 2
    };
  }
  const [state, setState] = useState(init.current);

  useEffect(() => {
    const id = setInterval(() => {
      setState((s) => {
        const now = new Date();
        const h = hourOf(now);
        const dtHours = TICK_MS / 3600000;

        // cloud effect: random dips
        const cloud = Math.random() < 0.15 ? rnd(0.75, 0.92) : rnd(0.96, 1.03);
        const runningShare = s.inverters.filter((i) => i.status === "Running").reduce((a, i) => a + i.share, 0);
        const liveKW = Math.max(0, solarCurve(h) * cloud * runningShare);
        const loadKW = loadCurve(h) + rnd(-25, 25);
        const irradiation = Math.max(0, Math.round((solarCurve(h) / (CAP_KW * 0.65)) * 1000 * cloud + rnd(-8, 8)));

        // Random inverter events (about one every 30 seconds)
        const events = [...s.events];
        const alarmChanges = [];
        let inverters = s.inverters.map((inv) => ({ ...inv }));
        if (Math.random() < TICK_MS / 30000) {
          const inv = inverters[Math.floor(Math.random() * inverters.length)];
          const next = inv.status === "Running" ? (Math.random() < 0.6 ? "Fault" : "Standby") : "Running";
          events.unshift({ time: now, text: `${inv.id} (${inv.block}) changed to ${next}` });
          inv.status = next;
          alarmChanges.push({ inv, next });
        }
        // keep the plant mostly running: never more than 3 inverters down
        const down = inverters.filter((i) => i.status !== "Running");
        if (down.length > 3) {
          down[0].status = "Running";
          events.unshift({ time: now, text: `${down[0].id} (${down[0].block}) back to Running` });
          alarmChanges.push({ inv: down[0], next: "Running" });
        }

        // energy accumulation per inverter
        const runningTotal = inverters.filter((i) => i.status === "Running").reduce((a, i) => a + i.share, 0) || 1;
        inverters = inverters.map((inv) => {
          if (inv.status !== "Running") return inv;
          const add = liveKW * (inv.share / runningTotal) * dtHours;
          return { ...inv, today: inv.today + add, total: inv.total + add };
        });

        // trend: update the last point, add a new one every 5 minutes
        const trend = [...s.trend];
        const last = trend[trend.length - 1];
        if (h >= SUNRISE && h <= SUNSET) {
          if (!last || h - last.h >= 5 / 60) trend.push({ h, solar: liveKW, load: loadKW });
          else trend[trend.length - 1] = { ...last, solar: (last.solar + liveKW) / 2, load: (last.load + loadKW) / 2 };
        }

        // alarms: raise on Fault/Standby, clear when back to Running
        let alarms = s.alarms.map((a) => ({ ...a }));
        let nextAlarmId = s.nextAlarmId;
        alarmChanges.forEach(({ inv, next }) => {
          alarms.forEach((a) => { if (a.device === inv.id && a.active) { a.active = false; a.clearedAt = now; } });
          if (next !== "Running") {
            alarms.unshift({ id: nextAlarmId++, time: now, device: inv.id, block: inv.block,
              type: next === "Fault" ? "Inverter Fault" : "Inverter Standby", severity: next === "Fault" ? "High" : "Medium",
              active: true, ack: false });
          }
        });
        alarms = alarms.slice(0, 100);

        const gridImport = s.gridImport + (loadKW > liveKW ? (loadKW - liveKW) * dtHours * 0.02 : 0.001);

        return {
          inverters,
          trend,
          gridImport,
          liveKW,
          loadKW,
          irradiation,
          pr: Math.min(88, Math.max(76, s.pr + rnd(-0.3, 0.3))),
          efficiency: Math.min(80, Math.max(72, s.efficiency + rnd(-0.2, 0.2))),
          updatedAt: now,
          events: events.slice(0, 50),
          alarms,
          nextAlarmId
        };
      });
    }, TICK_MS);
    return () => clearInterval(id);
  }, []);

  const night = hourOf(state.updatedAt) < SUNRISE || hourOf(state.updatedAt) > SUNSET;
  const statusCounts = computeStatusCounts(state.inverters, night);

  // live electrical values per inverter
  const runShare = state.inverters.filter((i) => i.status === "Running").reduce((a, i) => a + i.share, 0) || 1;
  const inverters = state.inverters.map((inv, n) => {
    const on = inv.status === "Running" && !night;
    const kw = on ? (state.liveKW * inv.share) / runShare : 0;
    const acV = on ? 413 + ((n * 7) % 9) + Math.random() * 2 : 0;
    return {
      ...inv,
      kw,
      dcV: on ? 620 + ((n * 13) % 40) : 0,
      dcA: on ? (kw * 1000) / (620 + ((n * 13) % 40)) / 0.98 : 0,
      acV,
      acA: on ? (kw * 1000) / (1.732 * acV * 0.99) : 0,
      freq: on ? 49.95 + Math.random() * 0.1 : 0,
      temp: on ? 38 + (kw / (CAP_KW * inv.share)) * 20 + ((n * 3) % 5) : 30,
      efficiency: on ? 97.6 + ((n * 7) % 10) / 10 : 0
    };
  });

  // roll inverters up to the block table
  const blocks = BLOCKS.map((b) => {
    const invs = state.inverters.filter((i) => i.block === b.block);
    const faulty = invs.some((i) => i.status === "Fault");
    const standby = invs.some((i) => i.status === "Standby") || night;
    return {
      ...b,
      today: invs.reduce((a, i) => a + i.today, 0),
      total: invs.reduce((a, i) => a + i.total, 0),
      status: faulty ? "Fault" : standby ? "Standby" : "Running",
      running: invs.filter((i) => i.status === "Running").length,
      kw: inverters.filter((i) => i.block === b.block).reduce((a, i) => a + i.kw, 0)
    };
  });

  const acknowledge = (id) =>
    setState((s) => ({ ...s, alarms: s.alarms.map((a) => (id === "all" || a.id === id ? { ...a, ack: true } : a)) }));

  return { ...state, inverters, blocks, statusCounts, night, acknowledge };
}
