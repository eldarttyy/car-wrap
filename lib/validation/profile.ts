import { z } from "zod";
import { mobileNumberSchema } from "./auth";

export const profileSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120),
  mobileNumber: mobileNumberSchema,
  // Absent when the email field was rendered disabled (Google-linked accounts).
  email: z.string().trim().toLowerCase().email("Enter a valid email address").optional(),
});

export type ProfileInput = z.infer<typeof profileSchema>;
