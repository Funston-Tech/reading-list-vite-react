import { useEffect, useMemo, useState } from "react";
import {
  createBookId,
  loadBooks,
  saveBooks,
  STATUS_OPTIONS,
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
  const [books, setBooks] = useState(loadBooks);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [saveError, setSaveError] = useState(false);

  useEffect(() => {
    try {
      saveBooks(books);
      setSaveError(false);
    } catch {
      setSaveError(true);
    }
  }, [books]);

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
    setIsFormOpen(true);
  }

  function openEditForm(book) {
    setForm({ title: book.title, author: book.author, status: book.status });
    setEditingId(book.id);
    setFormError("");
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
  }

  function handleSubmit(event) {
    event.preventDefault();
    const title = form.title.trim();
    const author = form.author.trim();

    if (!title || !author) {
      setFormError("Enter both a title and an author.");
      return;
    }

    if (editingId) {
      setBooks((current) =>
        current.map((book) =>
          book.id === editingId ? { ...book, title, author, status: form.status } : book,
        ),
      );
    } else {
      setBooks((current) => [
        ...current,
        { id: createBookId(), title, author, status: form.status },
      ]);
    }

    closeForm();
  }

  function changeStatus(id, status) {
    setBooks((current) =>
      current.map((book) => (book.id === id ? { ...book, status } : book)),
    );

    if (editingId === id) {
      setForm((current) => ({ ...current, status }));
    }
  }

  function removeBook(id) {
    setBooks((current) => current.filter((book) => book.id !== id));
    if (editingId === id) {
      closeForm();
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          Shelf<span aria-hidden="true">.</span>
        </div>
        <p className="local-note">
          <span aria-hidden="true" /> Saved in this browser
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
            <button className="button button-primary add-button" onClick={openAddForm}>
              <span aria-hidden="true">+</span> Add a book
            </button>
          )}
        </section>

        {saveError && (
          <p className="storage-warning" role="alert">
            This browser could not save your latest change. Check that site storage is
            available and try again.
          </p>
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
                  maxLength={160}
                  autoComplete="off"
                  required
                  autoFocus
                />
              </div>
              <div className="field">
                <label htmlFor="book-author">Author</label>
                <input
                  id="book-author"
                  value={form.author}
                  onChange={(event) => updateForm("author", event.target.value)}
                  maxLength={120}
                  autoComplete="off"
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="book-status">Status</label>
                <select
                  id="book-status"
                  value={form.status}
                  onChange={(event) => updateForm("status", event.target.value)}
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
              <button className="button button-primary" type="submit">
                {editingId ? "Save changes" : "Add book"}
              </button>
              <button className="button button-secondary" type="button" onClick={closeForm}>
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

        <section className="library" aria-labelledby="library-title">
          <div className="library-heading">
            <h2 id="library-title">Your books</h2>
            <p aria-live="polite">
              {books.length} {books.length === 1 ? "book" : "books"}
            </p>
          </div>

          {books.length === 0 ? (
            <div className="empty-state">
              <h3>Your list is empty</h3>
              <p>Add a book whenever you are ready to start a new reading list.</p>
              {!isFormOpen && (
                <button className="button button-primary" onClick={openAddForm}>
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
                      >
                        Edit
                      </button>
                      <button
                        className="text-button remove-button"
                        onClick={() => removeBook(book.id)}
                        aria-label={`Remove ${book.title}`}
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
        <p>Your list stays on this device, in this browser.</p>
      </footer>
    </div>
  );
}
