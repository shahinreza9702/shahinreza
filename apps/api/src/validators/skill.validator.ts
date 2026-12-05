
import { z } from "zod";

const skillCategorySchema = z.enum([
  "Frontend",
  "Backend",
  "Database",
  "Tools",
]);

export const createSkillSchema = z.object({
  name: z.string().trim().min(1).max(100),

  category: skillCategorySchema,

  icon: z.string().trim().max(500).default(""),

  shortName: z.string().trim().min(1).max(20),

  isVisible: z.boolean().default(true),

  sortOrder: z.number().int().min(0).default(0),
});

export const updateSkillSchema = createSkillSchema
  .partial()
  .refine(
    (value) => Object.keys(value).length > 0,
    "At least one skill field is required.",
  );

export type CreateSkillInput = z.infer<typeof createSkillSchema>;

export type UpdateSkillInput = z.infer<typeof updateSkillSchema>;
