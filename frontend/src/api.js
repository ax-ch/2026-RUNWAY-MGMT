const API_BASE = import.meta.env.VITE_API_BASE || "";

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.detail || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  // Auth
  login: (payload) =>
    request("/api/auth/login", { method: "POST", body: JSON.stringify(payload) }),
  register: (payload) =>
    request("/api/auth/register", { method: "POST", body: JSON.stringify(payload) }),

  // Angels
  getAngels: () => request("/api/angels"),
  createAngel: (payload) =>
    request("/api/angels", { method: "POST", body: JSON.stringify(payload) }),
  updateAngel: (id, payload) =>
    request(`/api/angels/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  deleteAngel: (id) => request(`/api/angels/${id}`, { method: "DELETE" }),

  // Wings
  getWings: () => request("/api/wings"),
  createWings: (payload) =>
    request("/api/wings", { method: "POST", body: JSON.stringify(payload) }),
  updateWings: (id, payload) =>
    request(`/api/wings/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  deleteWings: (id) => request(`/api/wings/${id}`, { method: "DELETE" }),

  // Segments
  getSegments: () => request("/api/segments"),
  createSegment: (payload) =>
    request("/api/segments", { method: "POST", body: JSON.stringify(payload) }),
  updateSegment: (id, payload) =>
    request(`/api/segments/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  deleteSegment: (id) => request(`/api/segments/${id}`, { method: "DELETE" }),

  // Looks / Cues
  getLooks: () => request("/api/looks"),
  createLook: (payload) =>
    request("/api/looks", { method: "POST", body: JSON.stringify(payload) }),
  updateLook: (id, payload) =>
    request(`/api/looks/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  deleteLook: (id) => request(`/api/looks/${id}`, { method: "DELETE" }),

  // Multi-Entity Dispatch & Complete
  checkDispatch: (id) => request(`/api/looks/${id}/dispatch-check`),
  dispatchLook: (id) => request(`/api/looks/${id}/dispatch`, { method: "POST" }),
  completeLook: (id) => request(`/api/looks/${id}/complete`, { method: "POST" }),

  // Session
  resetSession: () => request("/api/session/reset", { method: "POST" }),
};
