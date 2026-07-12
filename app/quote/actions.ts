"use server";

import { sendQuoteEmail } from "@/lib/quote/send-quote";
import { quoteSchema, type QuoteErrors, type QuoteFieldError } from "@/lib/validation/quote";

export type QuoteState = {
  ok?: boolean;
  errors?: QuoteErrors;
  /** Set when submission failed for a reason unrelated to a specific field (e.g. the email transport threw). */
  formError?: boolean;
};

export async function submitQuoteAction(
  _prevState: QuoteState,
  formData: FormData,
): Promise<QuoteState> {
  // Honeypot: a real user never sees or fills this field. A bot that does gets
  // a fake success — no error to signal, and nothing is sent.
  if (typeof formData.get("company") === "string" && formData.get("company") !== "") {
    return { ok: true };
  }

  const parsed = quoteSchema.safeParse({
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    preferredContact: formData.get("preferredContact"),
    location: formData.get("location"),
    vehicleYear: formData.get("vehicleYear"),
    vehicleMake: formData.get("vehicleMake"),
    vehicleModel: formData.get("vehicleModel"),
    vehicleType: formData.get("vehicleType"),
    currentColor: formData.get("currentColor"),
    services: formData.getAll("services"),
    filmBrand: formData.get("filmBrand"),
    colorFinish: formData.get("colorFinish"),
    areasToWrap: formData.get("areasToWrap"),
    budget: formData.get("budget"),
    timeline: formData.get("timeline"),
    photoNames: formData.get("photoNames"),
    notes: formData.get("notes"),
    hearAbout: formData.get("hearAbout"),
  });

  if (!parsed.success) {
    const errors: QuoteErrors = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path[0];
      if (typeof field === "string" && !(field in errors)) {
        errors[field as keyof QuoteErrors] = issue.message as QuoteFieldError;
      }
    }
    return { errors };
  }

  try {
    await sendQuoteEmail(parsed.data);
  } catch {
    return { formError: true };
  }

  return { ok: true };
}
