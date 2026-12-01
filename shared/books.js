export const STATUS_OPTIONS = [
  { value: "to-read", label: "To read" },
  { value: "reading", label: "Reading" },
  { value: "finished", label: "Finished" },
];

export const TITLE_MAX_LENGTH = 160;
export const AUTHOR_MAX_LENGTH = 120;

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

const validStatuses = new Set(STATUS_OPTIONS.map((option) => option.value));

export function validateBookInput(input) {
  if (input === null || typeof input !== "object" || Array.isArray(input)) {
    return { error: "Request body must be a JSON object." };
  }

  const title = typeof input.title === "string" ? input.title.trim() : "";
  const author = typeof input.author === "string" ? input.author.trim() : "";

  if (!title || !author) {
    return { error: "Title and author are required." };
  }

  if (title.length > TITLE_MAX_LENGTH) {
    return { error: `Title must be ${TITLE_MAX_LENGTH} characters or fewer.` };
  }

  if (author.length > AUTHOR_MAX_LENGTH) {
    return { error: `Author must be ${AUTHOR_MAX_LENGTH} characters or fewer.` };
  }

  if (!validStatuses.has(input.status)) {
    return { error: "Status must be to-read, reading, or finished." };
  }

  return { book: { title, author, status: input.status } };
}
