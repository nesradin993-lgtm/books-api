import type { ErrorRequestHandler } from "express";
import { z } from "zod";
import { HttpError } from "../lib/http-error.js";
import type { ErrorBody } from "../lib/http.js";

const isProduction = process.env.NODE_ENV === "production";

// 4 parameters = Express knows this is the ERROR handler
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  const requestId = res.locals.requestId as string | undefined;

  // one helper so every error has the same JSON shape
  const reply = (status: number, body: ErrorBody["error"]) => {
    res.status(status).json({ error: { ...body, requestId } } satisfies ErrorBody);
  };

  // 1. errors we threw ourselves (notFound, conflict, validation)
  if (err instanceof HttpError) {
    reply(err.status, { code: err.code, message: err.message, details: err.details });
    return;
  }

  // 2. safety net: a bare schema.parse() somewhere
  if (err instanceof z.ZodError) {
    reply(422, { code: "VALIDATION_FAILED", message: "Input failed validation", details: z.treeifyError(err) });
    return;
  }

  // 3. errors from express.json() (the body reader)
  const bodyParserType = (err as { type?: string }).type;
  if (bodyParserType === "entity.parse.failed") {
    reply(400, { code: "INVALID_JSON", message: "Request body is not valid JSON" });
    return;
  }
  if (bodyParserType === "entity.too.large") {
    reply(413, { code: "PAYLOAD_TOO_LARGE", message: "Request body exceeds the size limit" });
    return;
  }

  // 4. anything else is a bug: full details to OUR terminal, never to the client
  console.error(err);
  reply(500, {
    code: "INTERNAL",
    message: isProduction ? "Internal Server Error" : (err instanceof Error ? err.message : String(err)),
  });
};