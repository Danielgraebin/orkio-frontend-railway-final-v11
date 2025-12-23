import React, { useEffect, useState } from "react";
import { apiFetch, apiUpload, authHeaders, setAdminToken, getAdminToken } from "../api.js";

export default function AdminConsole() {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [inviteCode, setInviteCode] = useState("EFATA777");
  const [token, setTok] = useState(getAdminToken());
  const isLogged = Boolean(token);


  const [apiKey, setApiKey] = useState("");
  const [status, setStatus] = useState(null);

  const [users, setUsers] = useState([]);
  const [pending, setPending] = useState([]);
  const [audit, setAudit] = useState([]);

  const [out, setOut] = useState("");
  const [err, setErr] = useState("");

  async function refresh() {
    if (!getAdminToken()) return;
    try {
      const st = await apiFetch("/api/admin/settings/status", { headers: { ...authHeaders("admin") } });
      setStatus(st);
    } catch {}
    try {
      const u = await apiFetch("/api/admin/users", { headers: { ...authHeaders("admin") } });
      setUsers(u.users || []);
    } catch {}
    try {
      const p = await apiFetch("/api/admin/users/pending", { headers: { ...authHeaders("admin") } });
      setPending(p.users || []);
    } catch {}
    try {
      const a = await apiFetch("/api/admin/audit", { headers: { ...authHeaders("admin") } });
      setAudit(a.items || []);
    } catch {}
  }

  async function registerAdmin() {
    setErr(""); setOut("");
    try {
      const r = await apiFetch("/api/admin/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, name, password, inviteCode })
      });
      setAdminToken(r.token); setTok(r.token);
      setOut("Admin cadastrado.");
      await refresh();
    } catch (e) { setErr(String(e.message || e)); }
  }

  async function loginAdmin() {
    setErr(""); setOut("");
    try {
      const r = await apiFetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      setAdminToken(r.token); setTok(r.token);
      setOut("Login admin OK.");
      await refresh();
    } catch (e) { setErr(String(e.message || e)); }
  }

  async function logout() {
    setErr(""); setOut("");
    setAdminToken(""); setTok("");
    setStatus(null); setUsers([]); setPending([]); setAudit([]);
  }

  async function saveKey() {
    setErr(""); setOut("");
    try {
      const r = await apiFetch("/api/admin/settings/openai-key", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders("admin") },
        body: JSON.stringify({ apiKey })
      });
      setOut(r.ok ? "Key salva." : "Falha ao salvar key.");
      await refresh();
    } catch (e) { setErr(String(e.message || e)); }
  }

  async function uploadToKB(file) {
    setErr(""); setOut("");
    try {
      const r = await apiUpload("kb", file);
      setOut(`Upload KB OK. docId=${r.docId} indexed=${r.indexed} chunks=${r.addedChunks}`);
      await refresh();
    } catch (e) { setErr(String(e.message || e)); }
  }

  async function approveUser(id) {
    setErr(""); setOut("");
    try {
      await apiFetch(`/api/admin/users/${id}/approve`, { method:"POST", headers: { ...authHeaders("admin") } });
      setOut("Usuário aprovado.");
      await refresh();
    } catch (e) { setErr(String(e.message || e)); }
  }

  async function blockUser(id) {
    setErr(""); setOut("");
    try {
      await apiFetch(`/api/admin/users/${id}/block`, { method:"POST", headers: { ...authHeaders("admin") } });
      setOut("Usuário bloqueado.");
      await refresh();
    } catch (e) { setErr(String(e.message || e)); }
  }

  useEffect(() => { refresh(); }, [token]);

  const logged = !!getAdminToken();

  return (
    <div className="grid2">
      <div className="card">
        <div style={{ fontWeight: 900, fontSize: 18, marginBottom: 10 }}>Admin</div>

        <input className="in" placeholder="email" value={email} onChange={e=>setEmail(e.target.value)} />
        <div style={{ height: 8 }} />
        <input className="in" placeholder="nome" value={name} onChange={e=>setName(e.target.value)} />
        <div style={{ height: 8 }} />
        <input className="in" placeholder="senha" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
        <div style={{ height: 8 }} />
        <input className="in" placeholder="invite code" value={inviteCode} onChange={e=>setInviteCode(e.target.value)} />

        <div style={{ height: 10 }} />
        <div style={{ display:"flex", gap:10, flexWrap:"wrap", alignItems:"center" }}>
          <button className="btn primary" onClick={registerAdmin}>Cadastrar admin</button>
          <button className="btn" onClick={loginAdmin}>Login admin</button>
          <button className="btn" onClick={logout}>Sair</button>
          <span className="pill muted">Token: {logged ? "OK" : "—"}</span>
        </div>

        <div style={{ height: 12 }} />
        {!logged ? (
          <div className="muted" style={{ fontSize: 12 }}>
            Faça login como admin para habilitar configurações (OpenAI / Knowledge Base).
          </div>
        ) : (
          <>
            <div style={{ fontWeight: 900, fontSize: 16, marginBottom: 8 }}>OpenAI</div>
            <input className="in" placeholder="sk-..." value={apiKey} onChange={e=>setApiKey(e.target.value)} />
            <div style={{ height: 10 }} />
            <button className="btn primary" style={{ width:"100%" }} onClick={saveKey}>Salvar key</button>

            <div style={{ height: 10 }} />
            <div className="muted" style={{ fontSize: 12 }}>
              Key armazenada: <b>{status?.keyStored ? "true" : "false"}</b> • Chat model: <b>{status?.chatModel || "—"}</b>
            </div>

            <div style={{ height: 14 }} />
            <div style={{ fontWeight: 900, fontSize: 16, marginBottom: 8 }}>Upload p/ Knowledge Base</div>
            <label className="btn" style={{ cursor:"pointer" }}>
              Upload p/ Knowledge Base
              <input type="file" style={{ display:"none" }} onChange={e=>{ const f=e.target.files?.[0]; if(f) uploadToKB(f); e.target.value=""; }} />
            </label>
          </>
        )}

        <div style={{ height: 10 }} />
        {err && <pre className="err">{err}</pre>}
        {out && <pre className="ok">{out}</pre>}
      </div>

      <div className="card">
        <div style={{ fontWeight: 900, fontSize: 18, marginBottom: 10 }}>Users & Audit</div>

        {!logged ? (
          <div className="muted">(faça login para carregar usuários)</div>
        ) : (
          <>
            <div style={{ fontWeight: 800, marginBottom: 6 }}>Pendentes</div>
            <div className="box">
              {(!pending || pending.length===0) ? <div className="muted">(vazio)</div> : pending.map(u => (
                <div key={u.id} style={{ display:"flex", gap:10, alignItems:"center", justifyContent:"space-between", padding:"6px 0", borderBottom:"1px solid rgba(255,255,255,.08)" }}>
                  <div style={{ minWidth:0 }}>
                    <div style={{ fontWeight:700, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{u.email}</div>
                    <div className="muted" style={{ fontSize:12 }}>{u.name} • {u.id.slice(0,6)}</div>
                  </div>
                  <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
                    <button className="btn primary" onClick={()=>approveUser(u.id)}>Aprovar</button>
                    <button className="btn" onClick={()=>blockUser(u.id)}>Bloquear</button>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ height: 14 }} />
            <div style={{ fontWeight: 800, marginBottom: 6 }}>Usuários (últimos 200)</div>
            <div className="box">
              {(!users || users.length===0) ? <div className="muted">(vazio)</div> : users.map(u => (
                <div key={u.id} style={{ padding:"6px 0", borderBottom:"1px solid rgba(255,255,255,.06)" }}>
                  <div style={{ fontWeight: 700 }}>{u.role} • {u.email} • {u.name}</div>
                  <div className="muted" style={{ fontSize:12 }}>status: {u.status || "—"} • id: {u.id}</div>
                </div>
              ))}
            </div>

            <div style={{ height: 14 }} />
            <div style={{ fontWeight: 800, marginBottom: 6 }}>Audit (últimos 200)</div>
            <div className="box">
              {(!audit || audit.length===0) ? <div className="muted">(vazio)</div> : audit.map(a => (
                <div key={a.id} style={{ padding:"6px 0", borderBottom:"1px solid rgba(255,255,255,.06)" }}>
                  <div style={{ fontWeight: 700 }}>{a.ts} • {a.actor_role} • {a.actor_email} • {a.action}</div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
