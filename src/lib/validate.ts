import type { RequestHandler } from "express";
import { z } from "zod";
import { HttpError } from "./http-error.js";

/** Parse untrusted input or throw an HttpError with field-level details. */
export function parse<T extends z.ZodType>(schema: T, input: unknown, status = 400): z.output<T> {
  const result = schema.safeParse(input);
  if (!result.success) {
    throw new HttpError(status, "VALIDATION_FAILED", "Input failed validation", z.treeifyError(result.error));
  }
  return result.data;
}

/** Route middleware: validate the JSON body, replace it with the parsed version. */
export function validateBody<T extends z.ZodType>(schema: T): RequestHandler {
  return (req, _res, next) => {
    req.body = parse(schema, req.body, 422);
    next();
  };
}