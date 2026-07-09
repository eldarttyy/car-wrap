import type { ProductCategory } from "@/lib/commerce/types";

export interface CtaLink {
  label: string;
  href: string;
}

export interface HeroContent {
  eyebrow: string;
  headline: string;
  subheadline: string;
  primaryCta: CtaLink;
  secondaryCta: CtaLink;
  image: string;
}

export interface CategoryCardContent {
  id: string;
  label: string;
  category: ProductCategory;
  image: string;
}

export interface BannerContent {
  headline: string;
  subheadline: string;
  cta: CtaLink;
}

export interface Testimonial {
  id: string;
  name: string;
  vehicle: string;
  rating: number;
  quote: string;
  image: string;
}

export interface SiteContent {
  hero: HeroContent;
  categoryCards: CategoryCardContent[];
  banner: BannerContent;
  testimonials: Testimonial[];
}

/** Shape a real CMS client (Sanity/Contentful) must satisfy. */
export interface CmsProvider {
  getSiteContent(): Promise<SiteContent>;
}
