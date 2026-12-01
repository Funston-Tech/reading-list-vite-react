import { beforeEach, describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App.jsx";
import { STARTER_BOOKS, STORAGE_KEY } from "./books.js";

describe("reading list", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("seeds three books on the first visit without duplicating them later", () => {
    const firstVisit = render(<App />);

    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    for (const book of STARTER_BOOKS) {
      expect(screen.getByRole("listitem", { name: book.title })).toBeInTheDocument();
    }
    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEY))).toHaveLength(3);

    firstVisit.unmount();
    render(<App />);

    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEY))).toHaveLength(3);
  });

  it("saves a book through add, edit, status, delete, and reload round trips", async () => {
    const user = userEvent.setup();
    let view = render(<App />);

    await user.click(screen.getByRole("button", { name: "Add a book" }));
    let form = screen.getByRole("form", { name: "Add a book" });
    await user.type(within(form).getByLabelText("Title"), "A Field Guide to Rain");
    await user.type(within(form).getByLabelText("Author"), "Rowan Hale");
    await user.selectOptions(within(form).getByLabelText("Status"), "reading");
    await user.click(within(form).getByRole("button", { name: "Add book" }));

    expect(screen.getByRole("listitem", { name: "A Field Guide to Rain" })).toBeInTheDocument();
    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEY))).toHaveLength(4);

    view.unmount();
    view = render(<App />);
    expect(screen.getByRole("listitem", { name: "A Field Guide to Rain" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Edit A Field Guide to Rain" }));
    form = screen.getByRole("form", { name: "Edit book" });
    await user.clear(within(form).getByLabelText("Title"));
    await user.type(within(form).getByLabelText("Title"), "A Field Guide to Rainfall");
    await user.clear(within(form).getByLabelText("Author"));
    await user.type(within(form).getByLabelText("Author"), "R. Hale");
    await user.click(within(form).getByRole("button", { name: "Save changes" }));

    view.unmount();
    view = render(<App />);
    let card = screen.getByRole("listitem", { name: "A Field Guide to Rainfall" });
    expect(within(card).getByText("by R. Hale")).toBeInTheDocument();
    expect(within(card).getByLabelText("Status")).toHaveValue("reading");

    await user.selectOptions(within(card).getByLabelText("Status"), "finished");
    view.unmount();
    view = render(<App />);
    card = screen.getByRole("listitem", { name: "A Field Guide to Rainfall" });
    expect(within(card).getByLabelText("Status")).toHaveValue("finished");

    const titles = [
      ...STARTER_BOOKS.map((book) => book.title),
      "A Field Guide to Rainfall",
    ];
    for (const title of titles) {
      await user.click(screen.getByRole("button", { name: `Remove ${title}` }));
    }

    expect(screen.getByText("Your list is empty")).toBeInTheDocument();
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe("[]");

    view.unmount();
    render(<App />);

    expect(screen.getByText("Your list is empty")).toBeInTheDocument();
    expect(screen.queryByRole("listitem")).not.toBeInTheDocument();
    expect(screen.getByText("0 books")).toBeInTheDocument();
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe("[]");
  });

  it("does not add a book with blank details", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: "Add a book" }));
    const form = screen.getByRole("form", { name: "Add a book" });
    await user.type(within(form).getByLabelText("Title"), "   ");
    await user.type(within(form).getByLabelText("Author"), "   ");
    await user.click(within(form).getByRole("button", { name: "Add book" }));

    expect(screen.getByRole("alert")).toHaveTextContent("Enter both a title and an author.");
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
  });
});
