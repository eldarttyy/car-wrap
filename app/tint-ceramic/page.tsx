import type { Metadata } from "next";
import { TintCeramicView } from "@/components/tint-ceramic/tint-ceramic-view";

export const metadata: Metadata = {
  title: "Tint & Ceramic Coating",
  description:
    "Professional window tint and ceramic coating: dyed, carbon, and ceramic films in every legal shade, plus 1–9+ year paint protection packages with written warranties.",
};

export default function TintCeramicPage() {
  return <TintCeramicView />;
}
