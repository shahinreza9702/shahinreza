import { z } from "zod";

const employmentTypeSchema = z.enum([
  "Full-time",
  "Part-time",
  "Internship",
  "Freelance",
  "Contract",
]);

const experienceFields = {
  jobTitle: z.string().trim().min(1).max(150),
  company: z.string().trim().min(1).max(150),
  employmentType: employmentTypeSchema,
  location: z.string().trim().max(150).default(""),
  startDate: z.coerce.date(),
  endDate: z.coerce.date().nullable().default(null),
  isCurrent: z.boolean().default(false),
  description: z.string().trim().max(3000).default(""),
  isVisible: z.boolean().default(true),
  sortOrder: z.number().int().min(0).default(0),
};

export const createExperienceSchema = z
  .object(experienceFields)
  .refine(
    (value) =>
      value.isCurrent ||
      value.endDate === null ||
      value.endDate >= value.startDate,
    {
      message: "End date cannot be before start date.",
      path: ["endDate"],
    },
  );

export const updateExperienceSchema = z
  .object({
    jobTitle: experienceFields.jobTitle.optional(),
    company: experienceFields.company.optional(),
    employmentType: employmentTypeSchema.optional(),
    location: experienceFields.location.optional(),
    startDate: z.coerce.date().optional(),
    endDate: z.coerce.date().nullable().optional(),
    isCurrent: z.boolean().optional(),
    description: experienceFields.description.optional(),
    isVisible: z.boolean().optional(),
    sortOrder: z.number().int().min(0).optional(),
  })
  .refine(
    (value) => Object.keys(value).length > 0,
    "At least one experience field is required.",
  );

export type CreateExperienceInput = z.infer<
  typeof createExperienceSchema
>;

export type UpdateExperienceInput = z.infer<
  typeof updateExperienceSchema
>;