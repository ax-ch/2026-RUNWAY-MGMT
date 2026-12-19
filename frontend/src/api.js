import { mockApi } from "./mockBackend";

const API_BASE = import.meta.env.VITE_API_BASE || "";
const ENABLE_LOCAL_FALLBACK =
  import.meta.env.VITE_ENABLE_LOCAL_FALLBACK !== "false";
const FALLBACK_STATUSES = new Set([404, 405, 500, 502, 503, 504]);

let useLocalFallback = false;

async function request(path, options = {}, fallbackFn) {
  if (ENABLE_LOCAL_FALLBACK && useLocalFallback && fallbackFn) {
    return fallbackFn();
  }

  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
      ...options,
    });
  } catch (err) {
    if (ENABLE_LOCAL_FALLBACK && !API_BASE && fallbackFn) {
      useLocalFallback = true;
      return fallbackFn();
    }
    throw err;
  }

  const contentType = res.headers.get("content-type") || "";
  const isJson = contentType.includes("application/json");

  if (
    ENABLE_LOCAL_FALLBACK &&
    !isJson &&
    !API_BASE &&
    FALLBACK_STATUSES.has(res.status) &&
    fallbackFn
  ) {
    useLocalFallback = true;
    return fallbackFn();
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.detail || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  // Auth
  login: (payload) =>
    request(
      "/api/auth/login",
      { method: "POST", body: JSON.stringify(payload) },
      () => mockApi.login(payload)
    ),
  register: (payload) =>
    request(
      "/api/auth/register",
      { method: "POST", body: JSON.stringify(payload) },
      () => mockApi.register(payload)
    ),

  // Angels
  getAngels: () => request("/api/angels", {}, () => mockApi.getAngels()),
  createAngel: (payload) =>
    request(
      "/api/angels",
      { method: "POST", body: JSON.stringify(payload) },
      () => mockApi.createAngel(payload)
    ),
  updateAngel: (id, payload) =>
    request(
      `/api/angels/${id}`,
      { method: "PUT", body: JSON.stringify(payload) },
      () => mockApi.updateAngel(id, payload)
    ),
  deleteAngel: (id) =>
    request(`/api/angels/${id}`, { method: "DELETE" }, () => mockApi.deleteAngel(id)),

  // Wings
  getWings: () => request("/api/wings", {}, () => mockApi.getWings()),
  createWings: (payload) =>
    request(
      "/api/wings",
      { method: "POST", body: JSON.stringify(payload) },
      () => mockApi.createWings(payload)
    ),
  updateWings: (id, payload) =>
    request(
      `/api/wings/${id}`,
      { method: "PUT", body: JSON.stringify(payload) },
      () => mockApi.updateWings(id, payload)
    ),
  deleteWings: (id) =>
    request(`/api/wings/${id}`, { method: "DELETE" }, () => mockApi.deleteWings(id)),

  // Segments
  getSegments: () => request("/api/segments", {}, () => mockApi.getSegments()),
  createSegment: (payload) =>
    request(
      "/api/segments",
      { method: "POST", body: JSON.stringify(payload) },
      () => mockApi.createSegment(payload)
    ),
  updateSegment: (id, payload) =>
    request(
      `/api/segments/${id}`,
      { method: "PUT", body: JSON.stringify(payload) },
      () => mockApi.updateSegment(id, payload)
    ),
  deleteSegment: (id) =>
    request(
      `/api/segments/${id}`,
      { method: "DELETE" },
      () => mockApi.deleteSegment(id)
    ),

  // Looks / Cues
  getLooks: () => request("/api/looks", {}, () => mockApi.getLooks()),
  createLook: (payload) =>
    request(
      "/api/looks",
      { method: "POST", body: JSON.stringify(payload) },
      () => mockApi.createLook(payload)
    ),
  updateLook: (id, payload) =>
    request(
      `/api/looks/${id}`,
      { method: "PUT", body: JSON.stringify(payload) },
      () => mockApi.updateLook(id, payload)
    ),
  deleteLook: (id) =>
    request(`/api/looks/${id}`, { method: "DELETE" }, () => mockApi.deleteLook(id)),

  // Multi-Entity Dispatch & Complete
  checkDispatch: (id) =>
    request(`/api/looks/${id}/dispatch-check`, {}, () => mockApi.checkDispatch(id)),
  dispatchLook: (id) =>
    request(
      `/api/looks/${id}/dispatch`,
      { method: "POST" },
      () => mockApi.dispatchLook(id)
    ),
  completeLook: (id) =>
    request(
      `/api/looks/${id}/complete`,
      { method: "POST" },
      () => mockApi.completeLook(id)
    ),

  // Session
  resetSession: () =>
    request("/api/session/reset", { method: "POST" }, () => mockApi.resetSession()),
};
