import type { MetadataRoute } from "next";
import { getAllPostsMeta, getAllCategories } from "@/lib/posts";
import { siteConfig } from "@/lib/site-config";

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getAllPostsMeta();
  const categories = getAllCategories();

  const staticPages: MetadataRoute.Sitemap = [
    { url: siteConfig.url, changeFrequency: "weekly", priority: 1 },
    { url: `${siteConfig.url}/posts`, changeFrequency: "daily", priority: 0.8 },
    { url: `${siteConfig.url}/shindan`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${siteConfig.url}/shindan16`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${siteConfig.url}/manual`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${siteConfig.url}/about`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${siteConfig.url}/privacy`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${siteConfig.url}/contact`, changeFrequency: "yearly", priority: 0.3 },
  ];

  const postPages: MetadataRoute.Sitemap = posts.map((post) => ({
    url: `${siteConfig.url}/posts/${post.slug}`,
    lastModified: post.updatedAt ?? post.date,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const categoryPages: MetadataRoute.Sitemap = categories.map((category) => ({
    url: `${siteConfig.url}/category/${encodeURIComponent(category)}`,
    changeFrequency: "weekly",
    priority: 0.5,
  }));

  return [
    ...staticPages,
    ...postPages,
    ...categoryPages,
  ];
}
