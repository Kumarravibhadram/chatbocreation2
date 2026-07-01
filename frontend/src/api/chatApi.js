const API_BASE = '';

const handle = async (res) => {
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Request failed' }));
    throw new Error(err.detail || 'Request failed');
  }
  return res.json();
};

export const createSession = () =>
  fetch(`${API_BASE}/api/session/new`, { method: 'POST' }).then(handle);

export const listSessions = () =>
  fetch(`${API_BASE}/api/sessions`).then(handle);

export const getHistory = (sessionId) =>
  fetch(`${API_BASE}/api/session/${sessionId}/history`).then(handle);

export const sendMessage = (sessionId, message) =>
  fetch(`${API_BASE}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ session_id: sessionId, message }),
  }).then(handle);

export const deleteSession = (sessionId) =>
  fetch(`${API_BASE}/api/session/${sessionId}`, { method: 'DELETE' }).then(handle);

export const clearSession = (sessionId) =>
  fetch(`${API_BASE}/api/session/${sessionId}/clear`, { method: 'PATCH' }).then(handle);
