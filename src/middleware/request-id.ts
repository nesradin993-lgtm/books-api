import { randomUUID } from "node:crypto";
import type { RequestHandler } from "express";

// Gives every request a unique id (like a receipt number)
export const requestId: RequestHandler = (_req, res, next) => {
  const id = randomUUID();              // random id, e.g. 7c1d6a4e-...
  res.locals.requestId = id;            // store it for later middleware (the error handler)
  res.setHeader("X-Request-Id", id);    // also tell the client
  next();                               // pass the request on
};