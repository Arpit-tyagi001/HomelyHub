import { z } from "zod";

const sanitizePromptText = (value, maxLength = 200) => {
  if (value === undefined || value === null) return "";
  return String(value)
    .replace(/[\r\n\t]+/g, " ")
    .replace(/[^\P{C}]/gu, "")
    .replace(/[<>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
};

const tripInputSchema = z.object({
  destination: z
    .string({ required_error: "Destination is required" })
    .trim()
    .min(2, "Destination must be at least 2 characters")
    .max(100, "Destination must be at most 100 characters"),
  budget: z.coerce
    .number({ invalid_type_error: "Budget must be a valid number" })
    .positive("Budget must be greater than 0")
    .max(10_000_000, "Budget is too large"),
  days: z.coerce
    .number({ invalid_type_error: "Days must be a valid number" })
    .int("Days must be a whole number")
    .min(1, "Days must be at least 1")
    .max(30, "Trips are limited to 30 days"),
  people: z.coerce
    .number({ invalid_type_error: "People must be a valid number" })
    .int("People must be a whole number")
    .min(1, "At least 1 person is required")
    .max(50, "Maximum 50 people allowed"),
  interests: z
    .array(z.string().trim().min(1).max(40))
    .max(10, "Maximum 10 interests allowed")
    .optional()
    .default([]),
});

const tripPlanOutputSchema = z.object({
  summary: z.string(),
  days: z.array(
    z.object({
      day: z.number(),
      title: z.string(),
      activities: z.array(z.string()),
    })
  ),
  tips: z.array(z.string()),
});

const amenityItemSchema = z.union([
  z.string().trim().max(60),
  z.object({ name: z.string().trim().max(60) }),
]);

const descriptionInputSchema = z.object({
  propertyName: z
    .string({ required_error: "Property name is required" })
    .trim()
    .min(1, "Property name is required")
    .max(120, "Property name must be at most 120 characters"),
  extraInfo: z.string().trim().max(500).optional().default(""),
  propertyType: z.string().trim().max(50).optional().default("House"),
  roomType: z.string().trim().max(50).optional().default("Anytype"),
  maximumGuest: z.coerce.number().int().min(1).max(50).optional().default(1),
  amenities: z
    .union([z.array(amenityItemSchema).max(25), z.string().trim().max(300)])
    .optional()
    .default([]),
  price: z.coerce.number().positive().max(10_000_000).optional().default(1000),
  address: z
    .object({
      area: z.string().trim().max(100).optional(),
      city: z.string().trim().max(100).optional(),
      state: z.string().trim().max(100).optional(),
      pincode: z.union([z.string().trim().max(20), z.number()]).optional(),
    })
    .optional(),
});

export {
  sanitizePromptText,
  tripInputSchema,
  tripPlanOutputSchema,
  descriptionInputSchema,
};
