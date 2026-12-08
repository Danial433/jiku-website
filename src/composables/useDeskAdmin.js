import { ref } from "vue";
import { DESK_API } from "@/composables/useDeskNotes";

/*
|--------------------------------------------------------------------------
| Desk Editor: owner sign-in and the /admin API (jiku-labs-api, src/desk.js)
|--------------------------------------------------------------------------
|
| Sign-in is Cloudflare Access on api.jikulabs.xyz/admin/*. The site never
| stores an admin flag: every request sends the Access cookie and the Worker
| checks it. signIn() is a full-page visit (Access must show its login page),
| which comes back to the site with ?desk-editor=1.
|
| Development: run the Worker locally and start Vite with
|   VITE_DESK_API=http://localhost:8787
| then put a test token (signed with the local test key, see the Worker's
| .dev.vars.example) in localStorage "jiku-desk-dev-token".
|
*/

// "unknown" | "checking" | "signed-in" | "signed-out" | "not-owner" | "offline"
const session = ref("unknown");
const email = ref("");

export class DeskApiError extends Error {
  constructor(status, code, extra = {}) {
    super(code);
    this.status = status;
    this.code = code;
    this.extra = extra;
  }
}

async function request(method, path, body) {
  const headers = { "X-Requested-With": "XMLHttpRequest", Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (import.meta.env.DEV) {
    const token = localStorage.getItem("jiku-desk-dev-token");
    if (token) headers["Cf-Access-Jwt-Assertion"] = token;
  }

  let response;
  try {
    response = await fetch(`${DESK_API}${path}`, {
      method,
      credentials: "include",
      cache: "no-store",
      headers,
      body: body === undefined ? undefined : JSON.stringify(body)
    });
  } catch {
    // Network failure, or Access answered an expired session with a
    // cross-origin redirect the browser refused to follow.
    throw new DeskApiError(0, "network");
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    // Not JSON (e.g. an Access page): handled by the status below.
  }

  if (response.status === 401) session.value = "signed-out";
  if (response.status === 403 && data?.error === "not_the_owner") session.value = "not-owner";
  if (!response.ok) {
    const { error, ...extra } = data || {};
    throw new DeskApiError(response.status, error || "http_error", extra);
  }
  return data;
}

async function checkSession() {
  session.value = "checking";
  try {
    const data = await request("GET", "/admin/me");
    email.value = data.email;
    session.value = "signed-in";
  } catch (error) {
    if (error.status === 401) session.value = "signed-out";
    else if (error.status === 403) session.value = "not-owner";
    else session.value = "offline";
  }
}

function signIn() {
  const returnTo = encodeURIComponent(window.location.origin + "/");
  window.location.assign(`${DESK_API}/admin/login?returnTo=${returnTo}`);
}

function signOut() {
  session.value = "signed-out";
  window.location.assign(`${DESK_API}/cdn-cgi/access/logout`);
}

export function useDeskAdmin() {
  return {
    session,
    email,
    checkSession,
    signIn,
    signOut,
    listNotes: () => request("GET", "/admin/notes").then((d) => d.notes),
    saveNote: (id, note) => request(id ? "PUT" : "POST", id ? `/admin/notes/${id}` : "/admin/notes", note).then((d) => d.note),
    listFacts: () => request("GET", "/admin/facts").then((d) => d.facts),
    saveFact: (id, fact) => request(id ? "PUT" : "POST", id ? `/admin/facts/${id}` : "/admin/facts", fact).then((d) => d.fact)
  };
}
