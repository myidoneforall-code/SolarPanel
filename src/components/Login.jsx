import Brand from "./Brand.jsx";
import psdasLogo from "../assets/psdas-logo.png";
import { useState } from "react";

// Sample only: credentials are checked in the browser against users from Settings.
// A real version must check them on the backend server.
import { useSettings } from "../SettingsContext.jsx";

export default function Login({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { settings } = useSettings();

  const submit = (e) => {
    e.preventDefault();
    const u = username.trim();
    if (settings.users.some((x) => x.username === u && x.password === password)) onLogin(u);
    else setError("Invalid username or password");
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <Brand big />
        <p className="login-sub">Solar Power Plant Monitoring</p>
        <div className="login-partner">
          <span>Technology &amp; Manufacturing Partner</span>
          <b>PHOTONIC SYSTEM PVT. LTD.</b>
        </div>
        <form onSubmit={submit} autoComplete="off">
          <label htmlFor="username">Username</label>
          <input id="username" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Enter username" required />
          <label htmlFor="password">Password</label>
          <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter password" required />
          <p className="login-error">{error}</p>
          <button type="submit">Login</button>
        </form>
        <div className="login-powered">
          <span>Powered By</span>
          <img src={psdasLogo} alt="PSDAS" />
        </div>
      </div>
    </div>
  );
}
