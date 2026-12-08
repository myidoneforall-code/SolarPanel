import { useState } from "react";
import Login from "./components/Login.jsx";
import Dashboard from "./components/Dashboard.jsx";
import { SettingsProvider } from "./SettingsContext.jsx";

export default function App() {
  const [user, setUser] = useState(() => sessionStorage.getItem("solarUser"));

  const handleLogin = (name) => {
    sessionStorage.setItem("solarUser", name);
    setUser(name);
  };
  const handleLogout = () => {
    sessionStorage.removeItem("solarUser");
    setUser(null);
  };

  return (
    <SettingsProvider>
      {user ? <Dashboard user={user} onLogout={handleLogout} /> : <Login onLogin={handleLogin} />}
    </SettingsProvider>
  );
}
