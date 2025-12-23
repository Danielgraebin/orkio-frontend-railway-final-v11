import React from "react";
import { Routes, Route, useNavigate, useLocation } from "react-router-dom";
import Landing from "./pages/Landing.jsx";
import UserConsole from "./pages/UserConsole.jsx";
import AdminConsole from "./pages/AdminConsole.jsx";

export default function App() {
  const nav = useNavigate();
  const loc = useLocation();

  const apiBase = (window.__ORKIO_CONFIG__?.API_BASE || "").trim();

  return (
    <div className="wrap">
      <div className="card topbar">
        <div>
          <div style={{ fontWeight: 900, fontSize: 20 }}>ORKIO</div>
          <div className="muted" style={{ marginTop: 2 }}>Ephphatha 777 • South Summit Demo</div>
        </div>

        <div style={{ display:"flex", gap:10, alignItems:"center", flexWrap:"wrap" }}>
          <button className={"pill" + (loc.pathname === "/" ? " on" : "")} onClick={() => nav("/")}>Landing</button>
          <button className={"pill" + (loc.pathname.startsWith("/app") ? " on" : "")} onClick={() => nav("/app")}>Console User</button>
          <button className={"pill" + (loc.pathname.startsWith("/admin") ? " on" : "")} onClick={() => nav("/admin")}>Console Admin</button>
        </div>
      </div>

      <div style={{ height: 16 }} />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/app" element={<UserConsole />} />
        <Route path="/admin" element={<AdminConsole />} />
      </Routes>

      <div style={{ height: 24 }} />
      {!apiBase && (
        <div className="muted" style={{ fontSize: 12 }}>
          Config: defina <code>ORKIO_API_BASE</code> no Railway do frontend apontando para o backend.
        </div>
      )}
    </div>
  );
}
