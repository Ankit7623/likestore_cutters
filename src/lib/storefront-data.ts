import { Prisma } from "@prisma/client";
import { cache } from "react";
import { z } from "zod";
import { getAllBrands, getMegaMenuCategories } from "@/lib/catalog";

const databaseUrlSchema = z.string().refine((value) => {
  if (process.env.NODE_ENV !== "production" && /^file:.+/.test(value)) return true;
  const parsed = URL.canParse(value) ? new URL(value) : null;
  return Boolean(parsed?.hostname && ["postgres:", "postgresql:"].includes(parsed.protocol));
});

const unavailableCodes = new Set(["P1000", "P1001", "P1002", "P1003", "P1008", "P1010", "P1011", "P1012", "P1013", "P1017", "P2021", "P2022", "P2024"]);

export function hasStoreDatabaseConfig() {
  return databaseUrlSchema.safeParse(process.env.DATABASE_URL).success;
}

export function isStoreDatabaseUnavailable(error: unknown) {
  return error instanceof Prisma.PrismaClientInitializationError ||
    (error instanceof Prisma.PrismaClientKnownRequestError && unavailableCodes.has(error.code));
}

export const getStorefrontNavigation = cache(async () => {
  if (!hasStoreDatabaseConfig()) return null;

  try {
    const [categories, brands] = await Promise.all([getMegaMenuCategories(), getAllBrands()]);
    return { categories, brands };
  } catch (error) {
    if (!isStoreDatabaseUnavailable(error)) throw error;
    return null;
  }
});
