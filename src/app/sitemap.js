import { indexable, publicOrigin, publicRoutes } from "@/lib/publicSite";

export default async function sitemap() {
  if (!indexable) return [];
  return publicRoutes.map((path) => ({ url: publicOrigin + path }));
}
