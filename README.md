# Shelf

Shelf is a small personal reading list built with React and Vite. Add books by title and author, edit their details, move them between **To read**, **Reading**, and **Finished**, or remove them.

Three fictional titles appear on the first visit. The list is saved in the browser's local storage, including an empty list after every book has been removed. Nothing is sent to an application server. The saved list belongs to the current browser and the address where the app is running.

## Run locally

Use Node.js 22.12 or newer.

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. To make a production build, run `npm run build`; `npm run preview` serves that build locally.

## Checks

```sh
npm test
npm run build
```

The component tests cover first-visit seeding, adding and editing a book, changing its status, reloading saved changes, and deleting every book. The final part of the round-trip test reloads the empty list and confirms that the starter titles do not return. The build check creates the production app.

Dependencies are pinned in `package.json` and `package-lock.json`; use `npm ci` for a clean, reproducible install.
