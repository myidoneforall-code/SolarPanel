// Deterministic sample history (same numbers every load)
let seed = 42;
const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

const CAP_KWP = 2600;

function dayRecord(date) {
  const month = date.getMonth();
  // seasonal factor: higher in Mar-May, lower in Jul-Nov (monsoon)
  const season = [0.92, 0.98, 1.05, 1.08, 1.06, 0.95, 0.85, 0.86, 0.88, 0.84, 0.82, 0.88][month];
  const cloud = rand() < 0.15 ? 0.55 + rand() * 0.3 : 0.92 + rand() * 0.1;
  const irradiation = +(5.6 * season * cloud).toFixed(2);           // kWh/m2/day
  const pr = +(0.78 + rand() * 0.06).toFixed(3);
  const generation = Math.round(CAP_KWP * irradiation * pr);         // kWh
  const exportKWh = Math.round(generation * (0.988 + rand() * 0.008));
  const importKWh = +(40 + rand() * 40).toFixed(1);
  return {
    date: date.toISOString().slice(0, 10),
    label: date.toLocaleDateString("en-GB", { day: "2-digit", month: "short" }),
    generation, exportKWh, importKWh, irradiation,
    pr: +(pr * 100).toFixed(1),
    cuf: +((generation / (CAP_KWP * 24)) * 100).toFixed(1),
    yield: +(generation / CAP_KWP).toFixed(2)
  };
}

export function lastDays(n = 30) {
  seed = 42;
  const out = [];
  const today = new Date();
  for (let i = n; i >= 1; i--) {
    const d = new Date(today); d.setDate(today.getDate() - i);
    out.push(dayRecord(d));
  }
  return out;
}

export function lastMonths(n = 12) {
  seed = 7;
  const out = [];
  const now = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 15);
    const days = i === 0 ? now.getDate() : new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    let gen = 0, exp = 0, imp = 0, irr = 0, pr = 0;
    for (let k = 0; k < days; k++) {
      const r = dayRecord(d);
      gen += r.generation; exp += r.exportKWh; imp += r.importKWh; irr += r.irradiation; pr += r.pr;
    }
    out.push({
      label: d.toLocaleDateString("en-GB", { month: "short", year: "2-digit" }),
      generation: gen, exportKWh: exp, importKWh: Math.round(imp),
      irradiation: +(irr / days).toFixed(2), pr: +(pr / days).toFixed(1),
      cuf: +((gen / (CAP_KWP * 24 * days)) * 100).toFixed(1)
    });
  }
  return out;
}

export function lastYears() {
  const y = new Date().getFullYear();
  return [
    { label: String(y - 4), generation: 3480210, pr: 81.9 },
    { label: String(y - 3), generation: 3441870, pr: 81.2 },
    { label: String(y - 2), generation: 3398450, pr: 80.6 },
    { label: String(y - 1), generation: 3365920, pr: 80.1 },
    { label: String(y) + " (YTD)", generation: 3124680, pr: 82.6 }
  ];
}
