import type { Site, SiteSettings } from "@scout/shared";

export interface SiteRepository {
  list(): Promise<SiteSettings[]>;
  find(site: Site): Promise<SiteSettings>;
  update(settings: SiteSettings): Promise<void>;
}
