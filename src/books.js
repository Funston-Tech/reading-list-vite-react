export {
  AUTHOR_MAX_LENGTH,
  STARTER_BOOKS,
  STATUS_OPTIONS,
  TITLE_MAX_LENGTH,
} from "../shared/books.js";

const API_BASE_URL = (import.meta.env.VITE_API_URL || "/api").replace(/\/+$/, "");

async function request(path, options = {}) {
  let response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: {
        Accept: "application/json",
        ...(options.body ? { "Content-Type": "application/json" } : {}),
      },
    });
  } catch {
    throw new Error("Could not reach the reading-list API.");
  }

  const data = response.status === 204 ? null : await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.error || `The reading-list API returned ${response.status}.`);
  }

  return data;
}

export function listBooks() {
  return request("/books");
}

export function createBook(details) {
  return request("/books", { method: "POST", body: JSON.stringify(details) });
}

export function updateBook(id, details) {
  return request(`/books/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify(details),
  });
}

export function deleteBook(id) {
  return request(`/books/${encodeURIComponent(id)}`, { method: "DELETE" });
}
