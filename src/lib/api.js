// src/lib/api.js

const DEV = location.hostname === "localhost" || location.hostname === "127.0.0.1";
const API_BASE = "http://localhost:4000";
const BASE = import.meta.env.BASE_URL || "/";
const STATIC_URL = `${BASE}data.json`;

let _cache = null;

async function fetchJSON(url) {
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

async function getAllData() {
  if (_cache) return _cache;

  let data;
  if (DEV) {
    try {
      const [brands, bodyTypes, cars] = await Promise.all([
        fetchJSON(`${API_BASE}/brands`),
        fetchJSON(`${API_BASE}/bodyTypes`),
        fetchJSON(`${API_BASE}/cars`)
      ]);
      data = { brands, bodyTypes, cars };
    } catch (err) {
      console.warn('Falling back to static file', err);
    }
  }

  if (!data) {
    data = await fetchJSON(STATIC_URL);
  }

  _cache = data;
  return data;
}

// Exports
export async function getAllCars() {
  const data = await getAllData();
  return data.cars || [];
}

export async function getBrands() {
  const data = await getAllData();
  return data.brands || [];
}

export async function getBodyTypes() {
  const data = await getAllData();
  return data.bodyTypes || [];
}
