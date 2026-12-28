import type { Site, SiteSettings } from "@scout/shared";
import { eq } from "drizzle-orm";
import type { SiteRepository } from "../../application/ports/site-repository";
import type { Db } from "./db";
import { siteSettings } from "./schema";

export class DrizzleSiteRepository implements SiteRepository {
  constructor(private db: Db) {}

  list() {
    return this.db.select().from(siteSettings);
  }

  async find(site: Site) {
    const [settings] = await this.db.select().from(siteSettings).where(eq(siteSettings.site, site));
    if (!settings) throw new Error(`No settings for ${site}`);
    return settings;
  }

  async update({ site, ...changes }: SiteSettings) {
    await this.db.update(siteSettings).set(changes).where(eq(siteSettings.site, site));
  }
}
