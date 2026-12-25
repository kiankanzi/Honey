import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/account", "/cart", "/checkout", "/order/", "/search", "/wishlist"].flatMap((p) => [p, `/en${p}`]),
    },
    sitemap: `${site.url}/sitemap.xml`,
  };
}
