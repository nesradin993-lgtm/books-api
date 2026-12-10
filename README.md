# Books API

A small REST API for managing books, built with **Express 5**, **TypeScript** and **Zod 4**.
Shiera Full-Stack Mentorship — Month 6, Week 3.

- Base URL (local): `http://localhost:3000/api`
- Data is stored **in memory**, so it resets every time the server restarts.

## Run it

Requirements: **Node.js 20+**

```bash
npm install
npm run dev
```

The server starts on `http://localhost:3000`. Check that it is alive:

```bash
curl http://localhost:3000/health
```

### Environment variables

| Name | Default | Purpose |
| --- | --- | --- |
| `PORT` | `3000` | Port the server listens on |
| `CORS_ORIGINS` | `http://localhost:5173` | Comma-separated list of browser origins allowed to call the API |
| `NODE_ENV` | (not set) | Set to `production` to hide internal error messages and log raw JSON |

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Run with auto-restart on save (tsx watch) |
| `npm run build` | Compile TypeScript into `dist/` |
| `npm start` | Run the compiled build |

## Conventions

- **JSON in, JSON out.** Write requests must send `Content-Type: application/json`. Bodies over **100 KB** are rejected.
- **Request id.** Every response has an `X-Request-Id` header. Error bodies include the same id, so a problem can be found in the logs.
- **Rate limit.** 300 requests per 15 minutes per IP. `RateLimit` headers show what is left.
- **One error shape** for every error:

```json
{
  "error": {
    "code": "VALIDATION_FAILED",
    "message": "Input failed validation",
    "details": { "properties": { "year": { "errors": ["year must be after the invention of the printing press"] } } },
    "requestId": "7c1d6a4e-3f0b-4c1e-9a7d-2b1f9f2d5e11"
  }
}
```

`code` is stable and meant for programs; `message` is for humans; `details` is optional.

- **Pagination.** Lists accept `page` (default 1) and `pageSize` (default 20, max 100) and return an envelope:

```json
{ "data": [], "page": 1, "pageSize": 20, "total": 3, "totalPages": 1 }
```

### Status codes

| Status | `code` | When |
| --- | --- | --- |
| 200 OK | — | Read or update succeeded |
| 201 Created | — | Book created; `Location` header points to it |
| 204 No Content | — | Book deleted |
| 400 Bad Request | `INVALID_JSON` | Body is not valid JSON |
| 400 Bad Request | `VALIDATION_FAILED` | Bad id or query parameter (e.g. `/api/books/abc`, `pageSize=1000`) |
| 404 Not Found | `NOT_FOUND` | Book or route does not exist |
| 409 Conflict | `CONFLICT` | Another book already has this ISBN |
| 413 Payload Too Large | `PAYLOAD_TOO_LARGE` | Body over 100 KB |
| 422 Unprocessable Content | `VALIDATION_FAILED` | Body is valid JSON but the values are wrong |
| 429 Too Many Requests | — | Rate limit exceeded |
| 500 Internal Server Error | `INTERNAL` | Unexpected error (details only in the server logs) |

## Endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/health` | Liveness check (outside `/api`) |
| GET | `/api/books` | List books (paged, filtered, sorted) |
| POST | `/api/books` | Create a book |
| GET | `/api/books/:id` | Get one book |
| PATCH | `/api/books/:id` | Update some fields of a book |
| DELETE | `/api/books/:id` | Delete a book |

### List query parameters

| Parameter | Example | Rule |
| --- | --- | --- |
| `page` | `2` | Whole number ≥ 1, default 1 |
| `pageSize` | `20` | 1–100, default 20 |
| `author` | `tolkien` | Optional; author contains this text (case-insensitive) |
| `sort` | `-year` | `title`, `-title`, `year` or `-year` (`-` = descending), default `title` |

### Book fields

| Field | Type | Rule |
| --- | --- | --- |
| `title` | string | Required, 1–200 characters (trimmed) |
| `author` | string | Required, 1–120 characters (trimmed) |
| `year` | number | Required, whole number, 1450 to next year |
| `isbn` | string | Optional, valid ISBN-10 or ISBN-13, must be unique |
| `genres` | string[] | Optional, up to 10, default `[]` |

