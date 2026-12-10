import type { RequestHandler } from "express";
import { notFound } from "../lib/http-error.js";

// Reached only when NO route matched, so the URL doesn't exist
export const notFoundHandler: RequestHandler = (req, _res, next) => {
  next(notFound(`Route ${req.method} ${req.path}`));   // pass a 404 error to the error handler
};