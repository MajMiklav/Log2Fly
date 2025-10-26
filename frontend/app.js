// ===== KONFIG =====
// če uporabljaš drugačne porte, tukaj popravi
const USER_BASE = 'http://localhost:5000';

// ===== JWT helperji =====
function saveToken(token) {
  localStorage.setItem('token', token);
}
function getToken() {
  return localStorage.getItem('token');
}
function clearToken() {
  localStorage.removeItem('token');
}

function goHome() {
  window.location.href = 'home.html';
}
function logoutToLogin() {
  clearToken();
  window.location.href = 'index.html';
}

async function ensureLoggedInOrRedirect() {
  const t = getToken();
  if (!t) return logoutToLogin();
  // ping /me; če pade, nazaj na login
  try { await apiUser('/me', 'GET'); } catch { logoutToLogin(); }
}

// ===== fetch wrapper za user-service =====
async function apiUser(path, method = 'GET', body) {
  const headers = { 'Content-Type': 'application/json' };
  const t = getToken();
  if (t) headers['Authorization'] = 'Bearer ' + t;

  const res = await fetch(USER_BASE + path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  });

  if (!res.ok) {
    let msg = `${res.status} ${res.statusText}`;
    try {
      const data = await res.json();
      msg = data.error || data.message || msg;
    } catch {}
    throw new Error(msg);
  }
  // nekateri endpointi vrnejo 204 (brez bodyja)
  if (res.status === 204) return null;
  return res.json();
}
