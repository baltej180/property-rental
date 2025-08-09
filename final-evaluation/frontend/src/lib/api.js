// API utility for authentication
const API_BASE_URL = "http://localhost:3000"; // Change if your backend runs on a different port

export async function signup({ name, email, password, phone, isOwner }) {
  const res = await fetch(`${API_BASE_URL}/auth/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password, phone, isOwner }),
  });
  return res.json();
}

export async function login({ email, password }) {
  const res = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  return res.json(); // Returns token or error
}

// Helper to get token from localStorage
function getToken() {
  return localStorage.getItem("token");
}

// Wrapper for authenticated requests
export async function authFetch(url, options = {}) {
  const token = getToken();
  return fetch(url, {
    ...options,
    headers: {
      ...(options.headers || {}),
      token: token || "",
    },
  });
}
