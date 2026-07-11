import { Suspense } from "react";
import { Hero } from "@/components/home/hero";
import { VehicleConfigurator } from "@/components/home/vehicle-configurator";
import { ColorFinishExplorer } from "@/components/home/color-finish-explorer";
import { CategoryGrid } from "@/components/home/category-grid";
import { ProductGrid } from "@/components/home/product-grid";
import { ShopByColorWall, type ColorSwatchEntry } from "@/components/home/shop-by-color-wall";
import { SocialProofCarousel } from "@/components/home/social-proof-carousel";
import { CatalogLoadingFallback } from "@/components/home/catalog-loading-fallback";
import { cms } from "@/lib/cms/mock-provider";
import { commerce } from "@/lib/commerce";

// TODO: re-enable Shop by color section
const SHOW_SHOP_BY_COLOR = false;
// TODO: re-enable Shop by category section
const SHOW_SHOP_BY_CATEGORY = false;

export default async function HomePage() {
  const [content, featured, allProducts] = await Promise.all([
    cms.getSiteContent(),
    commerce.listFeatured(),
    commerce.listAllForSearch(),
  ]);

  const colorMap = new Map<string, ColorSwatchEntry>();
  for (const product of allProducts) {
    for (const variant of product.variants) {
      if (!colorMap.has(variant.colorHex)) {
        colorMap.set(variant.colorHex, {
          colorHex: variant.colorHex,
          colorName: variant.colorName,
          finish: variant.finish,
        });
      }
    }
  }
  const colors = Array.from(colorMap.values());

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: "/" }],
      },
      ...featured.map((product) => ({
        "@type": "Product",
        name: product.title,
        image: product.baseImage,
        description: product.shortDescription,
        sku: product.id,
        offers: {
          "@type": "Offer",
          priceCurrency: "USD",
          price: product.basePrice,
          availability: "https://schema.org/InStock",
        },
        aggregateRating: {
          "@type": "AggregateRating",
          ratingValue: product.rating,
          reviewCount: product.reviewCount,
        },
      })),
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Hero content={content.hero} />
      <VehicleConfigurator />
      <ColorFinishExplorer />
      {SHOW_SHOP_BY_CATEGORY && <CategoryGrid categories={content.categoryCards} />}
      <Suspense fallback={<CatalogLoadingFallback />}>
        <ProductGrid />
      </Suspense>
      {SHOW_SHOP_BY_COLOR && (
        <Suspense fallback={null}>
          <ShopByColorWall colors={colors} />
        </Suspense>
      )}
      <SocialProofCarousel testimonials={content.testimonials} />
    </>
  );
}
