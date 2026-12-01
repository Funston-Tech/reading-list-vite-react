import { fileURLToPath } from "node:url";
import { createApp } from "./app.js";

const port = Number(process.env.PORT || 3001);
const host = process.env.HOST || "127.0.0.1";

if (!Number.isInteger(port) || port < 0 || port > 65535) {
  throw new Error("PORT must be an integer between 0 and 65535.");
}

const clientDir = fileURLToPath(new URL("../dist", import.meta.url));
const app = createApp({ clientDir });

app.listen(port, host, () => {
  console.log(`Shelf is available at http://${host}:${port}`);
});
