"use client";

import { ArrowLeft, ArrowRight, Box, Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { formatINR } from "@/lib/format";
import { sampleProducts, searchSampleProducts } from "@/lib/sample-catalog";

export function SampleStorefront() {
  const pathname = usePathname();
  const [query, setQuery] = useState("");
  const activeProduct = sampleProducts.find((product) => pathname === `/products/${product.slug}`);
  const selectedCategory = sampleProducts.find((product) => pathname === `/collections/${product.categorySlug}`);
  const products = searchSampleProducts(query).filter((product) => !selectedCategory || product.categorySlug === selectedCategory.categorySlug);

  return (
    <div className="flex min-h-screen flex-col bg-[#F9FAFB] text-[#111827]">
      <header className="border-b border-[#E5E7EB] bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <Link href="/" prefetch={false} className="inline-flex items-center gap-2 text-lg font-extrabold text-[#0F2942]">
            <Box aria-hidden="true" className="h-6 w-6" /> Likestore Cutters
          </Link>
          <span className="rounded border border-[#F59E0B] bg-[#FEF3C7] px-2.5 py-1 text-xs font-semibold text-[#92400E]">Sample catalog</span>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-10">
        <p role="status" className="mb-6 border-l-4 border-[#F59E0B] bg-[#FEF3C7] px-4 py-3 text-sm text-[#78350F]">
          The live catalog is unavailable. The tools and prices shown here are examples. Checkout and account access are disabled.
        </p>

        {activeProduct ? (
          <>
            <Link href="/" prefetch={false} className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-[#0F2942] hover:underline">
              <ArrowLeft aria-hidden="true" className="h-4 w-4" /> Browse sample catalog
            </Link>
            <article className="grid gap-7 rounded-lg border border-[#E5E7EB] bg-white p-5 sm:grid-cols-2 sm:p-8">
              <Image src={activeProduct.image} alt={activeProduct.title} width={480} height={360} className="h-64 w-full object-contain" />
              <div className="self-center">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#4B5563]">{activeProduct.vendorTag}</p>
                <h1 className="text-2xl font-extrabold text-[#0F2942] sm:text-3xl">{activeProduct.title}</h1>
                <p className="mt-3 text-sm text-[#4B5563]">{activeProduct.description}</p>
                <dl className="mt-5 grid grid-cols-2 gap-4 border-y border-[#E5E7EB] py-4 text-sm">
                  <div><dt className="text-[#4B5563]">SKU</dt><dd className="font-mono">{activeProduct.sku}</dd></div>
                  <div><dt className="text-[#4B5563]">HSN</dt><dd className="font-mono">{activeProduct.hsnCode}</dd></div>
                </dl>
                <p className="mt-5 font-bold">{formatINR(activeProduct.price)} <span className="text-xs font-normal text-[#4B5563]">sample price</span></p>
              </div>
            </article>
          </>
        ) : (
          <>
            <section className="mb-6 rounded-lg bg-[#0F2942] px-5 py-7 text-white sm:px-8 sm:py-9">
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#FEF3C7]">Industrial tooling / Read-only preview</p>
              <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{selectedCategory?.category ?? "Browse CNC tooling"}</h1>
              <p className="mt-2 text-sm text-white/85">Explore examples of tool holders, carbide inserts, and end mills.</p>
            </section>
            <nav aria-label="Sample categories" className="mb-5 flex flex-wrap gap-2">
              {sampleProducts.map((product) => (
                <Link key={product.categorySlug} href={`/collections/${product.categorySlug}`} prefetch={false} aria-current={selectedCategory?.categorySlug === product.categorySlug ? "page" : undefined} className="rounded-md border border-[#E5E7EB] bg-white px-3 py-2 text-xs font-semibold text-[#0F2942] hover:border-[#1E3A5F] aria-[current=page]:border-[#1E3A5F]">
                  {product.category}
                </Link>
              ))}
            </nav>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <label className="flex w-full max-w-sm items-center gap-2 rounded-md border border-[#E5E7EB] bg-white px-3 focus-within:border-[#1E3A5F]">
                <Search aria-hidden="true" className="h-4 w-4 shrink-0 text-[#4B5563]" />
                <span className="sr-only">Search sample catalog</span>
                <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} maxLength={100} placeholder="Find a tool or SKU" className="w-full py-2.5 text-sm outline-none" />
              </label>
              {selectedCategory && <Link href="/" prefetch={false} className="text-sm font-semibold text-[#0F2942] hover:underline">View all sample tools</Link>}
              <p aria-live="polite" className="text-sm text-[#4B5563]">{products.length} {products.length === 1 ? "sample tool" : "sample tools"}</p>
            </div>
            {products.length ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {products.map((product) => (
                  <article key={product.slug} className="flex flex-col rounded-lg border border-[#E5E7EB] bg-white p-4">
                    <Image src={product.image} alt={product.title} width={320} height={180} className="mb-4 h-40 w-full border-b border-[#E5E7EB] object-contain pb-3" />
                    <p className="mb-2 text-xs font-semibold text-[#4B5563]">{product.vendorTag} · Stock unverified</p>
                    <h2 className="font-bold text-[#111827]">{product.title}</h2>
                    <p className="mb-4 mt-1 font-mono text-xs text-[#4B5563]">SKU {product.sku} · HSN {product.hsnCode}</p>
                    <div className="mt-auto flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-bold">{formatINR(product.price)} <span className="text-xs font-normal text-[#4B5563]">sample</span></p>
                      <Link href={`/products/${product.slug}`} prefetch={false} className="inline-flex items-center gap-1 rounded-md bg-[#0F2942] px-3 py-2 text-xs font-semibold text-white hover:bg-[#16324F]">
                        View details <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <p className="rounded-lg border border-[#E5E7EB] bg-white p-6 text-sm text-[#4B5563]">No sample tools match. Try a brand name or a code such as BT40.</p>
            )}
          </>
        )}
      </main>
      <footer className="border-t border-[#E5E7EB] bg-white px-4 py-5 text-center text-xs text-[#4B5563]">Likestore Cutters · Illustrative catalog, not an offer for sale</footer>
    </div>
  );
}
