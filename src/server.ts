import { app } from "./app.js";

const PORT = Number(process.env.PORT ?? 3000);

const server = app.listen(PORT, () => {
  console.log(`Books API listening on http://localhost:${PORT}`);
});

process.on("SIGTERM", () => {
  server.close();
});