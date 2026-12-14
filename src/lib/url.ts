import { z } from "zod";

const baseUrlSchema = z.string().url();

export function getBaseUrl(): string {
  const candidates = [
    process.env.NEXT_PUBLIC_BASE_URL,
    process.env.URL,
    process.env.DEPLOY_PRIME_URL,
    process.env.VERCEL_URL?.trim()
      ? /^https?:\/\//i.test(process.env.VERCEL_URL.trim())
        ? process.env.VERCEL_URL.trim()
        : `https://${process.env.VERCEL_URL.trim()}`
      : undefined,
  ];

  for (const candidate of candidates) {
    const configured = candidate?.trim();
    if (!configured) continue;

    const parsed = baseUrlSchema.safeParse(configured);
    if (!parsed.success) {
      throw new Error("Configured storefront base URL must be a valid URL.");
    }

    const url = new URL(parsed.data);
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      throw new Error("Configured storefront base URL must use HTTP or HTTPS.");
    }
    return parsed.data.replace(/\/+$/, "");
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "Set NEXT_PUBLIC_BASE_URL (or Netlify's URL) to the canonical storefront URL."
    );
  }
  return "http://localhost:3000";
}
