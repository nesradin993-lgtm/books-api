import { z } from "zod";

export const ListBooksQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  author: z.string().trim().min(1).optional(),
  sort: z.enum(["title", "-title", "year", "-year"]).default("title"),
});

export type ListBooksQueryInput = z.infer<typeof ListBooksQuery>;

export const BookId = z.coerce.number().int().positive();

const Genres = z.array(z.string().trim().min(1)).max(10); // NEW

export const CreateBook = z.object({
  title: z.string().trim().min(1, { error: "title is required" }).max(200),
  author: z.string().trim().min(1, { error: "author is required" }).max(120),
  year: z
    .number({ error: "year must be a number" })
    .int()
    .min(1450, { error: "year must be after the invention of the printing press" })
    .max(new Date().getFullYear() + 1),
  isbn: z
    .string()
    .regex(/^(97[89])?\d{9}[\dX]$/, { error: "isbn must be a valid ISBN-10 or ISBN-13" })
    .optional(),
  genres: Genres.default([]), // CHANGED
});

export type CreateBookInput = z.infer<typeof CreateBook>;

export const UpdateBook = CreateBook.extend({ genres: Genres }).partial(); // CHANGED

export type UpdateBookInput = z.infer<typeof UpdateBook>;