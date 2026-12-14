import { z } from "zod";

const baseUrlSchema = z.string().url();

export function getBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_BASE_URL?.trim();
  if (configured) {
    const parsed = baseUrlSchema.safeParse(configured);
    if (parsed.success) return parsed.data.replace(/\/+$/, "");
  }

  const vercelUrl = process.env.VERCEL_URL?.trim();
  if (vercelUrl) {
    const withProtocol = /^https?:\/\//i.test(vercelUrl)
      ? vercelUrl
      : `https://${vercelUrl}`;
    const parsed = baseUrlSchema.safeParse(withProtocol);
    if (parsed.success) return parsed.data.replace(/\/+$/, "");
  }

  return "http://localhost:3000";
}
