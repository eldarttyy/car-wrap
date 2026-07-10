import type { Metadata } from "next";
import { ShopWrapsView } from "@/components/shop-wraps/shop-wraps-view";

export const metadata: Metadata = {
  title: "Shop Wraps",
  description:
    "Browse curated vinyl wrap films from 3M, Avery Dennison, VViViD, and TeckWrap — compare prices, shortlist favorites, and buy from partner retailers.",
};

export default function ShopWrapsPage() {
  return <ShopWrapsView />;
}
