function getApiBase() {
  const cfg = window.__ORKIO_CONFIG__ || {};
  let base = (cfg.API_BASE || "").trim();
  if (base.endsWith("/")) base = base.slice(0, -1);
  return base;
}

export const API_BASE = getApiBase();

// Separate tokens (user vs admin) to avoid cross-console conflicts
const USER_TOKEN_KEY = "orkio_user_token";
const ADMIN_TOKEN_KEY = "orkio_admin_token";

export function setUserToken(token) {
  if (token) localStorage.setItem(USER_TOKEN_KEY, token);
  else localStorage.removeItem(USER_TOKEN_KEY);
}
export function getUserToken() {
  return localStorage.getItem(USER_TOKEN_KEY) || "";
}

export function setAdminToken(token) {
  if (token) localStorage.setItem(ADMIN_TOKEN_KEY, token);
  else localStorage.removeItem(ADMIN_TOKEN_KEY);
}
export function getAdminToken() {
  return localStorage.getItem(ADMIN_TOKEN_KEY) || "";
}

// Migrate legacy token key once (best-effort)
(function migrateLegacyToken() {
  try {
    const legacy = localStorage.getItem("orkio_token");
    if (legacy && !getUserToken() && !getAdminToken()) {
      localStorage.setItem(USER_TOKEN_KEY, legacy);
    }
    if (legacy) localStorage.removeItem("orkio_token");
  } catch {}
})();

export function authHeaders(kind = "user") {
  const token = kind === "admin" ? getAdminToken() : getUserToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function apiFetch(path, opts = {}) {
  const url = `${API_BASE}${path}`;
  const headers = opts.headers || {};
  const res = await fetch(url, { ...opts, headers });

  const ct = res.headers.get("content-type") || "";
  const isJson = ct.includes("application/json");
  const body = isJson ? await res.json() : await res.text();

  if (!res.ok) {
    const msg = isJson ? (body?.error || JSON.stringify(body)) : String(body).slice(0, 400);
    throw new Error(`HTTP ${res.status}: ${msg}`);
  }
  return body;
}

export async function apiUpload(kind, file, conversationId = "") {
  const form = new FormData();
  form.append("file", file);
  if (conversationId) form.append("conversationId", conversationId);

  const url = kind === "kb"
    ? `${API_BASE}/api/admin/kb/upload`
    : `${API_BASE}/api/files/upload`;

  const res = await fetch(url, {
    method: "POST",
    headers: { ...authHeaders(kind === "kb" ? "admin" : "user") },
    body: form
  });

  const ct = res.headers.get("content-type") || "";
  const isJson = ct.includes("application/json");
  const body = isJson ? await res.json() : await res.text();

  if (!res.ok) {
    const msg = isJson ? (body?.error || JSON.stringify(body)) : String(body).slice(0, 400);
    throw new Error(`HTTP ${res.status}: ${msg}`);
  }
  return body;
}
