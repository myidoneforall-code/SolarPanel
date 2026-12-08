export const fmt = (n, d = 0) =>
  Number(n).toLocaleString("en-IN", { minimumFractionDigits: d, maximumFractionDigits: d });

export const STATUS_COLORS = { Running: "#22a447", Standby: "#f2b705", Fault: "#e23b3b", Offline: "#9aa3ad" };
