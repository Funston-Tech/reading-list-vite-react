import { once } from "node:events";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { AUTHOR_MAX_LENGTH, STARTER_BOOKS, TITLE_MAX_LENGTH } from "../shared/books.js";
import { createApp } from "./app.js";

let server;
let baseUrl;

beforeEach(async () => {
  server = createApp().listen(0, "127.0.0.1");
  await once(server, "listening");
  baseUrl = `http://127.0.0.1:${server.address().port}/api/books`;
});

afterEach(async () => {
  server.close();
  await once(server, "close");
});

function request(path = "", options = {}) {
  return fetch(`${baseUrl}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...options.headers },
  });
}

describe("books API", () => {
  it("returns the synthetic starter records without duplicating them", async () => {
    const firstResponse = await request();
    expect(firstResponse.status).toBe(200);
    expect(await firstResponse.json()).toEqual(STARTER_BOOKS);

    const secondResponse = await request();
    expect(await secondResponse.json()).toEqual(STARTER_BOOKS);
  });

  it("creates a trimmed book and returns it on subsequent reads", async () => {
    const response = await request("", {
      method: "POST",
      body: JSON.stringify({
        title: "  The Paper Observatory  ",
        author: "  Lena North  ",
        status: "reading",
      }),
    });

    expect(response.status).toBe(201);
    const created = await response.json();
    expect(created).toEqual({
      id: expect.any(String),
      title: "The Paper Observatory",
      author: "Lena North",
      status: "reading",
    });

    const listResponse = await request();
    const books = await listResponse.json();
    expect(books).toHaveLength(4);
    expect(books.at(-1)).toEqual(created);
  });

  it.each([
    ["blank fields", { title: " ", author: "", status: "to-read" }],
    ["a missing author", { title: "A Valid Title", status: "to-read" }],
    [
      "a long title",
      { title: "T".repeat(TITLE_MAX_LENGTH + 1), author: "A. Writer", status: "to-read" },
    ],
    [
      "a long author",
      { title: "A Valid Title", author: "A".repeat(AUTHOR_MAX_LENGTH + 1), status: "to-read" },
    ],
    ["an invalid status", { title: "A Valid Title", author: "A. Writer", status: "paused" }],
  ])("rejects %s", async (label, input) => {
    const response = await request("", { method: "POST", body: JSON.stringify(input) });

    expect(response.status).toBe(400);
    expect((await response.json()).error).toEqual(expect.any(String));
    expect(await (await request()).json()).toEqual(STARTER_BOOKS);
  });

  it("rejects malformed JSON and non-object request bodies", async () => {
    const malformed = await request("", { method: "POST", body: "{not-json" });
    expect(malformed.status).toBe(400);

    const nonObject = await request("", { method: "POST", body: JSON.stringify([]) });
    expect(nonObject.status).toBe(400);
  });

  it("updates all editable fields and preserves the book ID", async () => {
    const id = STARTER_BOOKS[0].id;
    const details = {
      title: "A Cartography of Clouds",
      author: "Nico Vale",
      status: "finished",
    };
    const response = await request(`/${id}`, { method: "PUT", body: JSON.stringify(details) });

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ id, ...details });

    const books = await (await request()).json();
    expect(books.find((book) => book.id === id)).toEqual({ id, ...details });
  });

  it("validates updates without changing the stored record", async () => {
    const original = STARTER_BOOKS[0];
    const response = await request(`/${original.id}`, {
      method: "PUT",
      body: JSON.stringify({ ...original, status: "abandoned" }),
    });

    expect(response.status).toBe(400);
    const books = await (await request()).json();
    expect(books.find((book) => book.id === original.id)).toEqual(original);
  });

  it("returns 404 when updating or deleting a missing book", async () => {
    const update = await request("/missing-book", {
      method: "PUT",
      body: JSON.stringify({ title: "A Valid Title", author: "A. Writer", status: "to-read" }),
    });
    expect(update.status).toBe(404);

    const removal = await request("/missing-book", { method: "DELETE" });
    expect(removal.status).toBe(404);
  });

  it("deletes books and keeps an empty list empty across reads", async () => {
    for (const book of STARTER_BOOKS) {
      const response = await request(`/${book.id}`, { method: "DELETE" });
      expect(response.status).toBe(204);
    }

    expect(await (await request()).json()).toEqual([]);
    expect(await (await request()).json()).toEqual([]);

    const repeatedDelete = await request(`/${STARTER_BOOKS[0].id}`, { method: "DELETE" });
    expect(repeatedDelete.status).toBe(404);
  });
});