`id`, `createdAt` and `updatedAt` are set by the server. Unknown fields are ignored.
`PATCH` accepts any subset of the fields; fields you do not send stay unchanged.

## Examples

The request bodies live in [`requests/`](requests). On Windows PowerShell, type `curl.exe` instead of `curl`.

### Create a book

```bash
curl -i -X POST http://localhost:3000/api/books -H "Content-Type: application/json" -d "@requests/create-hobbit.json"
```

```
HTTP/1.1 201 Created
Location: /api/books/1

{"id":1,"title":"The Hobbit","author":"J. R. R. Tolkien","year":1937,"isbn":"9780261102217","genres":["fantasy"],"createdAt":"...","updatedAt":"..."}
```

### List books (filtered and sorted)

```bash
curl "http://localhost:3000/api/books?author=tolkien&sort=-year"
```

```
HTTP/1.1 200 OK

{"data":[{"id":3,"title":"The Fellowship of the Ring","year":1954,...},{"id":1,"title":"The Hobbit","year":1937,...}],"page":1,"pageSize":20,"total":2,"totalPages":1}
```

### Get one book

```bash
curl http://localhost:3000/api/books/1
```

```
HTTP/1.1 200 OK

{"id":1,"title":"The Hobbit",...}
```

### Update a book

```bash
curl -X PATCH http://localhost:3000/api/books/1 -H "Content-Type: application/json" -d "@requests/patch-year.json"
```

```
HTTP/1.1 200 OK

{"id":1,"title":"The Hobbit","year":1938,"genres":["fantasy"],...}
```

### Delete a book

```bash
curl -i -X DELETE http://localhost:3000/api/books/2
```

```
HTTP/1.1 204 No Content
```

### Validation error (422)

```bash
curl -X POST http://localhost:3000/api/books -H "Content-Type: application/json" -d "@requests/invalid-book.json"
```

```
HTTP/1.1 422 Unprocessable Content

{"error":{"code":"VALIDATION_FAILED","message":"Input failed validation","details":{"errors":[],"properties":{"title":{"errors":["title is required"]},"author":{"errors":["Invalid input: expected string, received undefined"]},"year":{"errors":["year must be after the invention of the printing press"]}}},"requestId":"..."}}
```

### Not found (404)

```bash
curl http://localhost:3000/api/books/999
```

```
HTTP/1.1 404 Not Found

{"error":{"code":"NOT_FOUND","message":"Book not found","requestId":"..."}}
```

## Testing

`requests/smoke.ps1` runs every success and error case in order and prints each status code.
Start the server fresh (empty data), then from the project root:

```powershell
powershell -ExecutionPolicy Bypass -File requests/smoke.ps1
```

Each heading shows the expected status; the line under it shows the real one.

**500 check (manual):** temporarily add a route that throws, e.g. `app.get("/boom", () => { throw new Error("kaboom"); })`, call it, and confirm the response is `500 INTERNAL` with no stack trace, while the full stack appears in the server logs. Then remove the route.

## Project structure

```
src/
├── app.ts                  middleware → routes → 404 → error handler
├── server.ts               reads PORT, starts listening, graceful shutdown
├── lib/
│   ├── http-error.ts       HttpError class + notFound / conflict helpers
│   ├── http.ts             Paginated<T> and ErrorBody types
│   └── validate.ts         parse() and validateBody()
├── middleware/
│   ├── request-id.ts       gives each request a unique id
│   ├── not-found.ts        unknown routes → 404
│   └── error-handler.ts    turns every error into the standard JSON shape
└── books/
    ├── books.types.ts      Book type
    ├── books.schema.ts     Zod schemas
    ├── books.repository.ts storage (in-memory Map)
    ├── books.service.ts    business rules (unique ISBN, paging, sorting)
    ├── books.controller.ts HTTP in, HTTP out
    └── books.routes.ts     URL + method → controller
requests/                   request bodies + smoke.ps1
```