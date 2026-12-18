import { z } from "zod";

export const registrationSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(254),
  password: z
    .string()
    .min(10)
    .max(72)
    .refine(
      (value) => new TextEncoder().encode(value).length <= 72,
      "Password must be no more than 72 UTF-8 bytes.",
    ),
});
export const reportSchema = z.object({
  description: z.string().trim().min(12).max(2000),
  latitude: z.coerce.number().min(-90).max(90),
  longitude: z.coerce.number().min(-180).max(180),
  landmark: z.string().trim().max(160).optional(),
  notes: z.string().trim().max(1500).optional(),
  photoPath: z
    .string()
    .regex(/^\/api\/uploads\/[0-9a-f-]{36}\.(jpg|png|webp)$/i),
});
export const statusSchema = z.object({
  reportId: z.string().min(1),
  status: z.enum(["PENDING", "IN_PROGRESS", "RESOLVED"]),
  publicNote: z.string().trim().max(500).optional(),
});
