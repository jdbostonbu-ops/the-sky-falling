const apiBaseUrl = (import.meta.env.VITE_API_URL ?? "").trim().replace(/\/$/, "");

export const apiUrl = (path: `/api/${string}`) => `${apiBaseUrl}${path}`;
