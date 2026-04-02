// src/lib/api.ts

export const API_URL = "http://localhost:4000/api"; // backend URL

// Automatically attaches token (if available)
function getHeaders() {
  const token = localStorage.getItem("token");

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  return headers;
}

// ------------ GET -------------
export async function apiGet(url: string) {
  const res = await fetch(`${API_URL}${url}`, {
    method: "GET",
    headers: getHeaders(),
  });

  if (!res.ok) {
    const msg = await res.text();
    throw new Error(msg || "API GET failed");
  }

  return res.json();
}

// ------------ POST -------------
export async function apiPost(url: string, body: any) {
  const res = await fetch(`${API_URL}${url}`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const msg = await res.text();
    throw new Error(msg || "API POST failed");
  }

  return res.json();
}

// ------------ PUT -------------
export async function apiPut(url: string, body: any) {
  const res = await fetch(`${API_URL}${url}`, {
    method: "PUT",
    headers: getHeaders(),
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const msg = await res.text();
    throw new Error(msg || "API PUT failed");
  }

  return res.json();
}

// ------------ DELETE -------------
export async function apiDelete(url: string) {
  const res = await fetch(`${API_URL}${url}`, {
    method: "DELETE",
    headers: getHeaders(),
  });

  if (!res.ok) {
    const msg = await res.text();
    throw new Error(msg || "API DELETE failed");
  }

  return res.json();
}
