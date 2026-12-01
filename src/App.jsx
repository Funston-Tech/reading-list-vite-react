import { useEffect, useMemo, useState } from "react";
import {
  AUTHOR_MAX_LENGTH,
  createBook,
  deleteBook,
  listBooks,
  STATUS_OPTIONS,
  TITLE_MAX_LENGTH,
  updateBook,
} from "./books.js";

const EMPTY_FORM = {
  title: "",
  author: "",
  status: "to-read",
};

function statusLabel(status) {
  return STATUS_OPTIONS.find((option) => option.value === status)?.label;
}

export default function App() {
  const [books, setBooks] = useState([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [loadError, setLoadError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadReadingList() {
      setIsLoading(true);
      setLoadError("");

      try {
        const savedBooks = await listBooks();
        if (active) {
          setBooks(savedBooks);
        }
      } catch (error) {
        if (active) {
          setLoadError(error.message || "Could not load your reading list.");
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    loadReadingList();
    return () => {
      active = false;
    };
  }, [loadAttempt]);

  const counts = useMemo(
    () =>
      books.reduce(
        (total, book) => ({ ...total, [book.status]: total[book.status] + 1 }),
        { "to-read": 0, reading: 0, finished: 0 },
      ),
    [books],
  );

  function openAddForm() {
    setForm({ ...EMPTY_FORM });
    setEditingId(null);
    setFormError("");
    setSaveError("");
    setIsFormOpen(true);
  }

  function openEditForm(book) {
    setForm({ title: book.title, author: book.author, status: book.status });
    setEditingId(book.id);
    setFormError("");
    setSaveError("");
    setIsFormOpen(true);
  }

  function closeForm() {
    setIsFormOpen(false);
    setEditingId(null);
    setForm({ ...EMPTY_FORM });
    setFormError("");
  }

  function updateForm(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
    setFormError("");
    setSaveError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const title = form.title.trim();
    const author = form.author.trim();

    if (!title || !author) {
      setFormError("Enter both a title and an author.");
      return;
    }

    setIsSaving(true);
    setSaveError("");

    try {
      const details = { title, author, status: form.status };
      if (editingId) {
        const updatedBook = await updateBook(editingId, details);
        setBooks((current) =>
          current.map((book) => (book.id === editingId ? updatedBook : book)),
        );
      } else {
        const newBook = await createBook(details);
        setBooks((current) => [...current, newBook]);
      }

      closeForm();
    } catch (error) {
      setSaveError(error.message || "Could not save your latest change.");
    } finally {
      setIsSaving(false);
    }
  }

  async function changeStatus(id, status) {
    const book = books.find((item) => item.id === id);
    if (!book) {
      return;
    }

    setIsSaving(true);
    setSaveError("");

    try {
      const updatedBook = await updateBook(id, {
        title: book.title,
        author: book.author,
        status,
      });
      setBooks((current) => current.map((item) => (item.id === id ? updatedBook : item)));

      if (editingId === id) {
        setForm((current) => ({ ...current, status }));
      }
    } catch (error) {
      setSaveError(error.message || "Could not save your latest change.");
    } finally {
      setIsSaving(false);
    }
  }

  async function removeBook(id) {
    setIsSaving(true);
    setSaveError("");

    try {
      await deleteBook(id);
      setBooks((current) => current.filter((book) => book.id !== id));
      if (editingId === id) {
        closeForm();
      }
    } catch (error) {
      setSaveError(error.message || "Could not remove this book.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          Shelf<span aria-hidden="true">.</span>
        </div>
        <p className="local-note">
          <span aria-hidden="true" /> Saved by the app server
        </p>
      </header>

      <main>
        <section className="intro" aria-labelledby="page-title">
          <div>
            <p className="eyebrow">Your personal library</p>
            <h1 id="page-title">Books worth your time.</h1>
            <p className="intro-copy">
              Keep track of what is next, what you are reading, and what you have
              finished.
            </p>
          </div>
          {!isFormOpen && (
            <button
              className="button button-primary add-button"
              onClick={openAddForm}
              disabled={isLoading || isSaving || Boolean(loadError)}
            >
              <span aria-hidden="true">+</span> Add a book
            </button>
          )}
        </section>

        {saveError && (
          <p className="storage-warning" role="alert">
            {saveError}
          </p>
        )}

        {loadError && (
          <div className="storage-warning" role="alert">
            <p>{loadError}</p>
            <button
              className="text-button"
              type="button"
              onClick={() => setLoadAttempt((attempt) => attempt + 1)}
              disabled={isLoading}
            >
              Try again
            </button>
          </div>
        )}

        {isFormOpen && (
          <form
            className="book-form"
            aria-labelledby="form-title"
            onSubmit={handleSubmit}
            noValidate
          >
            <div className="form-heading">
              <p className="eyebrow">{editingId ? "Update the details" : "A new addition"}</p>
              <h2 id="form-title">{editingId ? "Edit book" : "Add a book"}</h2>
            </div>

            <div className="form-grid">
              <div className="field">
                <label htmlFor="book-title">Title</label>
                <input
                  id="book-title"
                  value={form.title}
                  onChange={(event) => updateForm("title", event.target.value)}
                  maxLength={TITLE_MAX_LENGTH}
                  autoComplete="off"
                  required
                  disabled={isSaving}
                  autoFocus
                />
              </div>
              <div className="field">
                <label htmlFor="book-author">Author</label>
                <input
                  id="book-author"
                  value={form.author}
                  onChange={(event) => updateForm("author", event.target.value)}
                  maxLength={AUTHOR_MAX_LENGTH}
                  autoComplete="off"
                  required
                  disabled={isSaving}
                />
              </div>
              <div className="field">
                <label htmlFor="book-status">Status</label>
                <select
                  id="book-status"
                  value={form.status}
                  onChange={(event) => updateForm("status", event.target.value)}
                  disabled={isSaving}
                >
                  {STATUS_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {formError && (
              <p className="form-error" role="alert">
                {formError}
              </p>
            )}

            <div className="form-actions">
              <button className="button button-primary" type="submit" disabled={isSaving}>
                {editingId ? "Save changes" : "Add book"}
              </button>
              <button
                className="button button-secondary"
                type="button"
                onClick={closeForm}
                disabled={isSaving}
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        <section className="summary" aria-label="Reading progress">
          {STATUS_OPTIONS.map((option) => (
            <div className={`summary-card summary-${option.value}`} key={option.value}>
              <span className="summary-marker" aria-hidden="true" />
              <p>{option.label}</p>
              <strong>{counts[option.value]}</strong>
            </div>
          ))}
        </section>

        <section
          className="library"
          aria-labelledby="library-title"
          aria-busy={isLoading || isSaving}
        >
          <div className="library-heading">
            <h2 id="library-title">Your books</h2>
            <p aria-live="polite">
              {books.length} {books.length === 1 ? "book" : "books"}
            </p>
          </div>

          {isLoading ? (
            <div className="empty-state">
              <h3>Loading your books</h3>
              <p>Your reading list is on its way.</p>
            </div>
          ) : loadError ? (
            <div className="empty-state">
              <h3>Your list is unavailable</h3>
              <p>Check that the app server is running, then try again.</p>
            </div>
          ) : books.length === 0 ? (
            <div className="empty-state">
              <h3>Your list is empty</h3>
              <p>Add a book whenever you are ready to start a new reading list.</p>
              {!isFormOpen && (
                <button
                  className="button button-primary"
                  onClick={openAddForm}
                  disabled={isSaving}
                >
                  Add a book
                </button>
              )}
            </div>
          ) : (
            <ul className="book-list">
              {books.map((book) => (
                <li className="book-card" key={book.id} aria-labelledby={`title-${book.id}`}>
                  <div className="book-details">
                    <span className={`status-badge status-${book.status}`}>
                      {statusLabel(book.status)}
                    </span>
                    <h3 id={`title-${book.id}`}>{book.title}</h3>
                    <p>by {book.author}</p>
                  </div>

                  <div className="book-controls">
                    <div className="status-control">
                      <label htmlFor={`status-${book.id}`}>Status</label>
                      <select
                        id={`status-${book.id}`}
                        value={book.status}
                        onChange={(event) => changeStatus(book.id, event.target.value)}
                        disabled={isSaving}
                      >
                        {STATUS_OPTIONS.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="book-actions">
                      <button
                        className="text-button"
                        onClick={() => openEditForm(book)}
                        aria-label={`Edit ${book.title}`}
                        disabled={isSaving}
                      >
                        Edit
                      </button>
                      <button
                        className="text-button remove-button"
                        onClick={() => removeBook(book.id)}
                        aria-label={`Remove ${book.title}`}
                        disabled={isSaving}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>

      <footer>
        <p>Your list is kept in memory by the app server.</p>
      </footer>
    </div>
  );
}
