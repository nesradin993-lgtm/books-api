import express from "express";
import { requestId } from "./middleware/request-id.js";
import { notFoundHandler } from "./middleware/not-found.js";
import { errorHandler } from "./middleware/error-handler.js";
import { booksRouter } from "./books/books.routes.js";

export const app = express();

app.use(requestId);
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ ok: true, uptime: process.uptime() });
});

app.use("/api/books", booksRouter);

app.use(notFoundHandler);
app.use(errorHandler);