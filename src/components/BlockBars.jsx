import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { fmt } from "../utils.js";

// Live kW per block, used in the Live Generation popup
export default function BlockBars({ blocks }) {
  const data = blocks.map((b) => ({ name: b.block.replace("Block - ", "Block "), kw: Math.round(b.kw), today: Math.round(b.today) }));
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <CartesianGrid stroke="#e9edf2" vertical={false} />
        <XAxis dataKey="name" tick={{ fontSize: 12 }} />
        <YAxis tick={{ fontSize: 12 }} width={50} />
        <Tooltip formatter={(v, n) => [fmt(v) + (n === "kw" ? " kW" : " kWh"), n === "kw" ? "Live Power" : "Today"]} cursor={{ fill: "rgba(27,111,209,.08)" }} />
        <Bar dataKey="kw" fill="#22a447" radius={[6, 6, 0, 0]} isAnimationActive={false} />
      </BarChart>
    </ResponsiveContainer>
  );
}
