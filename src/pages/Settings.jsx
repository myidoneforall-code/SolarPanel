import { useState } from "react";
import { useSettings } from "../SettingsContext.jsx";

function Field({ label, value, onChange, type = "text", step }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input type={type} step={step} value={value} onChange={(e) => onChange(type === "number" ? Number(e.target.value) : e.target.value)} />
    </label>
  );
}

export default function Settings({ currentUser }) {
  const { settings, setSettings, reset } = useSettings();
  const [tab, setTab] = useState("Plant");
  const [plant, setPlant] = useState(settings.plant);
  const [th, setTh] = useState(settings.thresholds);
  const [newUser, setNewUser] = useState({ username: "", password: "", role: "Operator" });
  const [msg, setMsg] = useState("");

  const flash = (m) => { setMsg(m); setTimeout(() => setMsg(""), 2500); };
  const savePlant = () => { setSettings((s) => ({ ...s, plant })); flash("Plant details saved"); };
  const saveTh = () => { setSettings((s) => ({ ...s, thresholds: th })); flash("Alarm thresholds saved"); };
  const addUser = () => {
    if (!newUser.username || !newUser.password) return flash("Enter username and password");
    if (settings.users.some((u) => u.username === newUser.username)) return flash("User already exists");
    setSettings((s) => ({ ...s, users: [...s.users, newUser] }));
    setNewUser({ username: "", password: "", role: "Operator" });
    flash("User added");
  };
  const removeUser = (name) => {
    if (name === currentUser) return flash("You cannot delete yourself");
    setSettings((s) => ({ ...s, users: s.users.filter((u) => u.username !== name) }));
  };
  const p = (k) => (v) => setPlant({ ...plant, [k]: v });
  const t = (k) => (v) => setTh({ ...th, [k]: v });

  return (
    <section className="card">
      <h2>Settings</h2>
      <div className="toolbar">
        <div className="tabs small">
          {["Plant", "Alarm Thresholds", "Users"].map((x) => <button key={x} className={tab === x ? "active" : ""} onClick={() => setTab(x)}>{x}</button>)}
        </div>
        {msg && <span className="saved">✓ {msg}</span>}
      </div>

      {tab === "Plant" && (
        <div className="form">
          <Field label="Plant Name" value={plant.name} onChange={p("name")} />
          <Field label="Location" value={plant.location} onChange={p("location")} />
          <Field label="Total PV Panels" type="number" value={plant.totalPanels} onChange={p("totalPanels")} />
          <Field label="Installed Capacity (MWp)" type="number" step="0.01" value={plant.capacityMWp} onChange={p("capacityMWp")} />
          <Field label="CO₂ factor (kg per kWh)" type="number" step="0.01" value={plant.co2FactorKgPerKWh} onChange={p("co2FactorKgPerKWh")} />
          <div className="form-actions">
            <button className="btn" onClick={savePlant}>Save</button>
            <button className="btn outline" onClick={() => { reset(); window.location.reload(); }}>Reset all settings</button>
          </div>
        </div>
      )}

      {tab === "Alarm Thresholds" && (
        <div className="form">
          <Field label="Low PR alarm below (%)" type="number" value={th.lowPR} onChange={t("lowPR")} />
          <Field label="Low irradiation (W/m²)" type="number" value={th.lowIrradiation} onChange={t("lowIrradiation")} />
          <Field label="Mark offline after no data (minutes)" type="number" value={th.offlineMinutes} onChange={t("offlineMinutes")} />
          <Field label="High inverter temperature (°C)" type="number" value={th.highInverterTemp} onChange={t("highInverterTemp")} />
          <div className="form-actions"><button className="btn" onClick={saveTh}>Save</button></div>
        </div>
      )}

      {tab === "Users" && (
        <div className="form">
          <div className="table-wrap">
            <table className="small">
              <thead><tr><th>Username</th><th>Role</th><th>Action</th></tr></thead>
              <tbody>
                {settings.users.map((u) => (
                  <tr key={u.username}>
                    <td>{u.username}{u.username === currentUser && " (you)"}</td><td>{u.role}</td>
                    <td><button className="btn small outline" onClick={() => removeUser(u.username)}>Delete</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <h3 className="sub">Add User</h3>
          <div className="form-row">
            <Field label="Username" value={newUser.username} onChange={(v) => setNewUser({ ...newUser, username: v })} />
            <Field label="Password" type="password" value={newUser.password} onChange={(v) => setNewUser({ ...newUser, password: v })} />
            <label className="field"><span>Role</span>
              <select value={newUser.role} onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}>
                <option>Admin</option><option>Operator</option><option>Viewer</option>
              </select>
            </label>
          </div>
          <div className="form-actions"><button className="btn" onClick={addUser}>Add User</button></div>
          <p className="hint">Sample only: users are saved in this browser. The real version will store them securely on the server.</p>
        </div>
      )}
    </section>
  );
}
