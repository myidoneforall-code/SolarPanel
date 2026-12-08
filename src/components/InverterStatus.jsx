import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from "recharts";
import { STATUS_COLORS } from "../utils.js";

export default function InverterStatus({ status, onSelect }) {
  const total = Object.values(status).reduce((a, b) => a + b, 0);
  const data = Object.entries(status).map(([name, value]) => ({ name, value }));

  return (
    <div className="card">
      <h2>Inverter Status</h2>
      <div className="inv-status">
        <div className="donut-wrap">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={data.filter((d) => d.value > 0)} dataKey="value" nameKey="name" innerRadius="70%" outerRadius="95%"
                   startAngle={90} endAngle={-270} paddingAngle={1} isAnimationActive={false}
                   onClick={(d) => onSelect(d.name)} style={{ cursor: "pointer" }}>
                {data.filter((d) => d.value > 0).map((d) => <Cell key={d.name} fill={STATUS_COLORS[d.name]} />)}
              </Pie>
              <Tooltip formatter={(v, n) => [`${v} inverters`, n]} />
            </PieChart>
          </ResponsiveContainer>
          <div className="donut-text"><b>{total}</b><span>Inverters</span></div>
        </div>
        <ul className="status-list">
          {data.map(({ name, value }) => (
            <li key={name} className="clickable" onClick={() => onSelect(name)} title={`Show ${name} inverters`}>
              <span className="dot" style={{ background: STATUS_COLORS[name] }}></span>{name}<b>{value}</b>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
