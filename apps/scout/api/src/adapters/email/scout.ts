import type { EmailApp } from "@foundry/email";

/** Scout, as its emails show it. The colours are the brand ones in web/app/app.css. */
export const scout = (url: string): EmailApp => ({
  name: "Scout",
  url,
  brand: { brand: "#b45309", brandInk: "#92400e", nightBrandInk: "#fcd34d" },
});
