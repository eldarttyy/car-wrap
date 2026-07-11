import type { Metadata } from "next";
import { ShopWrapsView } from "@/components/shop-wraps/shop-wraps-view";

export const metadata: Metadata = {
  title: "Shop Wraps",
  description:
    "Browse the vinyl wrap films we install — 3M, Avery Dennison, VViViD, and TeckWrap — shortlist your favorites and get a quote for professional installation.",
};

export default function ShopWrapsPage() {
  return <ShopWrapsView />;
}
