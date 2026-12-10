import express from "express";
import helmet from "helmet";
import cors from "cors";
import { rateLimit } from "express-rate-limit";
import { pinoHttp } from "pino-http";
import { requestId } from "./middleware/request-id.js";
import { notFoundHandler } from "./middleware/not-found.js";
import { errorHandler } from "./middleware/error-handler.js";
import { booksRouter } from "./books/books.routes.js";

export const app = express();

app.use(helmet());
app.use(cors({ origin: (process.env.CORS_ORIGINS ?? "http://localhost:5173").split(",") }));
app.use(requestId);
app.use(
  pinoHttp({
    genReqId: (_req, res) => res.getHeader("X-Request-Id") as string,
    transport: process.env.NODE_ENV === "production" ? undefined : { target: "pino-pretty" },
  }),
);
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    standardHeaders: "draft-8",
    legacyHeaders: false,
  }),
);
app.use(express.json({ limit: "100kb" }));

app.get("/health", (_req, res) => {
  res.json({ ok: true, uptime: process.uptime() });
});

app.use("/api/books", booksRouter);

app.use(notFoundHandler);
app.use(errorHandler);