import { z } from "zod";
import { mobileNumberSchema } from "./auth";

export const addressSchema = z.object({
  fullName: z.string().trim().min(1, "Full name is required").max(120),
  phone: mobileNumberSchema,
  street: z.string().trim().min(1, "Street address is required").max(200),
  city: z.string().trim().min(1, "City is required").max(120),
  state: z.string().trim().min(1, "State/province is required").max(120),
  zip: z.string().trim().min(1, "ZIP/postal code is required").max(20),
  country: z.string().trim().min(1, "Country is required").max(60),
  isDefault: z.boolean().optional().default(false),
});

export type AddressInput = z.infer<typeof addressSchema>;
