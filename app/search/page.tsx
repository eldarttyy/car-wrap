import type { Metadata } from "next";
import { SearchResultsView } from "@/components/search/search-results-view";

export const metadata: Metadata = {
  title: "Search",
  description:
    "Search vinyl wraps and window tint by color, finish, brand, or darkness — compare listed prices from verified US retailers and buy on the seller's official page.",
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const { q } = await searchParams;
  const query = typeof q === "string" ? q : "";
  // Keyed so a fresh header search while already on /search resets the view.
  return <SearchResultsView key={query} initialQuery={query} />;
}
