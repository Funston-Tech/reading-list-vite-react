export const STORAGE_KEY = "shelf.reading-list.v1";

export const STATUS_OPTIONS = [
  { value: "to-read", label: "To read" },
  { value: "reading", label: "Reading" },
  { value: "finished", label: "Finished" },
];

export const STARTER_BOOKS = [
  {
    id: "starter-clockmakers-garden",
    title: "The Clockmaker's Garden",
    author: "Mara Ellison",
    status: "to-read",
  },
  {
    id: "starter-quiet-orbit",
    title: "Notes from a Quiet Orbit",
    author: "Theo Bennett",
    status: "reading",
  },
  {
    id: "starter-small-moments",
    title: "A Map of Small Moments",
    author: "Ines Rowan",
    status: "finished",
  },
];

const validStatuses = new Set(STATUS_OPTIONS.map((status) => status.value));

function starterBooks() {
  return STARTER_BOOKS.map((book) => ({ ...book }));
}

function isStoredBook(book) {
  return (
    book !== null &&
    typeof book === "object" &&
    typeof book.id === "string" &&
    book.id.length > 0 &&
    typeof book.title === "string" &&
    book.title.trim().length > 0 &&
    typeof book.author === "string" &&
    book.author.trim().length > 0 &&
    validStatuses.has(book.status)
  );
}

export function loadBooks() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);

    // A missing entry means this is the first visit. An empty array is a real,
    // saved list and must stay empty.
    if (saved === null) {
      return starterBooks();
    }

    const books = JSON.parse(saved);
    return Array.isArray(books) && books.every(isStoredBook)
      ? books
      : starterBooks();
  } catch {
    return starterBooks();
  }
}

export function saveBooks(books) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
}

export function createBookId() {
  if (typeof window.crypto?.randomUUID === "function") {
    return window.crypto.randomUUID();
  }

  return `book-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}
