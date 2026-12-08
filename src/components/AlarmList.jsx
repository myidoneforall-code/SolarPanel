export default function AlarmList({ events, inverters }) {
  const active = inverters.filter((i) => i.status !== "Running");
  return (
    <>
      <section className="card">
        <h2>Active Alarms ({active.length})</h2>
        <ul className="event-list">
          {active.length === 0 && <li className="muted">No active alarms</li>}
          {active.map((i) => (
            <li key={i.id}><span className={"tag " + i.status.toLowerCase()}>{i.status}</span>{i.id} · {i.block}</li>
          ))}
        </ul>
      </section>
      <section className="card">
        <h2>Event Log</h2>
        <ul className="event-list">
          {events.length === 0 && <li className="muted">Waiting for events… (simulator creates one about every 30 seconds)</li>}
          {events.map((e, idx) => (
            <li key={idx}><span className="time">{e.time.toLocaleTimeString("en-GB")}</span>{e.text}</li>
          ))}
        </ul>
      </section>
    </>
  );
}
