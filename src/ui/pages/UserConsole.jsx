import React, { useEffect, useState } from "react";
import { apiFetch, apiUpload, authHeaders, setUserToken, getUserToken } from "../api.js";

export default function UserConsole() {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [token, setTok] = useState(getUserToken());

  const [me, setMe] = useState(null);
  const [gate, setGate] = useState("");

  const [convos, setConvos] = useState([]);
  const [activeId, setActiveId] = useState("");
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [out, setOut] = useState("");
  const [err, setErr] = useState("");

  async function loadMe() {
    try {
      if (!getUserToken()) { setMe(null); setGate(""); return; }
      const r = await apiFetch("/api/me", { headers: { ...authHeaders("user") } });
      setMe(r.user || null);
      const st = r.user?.status || "";
      if (st === "pending") setGate("Aguardando aprovação do superadmin.");
      else if (st === "blocked") setGate("Conta bloqueada. Contate o admin.");
      else setGate("");
    } catch {
      setMe(null); setGate("");
    }
  }

  async function register() {
    setErr(""); setOut("");
    try {
      const r = await apiFetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, name, password })
      });
      setUserToken(r.token); setTok(r.token);
      await loadMe();
      setOut("Cadastro realizado. Aguarde aprovação para liberar o chat.");
    } catch (e) { setErr(String(e.message || e)); }
  }

  async function login() {
    setErr(""); setOut("");
    try {
      const r = await apiFetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      setUserToken(r.token); setTok(r.token);
      await loadMe();
      setOut("Login OK.");
    } catch (e) { setErr(String(e.message || e)); }
  }

  async function logout() {
    setErr(""); setOut("");
    setUserToken(""); setTok("");
    setMe(null); setGate("");
    setConvos([]); setActiveId(""); setMessages([]);
  }

  async function loadConvos() {
    setErr("");
    try {
      const r = await apiFetch("/api/chat/conversations", { headers: { ...authHeaders("user") } });
      setConvos(r.items || []);
    } catch (e) { setErr(String(e.message || e)); }
  }

  async function newConvo() {
    setErr(""); setOut("");
    try {
      const r = await apiFetch("/api/chat/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders("user") },
        body: JSON.stringify({ title: "Nova conversa" })
      });
      setActiveId(r.id);
      await loadConvos();
    } catch (e) { setErr(String(e.message || e)); }
  }

  async function loadMessages(cid) {
    setErr("");
    try {
      const r = await apiFetch(`/api/chat/conversations/${cid}`, { headers: { ...authHeaders("user") } });
      setMessages(r.messages || []);
    } catch (e) { setErr(String(e.message || e)); }
  }

  async function send() {
    setErr(""); setOut("");
    const msg = input.trim();
    if (!msg) return;
    if (!activeId) return setErr("Crie uma conversa primeiro.");
    setInput("");
    try {
      const r = await apiFetch("/api/chat/send", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders("user") },
        body: JSON.stringify({ conversationId: activeId, message: msg })
      });
      setOut(r.answer || "");
      await loadMessages(activeId);
    } catch (e) { setErr(String(e.message || e)); }
  }

  async function uploadToChat(file) {
    setErr(""); setOut("");
    if (!activeId) return setErr("Crie uma conversa antes de enviar arquivo.");
    try {
      const r = await apiUpload("chat", file, activeId);
      setOut(`Upload OK. docId=${r.docId} indexed=${r.indexed} chunks=${r.addedChunks}`);
    } catch (e) { setErr(String(e.message || e)); }
  }

  useEffect(() => { (async()=>{ await loadMe(); })(); }, []);
  useEffect(() => { if (token) loadConvos(); }, [token]);

  const canChat = (me?.status === "approved") || (me?.role === "admin") || (me?.role === "superadmin");

  return (
    <div className="grid2">
      <div className="card">
        <div style={{ fontWeight: 900, fontSize: 18, marginBottom: 10 }}>Cadastro/Login (User)</div>
        <input className="in" placeholder="email" value={email} onChange={e=>setEmail(e.target.value)} />
        <div style={{ height: 8 }} />
        <input className="in" placeholder="nome" value={name} onChange={e=>setName(e.target.value)} />
        <div style={{ height: 8 }} />
        <input className="in" placeholder="senha" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
        <div style={{ height: 10 }} />
        <div style={{ display:"flex", gap:10, flexWrap:"wrap", alignItems:"center" }}>
          <button className="btn primary" onClick={register}>Cadastrar</button>
          <button className="btn" onClick={login}>Login</button>
          <button className="btn" onClick={logout}>Sair</button>
          <span className="pill muted">Token: {getUserToken() ? "OK" : "—"}</span>
        </div>

        <div style={{ height: 10 }} />
        {me && (
          <div className="muted" style={{ fontSize: 12 }}>
            Status: <b>{me.status}</b> • Role: <b>{me.role}</b>
          </div>
        )}
        {gate && <div className="muted" style={{ marginTop: 6, color:"#f6c453" }}>{gate}</div>}

        <div style={{ height: 10 }} />
        {err && <pre className="err">{err}</pre>}
        {out && <pre className="ok">{out}</pre>}
      </div>

      {canChat ? (
        <div className="card">
          <div style={{ fontWeight: 900, fontSize: 18, marginBottom: 10 }}>Chat + Upload (User)</div>

          <div style={{ display:"flex", gap:10, flexWrap:"wrap", alignItems:"center" }}>
            <button className="btn primary" onClick={newConvo} disabled={!getUserToken()}>Nova conversa</button>
            <select value={activeId} onChange={e=>setActiveId(e.target.value)} style={{ padding:"10px 12px", borderRadius: 12, color:"#e8eef9", border:"1px solid rgba(255,255,255,.16)", background:"rgba(0,0,0,.18)" }}>
              <option value="">(selecione)</option>
              {convos.map(c => <option key={c.id} value={c.id}>{c.title} • {c.id.slice(0,6)}</option>)}
            </select>

            <label className="btn" style={{ cursor: getUserToken() ? "pointer" : "not-allowed", opacity: getUserToken() ? 1 : .5 }}>
              Upload p/ chat
              <input type="file" style={{ display:"none" }} disabled={!getUserToken()} onChange={e=>{ const f=e.target.files?.[0]; if(f) uploadToChat(f); e.target.value=""; }} />
            </label>
          </div>

          <div style={{ height: 10 }} />
          <textarea className="in" rows={7} placeholder="Digite sua mensagem..." value={input} onChange={e=>setInput(e.target.value)} />
          <div style={{ height: 10 }} />
          <button className="btn primary" style={{ width:"100%" }} onClick={send} disabled={!getUserToken() || !activeId}>Enviar</button>

          <div style={{ height: 12 }} />
          <div style={{ fontWeight: 800, marginBottom: 6 }}>Histórico</div>
          <div className="box">
            {(!activeId) ? <div className="muted">(vazio)</div> : (
              <div>
                <button className="btn" onClick={()=>loadMessages(activeId)}>Recarregar</button>
                <div style={{ height: 10 }} />
                {(messages || []).map(m => (
                  <div key={m.id} style={{ marginBottom: 10 }}>
                    <div className="muted" style={{ fontSize: 12, marginBottom: 4 }}>{m.role}</div>
                    <div>{m.content}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="card">
          <div style={{ fontWeight: 900, fontSize: 18, marginBottom: 10 }}>Chat + Upload (User)</div>
          <div className="muted">Após cadastrar e fazer login, aguarde aprovação do superadmin para liberar o chat.</div>
          {gate && <div className="muted" style={{ marginTop: 8, color:"#f6c453" }}>{gate}</div>}
        </div>
      )}
    </div>
  );
}
