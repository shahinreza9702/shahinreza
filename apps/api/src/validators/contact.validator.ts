
import { z } from "zod";

export const createContactSchema = z.object({
  name: z.string().trim().min(2).max(120),

  email: z
    .string()
    .trim()
    .email("Please provide a valid email address.")
    .max(254),

  subject: z.string().trim().min(3).max(200),

  message: z.string().trim().min(10).max(10000),
});

export const createContactReplySchema = z.object({
  message: z.string().trim().min(1).max(10000),
});

export const updateContactReadStatusSchema = z.object({
  isRead: z.boolean(),
});

export const getAdminContactsQuerySchema = z.object({
  view: z.enum(["inbox", "archived", "trash"]).default("inbox"),

  page: z.coerce.number().int().min(1).default(1),

  limit: z.coerce.number().int().min(1).max(50).default(10),

  search: z.string().trim().max(100).optional(),

  read: z.enum(["all", "read", "unread"]).default("all"),
});

export type CreateContactInput = z.infer<typeof createContactSchema>;

export type CreateContactReplyInput = z.infer<
  typeof createContactReplySchema
>;

export type UpdateContactReadStatusInput = z.infer<
  typeof updateContactReadStatusSchema
>;

export type GetAdminContactsQuery = z.infer<
  typeof getAdminContactsQuerySchema
>;
