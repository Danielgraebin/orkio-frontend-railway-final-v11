
import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch, API_BASE } from "../api.js";

export default function Landing() {
  const nav = useNavigate();
  const [health, setHealth] = useState(null);
  const [err, setErr] = useState("");

  const displayBase = useMemo(() => API_BASE || "(não definida)", []);

  async function testBackend() {
    setErr(""); setHealth(null);
    try {
      const h = await apiFetch("/health");
      setHealth(h);
    } catch (e) {
      setErr(String(e?.message || e));
    }
  }

  return (
    <div>
      {/* Local styles inspired by the provided site layout (single-file landing) */}
      <style>{`
        .hero {
          position: relative;
          overflow: hidden;
          border-radius: 18px;
          border: 1px solid rgba(0,170,255,.22);
          background: linear-gradient(135deg, #0b1220 0%, #152a44 55%, rgba(0,170,255,.18) 100%);
          box-shadow: 0 12px 40px rgba(0,0,0,.35);
          padding: 26px;
        }
        .hero:before{
          content:"";
          position:absolute;
          inset:-40%;
          background:
            radial-gradient(circle at 30% 30%, rgba(0,170,255,.18), transparent 55%),
            radial-gradient(circle at 70% 60%, rgba(246,196,83,.10), transparent 55%);
          filter: blur(14px);
          pointer-events:none;
        }
        .heroInner{ position:relative; z-index:1; text-align:center; }
        .tag {
          display:inline-flex;
          align-items:center;
          gap:10px;
          padding:7px 12px;
          border-radius:999px;
          border:1px solid rgba(255,255,255,.14);
          background: rgba(0,0,0,.18);
          font-size: 12px;
        }
        .dot { width:8px; height:8px; border-radius:99px; background:#f6c453; box-shadow:0 0 14px rgba(246,196,83,.30); }
        .h1 {
          margin: 14px 0 10px;
          font-size: 40px;
          line-height: 1.08;
          font-weight: 900;
          letter-spacing: .01em;
        }
        .lead { max-width: 980px; margin: 0 auto; line-height: 1.7; }
        .ctaRow { display:flex; gap:12px; flex-wrap: wrap; justify-content:center; margin-top: 16px; }
        .grid { display:grid; gap:16px; }
        @media (min-width: 920px){ .grid2 { grid-template-columns: 1fr 1fr; } }
        .sectionTitle { display:flex; align-items:center; justify-content:space-between; gap:12px; margin: 18px 0 10px; }
        .chip {
          display:inline-flex; align-items:center; gap:8px;
          padding:6px 10px; border-radius:999px;
          border:1px solid rgba(255,255,255,.12);
          background: rgba(0,0,0,.16);
          font-size: 12px;
        }
        .miniDot{ width:8px; height:8px; border-radius:99px; background: rgba(0,170,255,.95); box-shadow:0 0 14px rgba(0,170,255,.20); }
        .anchorNav { display:flex; gap:10px; flex-wrap:wrap; justify-content:center; margin-top: 10px; }
        .anchorNav a { opacity:.88; text-decoration:none; border:1px solid rgba(255,255,255,.10); background: rgba(0,0,0,.10); padding:8px 10px; border-radius: 12px; }
        .anchorNav a:hover { opacity: 1; border-color: rgba(0,170,255,.25); }
        .smallNote { font-size: 12px; opacity: .75; }
        .hr { height: 1px; background: rgba(255,255,255,.10); margin: 18px 0; }
      `}</style>

      <section className="hero" aria-label="ORKIO landing hero">
        <div className="heroInner">
          <span className="tag">
            <span className="dot" aria-hidden="true" />
            Private Beta • B2B-ready • Segurança & Governança
          </span>

          <div className="h1">Orkio — Governable AI para executar operações reais</div>

          <p className="lead">
            Uma <b>IA executiva</b> que coordena agentes, integra sistemas e executa processos com{" "}
            <b>governança</b>, <b>trilha de auditoria</b> e <b>segurança por design</b> — pronta para B2B.
          </p>

          <div className="muted" style={{ marginTop: 10, fontStyle: "italic" }}>
            “Onde a inteligência encontra harmonia.”{" "}
            <span className="muted">Não é um chatbot. É uma estrutura de decisão e execução.</span>
          </div>

          <div className="ctaRow">
            <button className="btn primary" onClick={() => nav("/app")}>
              Abrir Console User
            </button>
            <button className="btn" onClick={() => nav("/admin")}>
              Abrir Console Admin
            </button>
            <button className="btn" onClick={testBackend}>
              Testar backend
            </button>
          </div>

          <div className="smallNote" style={{ marginTop: 10 }}>
            API Base: <code>{displayBase}</code>
          </div>

          {err && <div className="err" style={{ marginTop: 10 }}>{err}</div>}
          {health && <pre className="ok" style={{ marginTop: 10 }}>{JSON.stringify(health, null, 2)}</pre>}

          <div className="anchorNav" aria-label="Navegação do site">
            <a href="#sobre">Sobre</a>
            <a href="#diferenciais">Diferenciais</a>
            <a href="#para-quem">Para quem é</a>
            <a href="#casos">Uso na prática</a>
            <a href="#arquitetura">Arquitetura</a>
            <a href="#contato">Contato</a>
          </div>
        </div>
      </section>

      <div style={{ height: 16 }} />

      <section id="sobre" className="grid grid2" aria-label="Sobre">
        <div className="card">
          <div className="sectionTitle">
            <h2 style={{ margin: 0 }}>O problema</h2>
            <span className="chip"><span className="miniDot" aria-hidden="true" />B2B</span>
          </div>
          <p className="muted" style={{ marginTop: 0 }}>
            Empresas querem usar IA para executar projetos reais, mas sofrem com ferramentas soltas e sem governança:
            chat aqui, automação ali — e pouca rastreabilidade.
          </p>
          <ul className="muted" style={{ marginTop: 10 }}>
            <li>Baixa auditabilidade e risco de vazamento</li>
            <li>Integrações fragmentadas e difíceis de manter</li>
            <li>Falta de isolamento por organização (multi-tenant)</li>
            <li>Sem política clara de acesso, retenção e trilhas</li>
          </ul>
        </div>

        <div className="card">
          <div className="sectionTitle">
            <h2 style={{ margin: 0 }}>O que é o Orkio</h2>
            <span className="chip"><span className="miniDot" aria-hidden="true" />Core</span>
          </div>
          <p className="muted" style={{ marginTop: 0 }}>
            O Orkio é uma <b>IA executiva</b> que coordena agentes e ferramentas como uma organização real:
            você define o objetivo, e o Orkio distribui, integra, executa e registra — com políticas e auditoria.
          </p>
          <ul className="muted" style={{ marginTop: 10 }}>
            <li><b>Chat GPT-like</b> (threads, arquivos, ações)</li>
            <li><b>Studio</b> (builder e configuração de agentes)</li>
            <li><b>Agents Graph</b> (handoff, notify, invoke)</li>
            <li><b>Connectors Hub</b> + <b>Trust &amp; Audit</b></li>
          </ul>
        </div>
      </section>

      <div className="hr" />

      <section id="diferenciais" className="card" aria-label="Diferenciais">
        <div className="sectionTitle">
          <h2 style={{ margin: 0 }}>Por que o Orkio é diferente</h2>
          <span className="chip"><span className="miniDot" aria-hidden="true" />Governança</span>
        </div>

        <div className="grid grid2">
          <div className="card">
            <h3 style={{ marginTop: 0 }}>IA Centralizada</h3>
            <p className="muted">
              Em vez de dezenas de IAs soltas, o Orkio cria um <b>núcleo central de decisão</b> que coordena agentes,
              dados e sistemas do negócio.
            </p>
          </div>

          <div className="card">
            <h3 style={{ marginTop: 0 }}>Agentes como Executivos</h3>
            <p className="muted">
              Cada agente tem papel claro: <b>CEO AI</b>, <b>CFO AI</b>, Operações, Dados, Compliance.
              Colaboração real com handoffs e responsabilidades.
            </p>
          </div>

          <div className="card">
            <h3 style={{ marginTop: 0 }}>Governança por Design</h3>
            <p className="muted">
              Logs, políticas, isolamento por organização e auditoria não são extras. São parte da arquitetura desde o início.
            </p>
          </div>

          <div className="card">
            <h3 style={{ marginTop: 0 }}>Auditável de ponta a ponta</h3>
            <p className="muted">
              Cada ação executada por agentes pode ser rastreada, justificada e exportada. Aprovações, políticas e logs por organização.
            </p>
          </div>
        </div>
      </section>

      <div className="hr" />

      <section id="para-quem" className="card" aria-label="Para quem é">
        <div className="sectionTitle">
          <h2 style={{ margin: 0 }}>Para quem é</h2>
          <span className="chip"><span className="miniDot" aria-hidden="true" />B2B</span>
        </div>
        <ul className="muted" style={{ marginTop: 10 }}>
          <li><b>Bancos e gestoras:</b> crédito, compliance, dossiês, relatórios e trilhas auditáveis.</li>
          <li><b>Empresas com operações críticas:</b> backoffice, SLA, integrações e governança.</li>
          <li><b>Consultorias B2B:</b> cada cliente vira um workspace com agentes e memória isolada.</li>
        </ul>
      </section>

      <div className="hr" />

      <section id="casos" className="card" aria-label="Uso na prática">
        <div className="sectionTitle">
          <h2 style={{ margin: 0 }}>O que o Orkio faz na prática</h2>
          <span className="chip"><span className="miniDot" aria-hidden="true" />Casos</span>
        </div>
        <ul className="muted" style={{ marginTop: 10 }}>
          <li><b>Fintech:</b> IA executiva define estratégia → CFO AI analisa métricas → agentes executam onboarding, risco, compliance e relatórios auditáveis.</li>
          <li><b>Serviços:</b> coordena atendimento, operações, backoffice e indicadores.</li>
          <li><b>Consultorias:</b> cada cliente vira um “workspace de agentes” com memória, histórico e governança.</li>
          <li><b>Equipes internas:</b> integra ferramentas e padroniza execução (SLA, logs, decisões) com segurança.</li>
        </ul>
      </section>

      <div className="hr" />

      <section id="arquitetura" className="card" aria-label="Arquitetura">
        <div className="sectionTitle">
          <h2 style={{ margin: 0 }}>Arquitetura (visão rápida)</h2>
          <span className="chip"><span className="miniDot" aria-hidden="true" />Agents Graph</span>
        </div>
        <p className="muted" style={{ marginTop: 0 }}>
          Uma forma simples de explicar: o Orkio opera como uma “empresa de agentes” com uma IA executiva no topo.
        </p>
        <div className="muted smallNote">
          (O diagrama completo pode ser mantido no deck/site institucional. Aqui focamos no app-demo.)
        </div>
      </section>

      <div className="hr" />

      <section id="contato" className="card" aria-label="Contato">
        <div className="sectionTitle">
          <h2 style={{ margin: 0 }}>Agendar demo (15 min)</h2>
          <span className="chip"><span className="miniDot" aria-hidden="true" />Contato</span>
        </div>
        <p className="muted" style={{ marginTop: 0 }}>
          WhatsApp direto para agendar a demo do ORKIO.
        </p>
        <div className="ctaRow" style={{ justifyContent: "flex-start" }}>
          <a className="btn primary" href="https://wa.me/5551989697605?text=Ol%C3%A1!%20Quero%20agendar%20uma%20demo%20do%20ORKIO.%20Meu%20nome%20%C3%A9%20____%20e%20o%20use%20case%20%C3%A9%20____." target="_blank" rel="noreferrer">
            Chamar no WhatsApp
          </a>
          <button className="btn" onClick={() => nav("/admin")}>Configurar Admin</button>
        </div>
        <div className="muted smallNote" style={{ marginTop: 10 }}>
          © ORKIO™ • Private Beta • Governable AI by PatroAI™
        </div>
      </section>
    </div>
  );
}
