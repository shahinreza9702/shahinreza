
import { z } from "zod";

const educationFields = {
  degree: z.string().trim().min(1).max(150),
  institution: z.string().trim().min(1).max(150),
  fieldOfStudy: z.string().trim().max(150).default(""),
  location: z.string().trim().max(150).default(""),
  startDate: z.coerce.date(),
  endDate: z.coerce.date().nullable().default(null),
  isCurrent: z.boolean().default(false),
  description: z.string().trim().max(3000).default(""),
  isVisible: z.boolean().default(true),
  sortOrder: z.number().int().min(0).default(0),
};

export const createEducationSchema = z
  .object(educationFields)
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

export const updateEducationSchema = z
  .object({
    degree: educationFields.degree.optional(),
    institution: educationFields.institution.optional(),
    fieldOfStudy: educationFields.fieldOfStudy.optional(),
    location: educationFields.location.optional(),
    startDate: z.coerce.date().optional(),
    endDate: z.coerce.date().nullable().optional(),
    isCurrent: z.boolean().optional(),
    description: educationFields.description.optional(),
    isVisible: z.boolean().optional(),
    sortOrder: z.number().int().min(0).optional(),
  })
  .refine(
    (value) => Object.keys(value).length > 0,
    "At least one education field is required.",
  );

  export type CreateEducationInput = z.infer<
  typeof createEducationSchema
>;

export type UpdateEducationInput = z.infer<
  typeof updateEducationSchema
>;
