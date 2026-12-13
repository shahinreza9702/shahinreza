
import { z } from "zod";

const safeHrefSchema = z
  .string()
  .trim()
  .min(1, "Link is required")
  .max(500, "Link is too long")
  .refine(
    (value) =>
      value.startsWith("#") ||
      value.startsWith("/") && !value.startsWith("//") ||
      /^https?:\/\//i.test(value) ||
      /^mailto:/i.test(value),
    "Please provide a valid link",
  );

const heroButtonSchema = z.object({
  label: z.string().trim().min(1).max(60),
  href: safeHrefSchema,
});

const socialLinkSchema = z.object({
  label: z.string().trim().min(1).max(50),
  href: safeHrefSchema,
  icon: z.string().trim().min(1).max(200),
});

const heroSchema = z.object({
  badge: z.string().trim().min(1).max(100),
  greeting: z.string().trim().min(1).max(100),
  firstName: z.string().trim().min(1).max(80),
  lastName: z.string().trim().min(1).max(80),
  headline: z.string().trim().min(1).max(200),
  description: z.string().trim().min(1).max(1000),
  profileImage: z.string().trim().min(1).max(500),
  profileImageAlt: z.string().trim().min(1).max(200),
  primaryButton: heroButtonSchema,
  secondaryButton: heroButtonSchema,
  socialLinks: z.array(socialLinkSchema).max(20),
  floatingName: z.string().trim().min(1).max(100),
  floatingRole: z.string().trim().min(1).max(100),
  floatingLabel: z.string().trim().min(1).max(100),
});

const aboutHighlightSchema = z.object({
  number: z.string().trim().min(1).max(10),
  title: z.string().trim().min(1).max(120),
  description: z.string().trim().min(1).max(500),
});

const aboutSchema = z.object({
  badge: z.string().trim().min(1).max(100),
  title: z.string().trim().min(1).max(150),
  subtitle: z.string().trim().min(1).max(500),
  introductionTitle: z.string().trim().min(1).max(150),
  paragraphs: z.array(z.string().trim().min(1).max(2000)).max(20),
  approachTitle: z.string().trim().min(1).max(100),
  approachDescription: z.string().trim().min(1).max(500),
  highlights: z.array(aboutHighlightSchema).max(20),
  motivationTitle: z.string().trim().min(1).max(100),
  motivationDescription: z.string().trim().min(1).max(500),
});

const sectionSettingSchema = z.object({
  isVisible: z.boolean().optional(),
  sortOrder: z.number().int().min(0).max(100).optional(),
});

const sectionsUpdateSchema = z
  .object({
    hero: sectionSettingSchema.optional(),
    about: sectionSettingSchema.optional(),
    skills: sectionSettingSchema.optional(),
    projects: sectionSettingSchema.optional(),
    experience: sectionSettingSchema.optional(),
    education: sectionSettingSchema.optional(),
    blog: sectionSettingSchema.optional(),
    contact: sectionSettingSchema.optional(),
  })
  .refine(
    (value) => Object.keys(value).length > 0,
    "At least one section setting is required",
  );

export const updateHomepageSchema = z
  .object({
    hero: heroSchema.optional(),
    about: aboutSchema.optional(),
    sections: sectionsUpdateSchema.optional(),
  })
  .refine(
    (value) =>
      value.hero !== undefined ||
      value.about !== undefined ||
      value.sections !== undefined,
    "At least one homepage field is required",
  );

export type UpdateHomepageInput = z.infer<typeof updateHomepageSchema>;
