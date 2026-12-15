import { NextResponse } from "next/server";
import { z } from "zod";
import { ciContains, prisma } from "@/lib/prisma";
import { DEFAULT_PRODUCT_IMAGE, safeJsonParse } from "@/lib/format";
import { searchSampleProducts } from "@/lib/sample-catalog";
import { hasStoreDatabaseConfig, isStoreDatabaseUnavailable } from "@/lib/storefront-data";

const searchQuerySchema = z.object({
  q: z.string().trim().min(1).max(100),
});

function sampleSearchResponse(query: string) {
  const results = searchSampleProducts(query).map((product) => ({
    id: `sample-${product.slug}`,
    title: product.title,
    slug: product.slug,
    skuPrefix: product.sku,
    vendorTag: product.vendorTag,
    thumbnail: product.image,
    brandName: product.brand,
    brandSlug: product.brandSlug,
    categoryName: product.category,
    categorySlug: product.categorySlug,
    minPrice: product.price,
    inStock: false,
    primarySku: product.sku,
    matchedSkus: product.sku.toLowerCase().includes(query.toLowerCase()) ? [product.sku] : [],
  }));
  return NextResponse.json({ query, results, sample: true }, { headers: { "Cache-Control": "no-store" } });
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawQ = searchParams.get("q") ?? "";
  const parsed = searchQuerySchema.safeParse({ q: rawQ });
  if (!parsed.success) return NextResponse.json({ query: rawQ, results: [] });

  const q = parsed.data.q;
  if (!hasStoreDatabaseConfig()) return sampleSearchResponse(q);

  try {
    const qLower = q.toLowerCase();

    const products = await prisma.product.findMany({
      where: {
        OR: [
          { title: ciContains(q) },
          { skuPrefix: ciContains(q) },
          { vendorTag: ciContains(q) },
          { brand: { name: ciContains(q) } },
          { category: { name: ciContains(q) } },
          {
            variants: {
              some: {
                sku: ciContains(q),
              },
            },
          },
        ],
      },
      take: 10,
      orderBy: [{ isFeatured: "desc" }, { reviewCount: "desc" }],
      select: {
        id: true,
        title: true,
        slug: true,
        skuPrefix: true,
        vendorTag: true,
        imagesJson: true,
        brand: {
          select: { name: true, slug: true },
        },
        category: {
          select: { name: true, slug: true },
        },
        variants: {
          select: {
            id: true,
            sku: true,
            price: true,
            mrp: true,
            stockQty: true,
            optionValue: true,
          },
          orderBy: { price: "asc" },
        },
      },
    });

    const results = products.map((product) => {
      const images = safeJsonParse<string[]>(product.imagesJson, []);
      const thumbnail =
        images[0] ?? DEFAULT_PRODUCT_IMAGE;
      const minPrice =
        product.variants.length > 0
          ? Math.min(...product.variants.map((v) => v.price))
          : 0;
      const inStock = product.variants.some((v) => v.stockQty > 0);
      const matchedSkus = product.variants
        .filter((v) => v.sku.toLowerCase().includes(qLower))
        .map((v) => v.sku)
        .slice(0, 3);

      const primarySku =
        matchedSkus[0] ?? product.variants[0]?.sku ?? product.skuPrefix;

      return {
        id: product.id,
        title: product.title,
        slug: product.slug,
        skuPrefix: product.skuPrefix,
        vendorTag: product.vendorTag,
        brandName: product.brand.name,
        categoryName: product.category.name,
        thumbnail,
        minPrice,
        inStock,
        primarySku,
        matchedSkus,
      };
    });

    return NextResponse.json({ query: q, results });
  } catch (error) {
    if (isStoreDatabaseUnavailable(error)) return sampleSearchResponse(q);
    return NextResponse.json(
      { error: "Failed to execute catalog search" },
      { status: 500 }
    );
  }
}
