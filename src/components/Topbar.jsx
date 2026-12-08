import { useEffect, useRef, useState } from "react";

export default function Topbar({ user, title, plantName, alarmCount, updatedAt, onMenu, onBell, onLogout }) {
  const [now, setNow] = useState(new Date());
  const [menu, setMenu] = useState(false);
  const userRef = useRef(null);
  useEffect(() => {
    const close = (e) => userRef.current && !userRef.current.contains(e.target) && setMenu(false);
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, []);
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const date = now.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  const time = now.toLocaleTimeString("en-GB");

  return (
    <header className="topbar">
      <button className="menu-btn" onClick={onMenu} aria-label="Open menu">☰</button>
      <div className="title">
        <h1>{title}</h1>
        <span className="live-badge"><i></i>LIVE · {plantName} · updated {updatedAt.toLocaleTimeString("en-GB")}</span>
      </div>
      <div className="top-right">
        <div className="pill clock">📅 {date}   {time}</div>
        <button className="pill icon" onClick={onBell} title="Alarms">🔔{alarmCount > 0 && <span className="badge">{alarmCount}</span>}</button>
        <div className="user-wrap" ref={userRef}>
          <button className="pill user" onClick={() => setMenu((m) => !m)} title="Account">👤 {user} ▾</button>
          {menu && (
            <div className="user-menu card">
              <div className="who">Signed in as <b>{user}</b></div>
              <button onClick={onLogout}>⎋ Logout</button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
