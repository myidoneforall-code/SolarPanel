// ============================================================
// SAMPLE DATA - change these values to match your plant.
// Later this file can be replaced by data from the backend API.
// ============================================================
export const PLANT = {
  name: "Sample Solar Plant",
  totalPanels: 5200,
  capacityMWp: 2.6,
  co2FactorKgPerKWh: 0.8,   // kg CO2 avoided per kWh
  monthGenerationKWh: 282430,
  yearGenerationKWh: 3124680,
  gridImportKWh: 62.4
};

// Each block: inverters and EB check meters in that block
export const BLOCKS = [
  { block: "Block - A", inverters: "INV-01 to 05", meters: "EB-01 to 05", count: 5, dc: 500, ac: 500, today: 1976.5, total: 615280.0, status: "Running" },
  { block: "Block - B", inverters: "INV-06 to 12", meters: "EB-06 to 12", count: 7, dc: 750, ac: 750, today: 2963.8, total: 915620.0, status: "Running" },
  { block: "Block - C", inverters: "INV-13 to 17", meters: "EB-13 to 17", count: 5, dc: 500, ac: 500, today: 1954.9, total: 601340.0, status: "Running" },
  { block: "Block - D", inverters: "INV-18 to 21", meters: "EB-18 to 21", count: 4, dc: 400, ac: 400, today: 1551.4, total: 479860.0, status: "Running" },
  { block: "Block - E", inverters: "INV-22 to 25", meters: "EB-22 to 25", count: 4, dc: 350, ac: 350, today: 1418.9, total: 427580.0, status: "Fault" }
];

// Inverter status counts (for the donut)
export const INVERTER_STATUS = { Running: 24, Standby: 0, Fault: 1, Offline: 0 };

// Hourly trend for today (kW)
export const TREND = {
  hours: ["06:00","07:00","08:00","09:00","10:00","11:00","12:00","13:00","14:00","15:00","16:00","17:00","18:00"],
  solar: [0, 150, 650, 1150, 1600, 1950, 2050, 2050, 1850, 1450, 950, 250, 0],
  load:  [800, 820, 830, 840, 860, 880, 900, 910, 920, 920, 930, 930, 940]
};

// Live values (simulated)
export const LIVE = { irradiation: 842, pr: 82.6, efficiency: 76.8 };

// Brand shown in the sidebar, login page and browser tab
export const BRAND = { name: "ioTRIX", tagline: "Solar Power Plant Monitoring" };
