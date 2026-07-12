import { z } from "zod";

// Loose but real-world tolerant, mirroring lib/validation/auth.ts's phone rule:
// optional leading +, 7-20 chars of digits/spaces/dashes/parens.
const phoneRegex = /^\+?[0-9()\-\s]{7,20}$/;

const currentYear = new Date().getFullYear();

/** Service options — values are stable ids; labels are localized in the dictionary (`quote.services.*`). */
export const QUOTE_SERVICES = [
  "full-wrap",
  "partial-wrap",
  "color-change",
  "chrome-delete",
  "ppf",
  "window-tint",
  "commercial",
  "other",
] as const;

/** Contact-method options (localized via `quote.preferred*`). */
export const QUOTE_CONTACT_METHODS = ["email", "phone", "text"] as const;

/** Timeline options — value ids localized via `quote.timelineOptions.*`. */
export const QUOTE_TIMELINES = ["asap", "two-weeks", "one-month", "exploring"] as const;

/** "How did you hear about us" options — localized via `quote.hearAboutOptions.*`. */
export const QUOTE_HEAR_ABOUT = [
  "google",
  "instagram",
  "facebook",
  "youtube",
  "referral",
  "other",
] as const;

/** Film brand / series options. Brand names are language-neutral literals; the default is localized. */
export const QUOTE_FILM_BRANDS = [
  "3M 2080 Series",
  "Avery Dennison SW900",
  "KPMF",
  "Hexis",
  "TeckWrap",
  "VViViD",
  "Oracal 970RA",
  "Other",
] as const;

/** Budget ranges — currency literals, kept language-neutral; "not sure" is localized. */
export const QUOTE_BUDGETS = [
  "under-1500",
  "1500-3000",
  "3000-5000",
  "5000-plus",
  "not-sure",
] as const;

export const QUOTE_BUDGET_LABELS: Record<string, string> = {
  "under-1500": "Under $1,500",
  "1500-3000": "$1,500 – $3,000",
  "3000-5000": "$3,000 – $5,000",
  "5000-plus": "$5,000+",
};

export const quoteSchema = z.object({
  // Contact
  fullName: z.string().trim().min(1, "required").max(120),
  email: z.string().trim().toLowerCase().min(1, "required").email("email"),
  phone: z.string().trim().min(1, "required").regex(phoneRegex, "phone"),
  preferredContact: z.enum(QUOTE_CONTACT_METHODS).catch("email"),
  location: z.string().trim().min(1, "required").max(120),

  // Vehicle
  vehicleYear: z
    .string()
    .trim()
    .regex(/^\d{4}$/, "year")
    .refine((y) => {
      const n = Number(y);
      return n >= 1900 && n <= currentYear + 2;
    }, "year"),
  vehicleMake: z.string().trim().min(1, "required").max(60),
  vehicleModel: z.string().trim().min(1, "required").max(60),
  vehicleType: z.string().trim().min(1, "required").max(60),
  currentColor: z.string().trim().max(60).optional().default(""),

  // Project
  services: z.array(z.enum(QUOTE_SERVICES)).min(1, "service"),
  filmBrand: z.string().trim().max(60).optional().default(""),
  colorFinish: z.string().trim().max(120).optional().default(""),
  areasToWrap: z.string().trim().max(300).optional().default(""),
  budget: z.string().trim().max(40).optional().default(""),
  timeline: z.string().trim().max(40).optional().default(""),

  // Additional
  photoNames: z.string().trim().max(2000).optional().default(""),
  notes: z.string().trim().max(2000).optional().default(""),
  hearAbout: z.string().trim().max(40).optional().default(""),
});

export type QuoteInput = z.infer<typeof quoteSchema>;

/** Field-level error codes returned to the form; each maps to `quote.errors.*` in the dictionary. */
export type QuoteFieldError = "required" | "email" | "phone" | "year" | "service";
export type QuoteErrors = Partial<Record<keyof QuoteInput, QuoteFieldError>>;
