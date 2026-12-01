import { randomUUID } from "node:crypto";
import { STARTER_BOOKS } from "../shared/books.js";

function copyBook(book) {
  return { ...book };
}

export function createBookStore(initialBooks = STARTER_BOOKS) {
  const books = initialBooks.map(copyBook);

  return {
    list() {
      return books.map(copyBook);
    },

    create(details) {
      const book = { id: randomUUID(), ...details };
      books.push(book);
      return copyBook(book);
    },

    update(id, details) {
      const index = books.findIndex((book) => book.id === id);
      if (index === -1) {
        return null;
      }

      books[index] = { ...books[index], ...details };
      return copyBook(books[index]);
    },

    remove(id) {
      const index = books.findIndex((book) => book.id === id);
      if (index === -1) {
        return false;
      }

      books.splice(index, 1);
      return true;
    },
  };
}
