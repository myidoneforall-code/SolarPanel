import { useState } from "react";

export default function Alarms({ live }) {
  const [filter, setFilter] = useState("Active");
  const list = live.alarms.filter((a) => filter === "All" || (filter === "Active" ? a.active : !a.active));
  const unack = live.alarms.filter((a) => a.active && !a.ack).length;
  const t = (d) => d.toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", second: "2-digit" });

  return (
    <>
      <section className="kpis three">
        <div className="card kpi"><div className="kpi-ico bad">⚠</div><div><span>Active Alarms</span><b className="bad">{live.alarms.filter((a) => a.active).length}</b></div></div>
        <div className="card kpi"><div className="kpi-ico warn">!</div><div><span>Not Acknowledged</span><b className="warn">{unack}</b></div></div>
        <div className="card kpi"><div className="kpi-ico ok">✓</div><div><span>Cleared</span><b className="ok">{live.alarms.filter((a) => !a.active).length}</b></div></div>
      </section>
      <section className="card">
        <h2>Alarms</h2>
        <div className="toolbar">
          <div className="tabs small">
            {["Active", "Cleared", "All"].map((f) => <button key={f} className={filter === f ? "active" : ""} onClick={() => setFilter(f)}>{f}</button>)}
          </div>
          <button className="btn" disabled={!unack} onClick={() => live.acknowledge("all")}>Acknowledge all</button>
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>#</th><th>Raised</th><th>Device</th><th>Block</th><th>Alarm</th><th>Severity</th><th>State</th><th>Action</th></tr></thead>
            <tbody>
              {list.map((a) => (
                <tr key={a.id} className={a.active && !a.ack ? "alarm-new" : ""}>
                  <td>{a.id}</td><td>{t(a.time)}</td><td><b>{a.device}</b></td><td>{a.block}</td><td>{a.type}</td>
                  <td><span className={"tag " + (a.severity === "High" ? "fault" : "standby")}>{a.severity}</span></td>
                  <td>{a.active ? "Active" : `Cleared ${t(a.clearedAt)}`}</td>
                  <td>{a.ack ? <span className="ok">✓ Acknowledged</span> : <button className="btn small" onClick={() => live.acknowledge(a.id)}>Acknowledge</button>}</td>
                </tr>
              ))}
              {list.length === 0 && <tr><td colSpan="8" className="muted">No alarms here</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
      <section className="card">
        <h2>Event Log</h2>
        <ul className="event-list">
          {live.events.length === 0 && <li className="muted">Waiting for events… (the simulator creates one about every 30 seconds)</li>}
          {live.events.map((e, idx) => <li key={idx}><span className="time">{e.time.toLocaleTimeString("en-GB")}</span>{e.text}</li>)}
        </ul>
      </section>
    </>
  );
}
