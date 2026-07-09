import type { CmsProvider, SiteContent } from "./types";
import seedContent from "@/data/seed-content.json";

export class MockCmsProvider implements CmsProvider {
  async getSiteContent(): Promise<SiteContent> {
    return seedContent as SiteContent;
  }
}

export const cms = new MockCmsProvider();
