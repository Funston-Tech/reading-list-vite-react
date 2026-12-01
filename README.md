# Shelf

Shelf is a personal reading list built with React, Vite, Node.js, and Express. Add books by title and author, edit their details, move them between **To read**, **Reading**, and **Finished**, or remove them.

The Express API owns the reading list as in-memory records. Three fictional titles are seeded when the server starts. Changes persist across page reloads, and deleting every book leaves the list empty, but restarting the server resets the list to the starter records. The app does not use browser storage, accounts, or hosted data services.

## Run locally

Use Node.js 22.12 or newer.

```sh
npm ci
npm run dev
```

Open the address printed by Vite (normally `http://localhost:5173`). The development command starts both Vite and the API, which listens at `http://127.0.0.1:3001` by default. Vite proxies `/api` requests to the API.

To run the processes separately, use `npm run dev:server` and `npm run dev:client` in two terminals.

## Configure the API URL

The browser client uses `/api` by default. To call an API at a different local address, create `.env.local` and set an absolute URL:

```sh
VITE_API_URL=http://127.0.0.1:4000/api
```

Set `PORT=4000` when starting that API process. Restart Vite after changing its environment; `VITE_API_URL` is embedded in the production build.

For same-origin development through a different proxy target, leave `VITE_API_URL=/api` and set `API_PROXY_TARGET` in `.env.local` instead. See `.env.example` for both defaults.

## API

| Operation | Route | Success response |
| --- | --- | --- |
| List books | `GET /api/books` | `200` with an array |
| Add a book | `POST /api/books` | `201` with the created book |
| Edit a book or status | `PUT /api/books/:id` | `200` with the updated book |
| Remove a book | `DELETE /api/books/:id` | `204` with no body |

Create and update bodies contain `title`, `author`, and `status`. Titles and authors are required, trimmed strings limited to 160 and 120 characters respectively. Status must be `to-read`, `reading`, or `finished`. Invalid writes return `400`; missing books return `404`.

## Production build

```sh
npm ci
npm run build
npm start
```

Open `http://127.0.0.1:3001`. The Express process serves both the API and the production client from `dist`. Set `PORT` or `HOST` to change its listen address. Rebuild after client changes.

## Checks

```sh
npm test
npm run build
```

`npm test` runs the React tests and the Express integration tests. The UI suite covers loading, add, full edit, inline status changes, delete-all, blank-field validation, and reload round trips. The API suite sends real HTTP requests to an ephemeral server and covers seeded reads, create, update, delete, validation errors, missing records, malformed JSON, and persistent empty-list reads.

Run the suites separately with `npm run test:client` and `npm run test:server`. Dependencies are pinned in `package.json` and `package-lock.json`; use `npm ci` for a clean, reproducible install.
