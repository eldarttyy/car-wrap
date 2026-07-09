import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LocalizedBreadcrumbs } from "@/components/product/localized-breadcrumbs";
import { ProductView } from "@/components/product/product-view";
import { ReviewsSection } from "@/components/product/reviews-section";
import { RelatedProducts } from "@/components/product/related-products";
import { commerce } from "@/lib/commerce";
import { cms } from "@/lib/cms/mock-provider";
import { reviews as reviewsProvider } from "@/lib/reviews/mock-provider";

export const revalidate = 3600;

export async function generateStaticParams() {
  const products = await commerce.listAllForSearch();
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await commerce.getProductBySlug(slug);
  if (!product) return {};

  return {
    title: product.title,
    description: product.shortDescription,
    openGraph: {
      title: product.title,
      description: product.shortDescription,
      images: [{ url: product.baseImage }],
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await commerce.getProductBySlug(slug);
  if (!product) notFound();

  const [content, productReviews, relatedResult] = await Promise.all([
    cms.getSiteContent(),
    reviewsProvider.listByProduct(product.id),
    commerce.listProducts({ category: product.category, pageSize: 5 }),
  ]);

  const categoryCard = content.categoryCards.find((c) => c.category === product.category);
  const related = relatedResult.items.filter((p) => p.id !== product.id).slice(0, 4);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "/" },
          ...(categoryCard
            ? [
                {
                  "@type": "ListItem",
                  position: 2,
                  name: categoryCard.label,
                  item: `/?category=${product.category}#catalog`,
                },
              ]
            : []),
          {
            "@type": "ListItem",
            position: categoryCard ? 3 : 2,
            name: product.title,
            item: `/product/${product.slug}`,
          },
        ],
      },
      {
        "@type": "Product",
        name: product.title,
        image: product.baseImage,
        description: product.description,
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
        review: productReviews.slice(0, 5).map((review) => ({
          "@type": "Review",
          author: { "@type": "Person", name: review.author },
          datePublished: review.date,
          reviewRating: { "@type": "Rating", ratingValue: review.rating, bestRating: 5 },
          name: review.title,
          reviewBody: review.body,
        })),
      },
    ],
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <LocalizedBreadcrumbs product={product} categoryCard={categoryCard} />
      <div className="mt-6">
        <ProductView product={product} />
      </div>
      <ReviewsSection rating={product.rating} reviewCount={product.reviewCount} reviews={productReviews} />
      <RelatedProducts products={related} />
    </div>
  );
}
