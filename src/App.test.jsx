import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App.jsx";
import { listBooks, STARTER_BOOKS } from "./books.js";

const api = vi.hoisted(() => ({ books: [], nextId: 1 }));

vi.mock("./books.js", async (importOriginal) => {
  const actual = await importOriginal();

  return {
    ...actual,
    listBooks: vi.fn(async () => api.books.map((book) => ({ ...book }))),
    createBook: vi.fn(async (details) => {
      const book = { id: `test-book-${api.nextId++}`, ...details };
      api.books.push(book);
      return { ...book };
    }),
    updateBook: vi.fn(async (id, details) => {
      const index = api.books.findIndex((book) => book.id === id);
      if (index === -1) {
        throw new Error("Book not found.");
      }

      api.books[index] = { ...api.books[index], ...details };
      return { ...api.books[index] };
    }),
    deleteBook: vi.fn(async (id) => {
      const index = api.books.findIndex((book) => book.id === id);
      if (index === -1) {
        throw new Error("Book not found.");
      }

      api.books.splice(index, 1);
      return null;
    }),
  };
});

describe("reading list", () => {
  beforeEach(() => {
    api.books = STARTER_BOOKS.map((book) => ({ ...book }));
    api.nextId = 1;
    vi.clearAllMocks();
  });

  it("loads three books on the first visit without duplicating them on reload", async () => {
    const firstVisit = render(<App />);

    expect(await screen.findAllByRole("listitem")).toHaveLength(3);
    for (const book of STARTER_BOOKS) {
      expect(screen.getByRole("listitem", { name: book.title })).toBeInTheDocument();
    }
    expect(api.books).toHaveLength(3);

    firstVisit.unmount();
    render(<App />);

    expect(await screen.findAllByRole("listitem")).toHaveLength(3);
    expect(api.books).toHaveLength(3);
    expect(listBooks).toHaveBeenCalledTimes(2);
  });

  it("saves a book through add, edit, status, delete, and reload round trips", async () => {
    const user = userEvent.setup();
    let view = render(<App />);
    await screen.findAllByRole("listitem");

    await user.click(screen.getByRole("button", { name: "Add a book" }));
    let form = screen.getByRole("form", { name: "Add a book" });
    await user.type(within(form).getByLabelText("Title"), "A Field Guide to Rain");
    await user.type(within(form).getByLabelText("Author"), "Rowan Hale");
    await user.selectOptions(within(form).getByLabelText("Status"), "reading");
    await user.click(within(form).getByRole("button", { name: "Add book" }));

    expect(
      await screen.findByRole("listitem", { name: "A Field Guide to Rain" }),
    ).toBeInTheDocument();
    expect(api.books).toHaveLength(4);

    view.unmount();
    view = render(<App />);
    expect(
      await screen.findByRole("listitem", { name: "A Field Guide to Rain" }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Edit A Field Guide to Rain" }));
    form = screen.getByRole("form", { name: "Edit book" });
    await user.clear(within(form).getByLabelText("Title"));
    await user.type(within(form).getByLabelText("Title"), "A Field Guide to Rainfall");
    await user.clear(within(form).getByLabelText("Author"));
    await user.type(within(form).getByLabelText("Author"), "R. Hale");
    await user.click(within(form).getByRole("button", { name: "Save changes" }));

    expect(
      await screen.findByRole("listitem", { name: "A Field Guide to Rainfall" }),
    ).toBeInTheDocument();
    view.unmount();
    view = render(<App />);
    let card = await screen.findByRole("listitem", { name: "A Field Guide to Rainfall" });
    expect(within(card).getByText("by R. Hale")).toBeInTheDocument();
    expect(within(card).getByLabelText("Status")).toHaveValue("reading");

    await user.selectOptions(within(card).getByLabelText("Status"), "finished");
    await waitFor(() => expect(within(card).getByLabelText("Status")).toHaveValue("finished"));
    view.unmount();
    view = render(<App />);
    card = await screen.findByRole("listitem", { name: "A Field Guide to Rainfall" });
    expect(within(card).getByLabelText("Status")).toHaveValue("finished");

    const titles = [
      ...STARTER_BOOKS.map((book) => book.title),
      "A Field Guide to Rainfall",
    ];
    for (const title of titles) {
      await user.click(screen.getByRole("button", { name: `Remove ${title}` }));
      await waitFor(() =>
        expect(screen.queryByRole("button", { name: `Remove ${title}` })).not.toBeInTheDocument(),
      );
    }

    expect(screen.getByText("Your list is empty")).toBeInTheDocument();
    expect(api.books).toEqual([]);

    view.unmount();
    render(<App />);

    expect(await screen.findByText("Your list is empty")).toBeInTheDocument();
    expect(screen.queryByRole("listitem")).not.toBeInTheDocument();
    expect(screen.getByText("0 books")).toBeInTheDocument();
    expect(api.books).toEqual([]);
  });

  it("does not add a book with blank details", async () => {
    const user = userEvent.setup();
    render(<App />);
    await screen.findAllByRole("listitem");

    await user.click(screen.getByRole("button", { name: "Add a book" }));
    const form = screen.getByRole("form", { name: "Add a book" });
    await user.type(within(form).getByLabelText("Title"), "   ");
    await user.type(within(form).getByLabelText("Author"), "   ");
    await user.click(within(form).getByRole("button", { name: "Add book" }));

    expect(screen.getByRole("alert")).toHaveTextContent("Enter both a title and an author.");
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(api.books).toHaveLength(3);
  });
});
