"use server";

import { headers } from "next/headers";
import { z } from "zod";
import type { ContactState } from "@/lib/contact";
import { sendEnquiry } from "@/lib/mail";

// Validated before anything reaches the mail provider, so the action never
// forwards junk to Resend.
const enquirySchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  email: z.email().max(160),
  targetCountry: z.string().trim().min(1).max(120),
  service: z.string().trim().min(1).max(160),
  locale: z.string().trim().max(10).catch("en"),
});

// Best-effort in-memory throttle. It is per server instance, which is enough to
// blunt casual form spam without adding a database or paid service.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_SUBMISSIONS = 5;
const submissions = new Map<string, number[]>();

function isRateLimited(key: string) {
  const now = Date.now();
  const recent = (submissions.get(key) ?? []).filter(
    (time) => now - time < WINDOW_MS,
  );

  if (recent.length >= MAX_SUBMISSIONS) {
    submissions.set(key, recent);
    return true;
  }

  recent.push(now);
  submissions.set(key, recent);

  // Keep the map from growing without bound on a long-lived instance.
  if (submissions.size > 5_000) submissions.clear();

  return false;
}

export async function submitEnquiry(
  _previous: ContactState,
  formData: FormData,
): Promise<ContactState> {
  // Honeypot: real people never fill this visually hidden field. Pretend the
  // submission succeeded so bots do not learn they were filtered.
  if (String(formData.get("companyWebsite") ?? "").trim() !== "") {
    return { status: "sent" };
  }

  const headerList = await headers();
  const ip =
    headerList.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    headerList.get("x-real-ip") ||
    "unknown";

  if (isRateLimited(ip)) {
    console.warn("[contact] rate limit reached for", ip);
    return { status: "error" };
  }

  const parsed = enquirySchema.safeParse({
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    targetCountry: formData.get("targetCountry"),
    service: formData.get("service"),
    locale: formData.get("locale"),
  });

  if (!parsed.success) {
    console.warn("[contact] invalid submission", parsed.error.issues);
    return { status: "error" };
  }

  try {
    await sendEnquiry(parsed.data);
    return { status: "sent" };
  } catch (error) {
    console.error("[contact] could not send enquiry", error);
    return { status: "error" };
  }
}
