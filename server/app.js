import cors from "cors";
import express from "express";
import { validateBookInput } from "../shared/books.js";
import { createBookStore } from "./bookStore.js";

export function createApp({ store = createBookStore(), clientDir = null } = {}) {
  const app = express();

  app.use(cors());
  app.use(express.json({ limit: "16kb" }));

  app.get("/api/books", (req, res) => {
    res.json(store.list());
  });

  app.post("/api/books", (req, res) => {
    const result = validateBookInput(req.body);
    if (result.error) {
      return res.status(400).json({ error: result.error });
    }

    res.status(201).json(store.create(result.book));
  });

  app.put("/api/books/:id", (req, res) => {
    const result = validateBookInput(req.body);
    if (result.error) {
      return res.status(400).json({ error: result.error });
    }

    const book = store.update(req.params.id, result.book);
    if (!book) {
      return res.status(404).json({ error: "Book not found." });
    }

    res.json(book);
  });

  app.delete("/api/books/:id", (req, res) => {
    if (!store.remove(req.params.id)) {
      return res.status(404).json({ error: "Book not found." });
    }

    res.status(204).end();
  });

  app.use("/api", (req, res) => {
    res.status(404).json({ error: "API endpoint not found." });
  });

  if (clientDir) {
    app.use(express.static(clientDir));
    app.use((req, res, next) => {
      if (req.method !== "GET" || !req.accepts("html")) {
        return next();
      }

      res.sendFile("index.html", { root: clientDir });
    });
  }

  app.use((req, res) => {
    res.status(404).json({ error: "Not found." });
  });

  app.use((error, req, res, next) => {
    if (res.headersSent) {
      return next(error);
    }

    if (error.type === "entity.too.large") {
      return res.status(413).json({ error: "Request body is too large." });
    }

    if (error instanceof SyntaxError && error.status === 400) {
      return res.status(400).json({ error: "Request body must be valid JSON." });
    }

    res.status(500).json({ error: "Unexpected server error." });
  });

  return app;
}
