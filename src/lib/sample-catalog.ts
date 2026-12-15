export const sampleProducts = [
  {
    slug: "mars-tech-bt40-er32-100l-tool-holder",
    title: "Mars-Tech BT40-ER32-100L Balanced Collet Chuck",
    brand: "Mars-Tech",
    brandSlug: "mars-tech",
    vendorTag: "Mars-Tech | Likestore Cutters",
    category: "Tool Holders",
    categorySlug: "bt-40-holders",
    sku: "MT-BT40-ER32-100L",
    hsnCode: "84661090",
    image: "/images/tools/mars-bt40-er32-holder.svg",
    price: 2350,
    description: "BT40 taper with an ER32 collet interface and a 100 mm gauge length for CNC milling and drilling.",
  },
  {
    slug: "tabikut-apkt-160408-pdtr-milling-insert",
    title: "Tabikut APKT 160408 PDTR Milling Insert · Pack of 10",
    brand: "Tabikut",
    brandSlug: "tabikut",
    vendorTag: "Tabikut | Likestore Cutters",
    category: "Milling Inserts",
    categorySlug: "milling-inserts",
    sku: "TBK-APKT160408-PK10",
    hsnCode: "82090010",
    image: "/images/tools/tabikut-apkt-milling.svg",
    price: 1490,
    description: "Positive-rake carbide inserts with a TiAlN coating for shoulder milling and slotting.",
  },
  {
    slug: "turbocut-6mm-solid-carbide-endmill-60-hrc",
    title: "TURBOCUT 6 mm Solid Carbide End Mill · 60 HRC",
    brand: "TURBOCUT",
    brandSlug: "turbocut",
    vendorTag: "TURBOCUT | Likestore Cutters",
    category: "Solid Carbide End Mills",
    categorySlug: "endmill-60-hrc",
    sku: "TBC-EM60-06X50",
    hsnCode: "82077090",
    image: "/images/tools/turbocut-endmill-60hrc.svg",
    price: 590,
    description: "Four-flute, 50 mm overall length square end mill with an AlTiN coating for hardened tool steels.",
  },
];

export function searchSampleProducts(query: string) {
  const terms = query.trim().toLowerCase().split(/\s+/);
  return sampleProducts.filter((product) => {
    const keywords = [product.title, product.sku, product.vendorTag, product.category, product.description, product.hsnCode].join(" ").toLowerCase();
    return terms.every((term) => keywords.includes(term));
  });
}
