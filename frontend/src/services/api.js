import { useEffect, useState } from "react";

const API = import.meta.env.VITE_API_URL || "http://localhost:3000";
const TOKEN_KEY = "confortte-admin-token";

const money = (v) => Number(v || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const imageOf = (p) => p?.imagens?.find((i) => i.principal)?.url || p?.imagens?.[0]?.url || "";
const imageUrl = (value) => {
  const url = typeof value === "string"
    ? value
    : value?.url ?? value?.caminho ?? value?.path ?? value?.src ?? "";

  if (typeof url !== "string" || !url.trim()) return "";
  if (/^https?:\/\//i.test(url)) return url;

  return `${API}${url.startsWith("/") ? "" : "/"}${url}`;
};
const slugify = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

async function request(path, options = {}) {
  const token = sessionStorage.getItem(TOKEN_KEY);
  const headers = { ...(options.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(`${API}${path}`, { ...options, headers });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(Array.isArray(data.message) ? data.message.join(", ") : data.message || "Não foi possível concluir a solicitação.");
  return data;
}

function useCatalog() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const reload = async () => {
    setLoading(true);
    try {
      const [p, c] = await Promise.all([request("/produtos"), request("/categorias")]);
      setProducts(Array.isArray(p) ? p : []);
      setCategories(Array.isArray(c) ? c : []);
      setError("");
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { reload(); }, []);
  return { products, categories, loading, error, reload };
}

export { API, TOKEN_KEY, money, imageOf, imageUrl, slugify, request, useCatalog };
