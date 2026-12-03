
import type { MetadataRoute } from "next";

import { projects } from "@/data/projects";
import { getBlogs } from "@/lib/blogs";
export const dynamic = "force-dynamic";

const siteUrl = "https://shahinreza.vercel.app";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = [
    "",
    "/about",
    "/projects",
    "/blog",
    "/contact",
  ];

  const projectRoutes: MetadataRoute.Sitemap = projects.map(
    (project) => ({
      url: `${siteUrl}/projects/${project.slug}`,
    }),
  );

  let publishedBlogRoutes: MetadataRoute.Sitemap = [];

  try {
    const blogs = await getBlogs();

    publishedBlogRoutes = blogs
      .filter((blog) => blog.status === "published")
      .map((blog) => ({
        url: `${siteUrl}/blog/${blog.slug}`,
      }));
  } catch (error) {
    console.error("Failed to load blogs for sitemap:", error);
  }

  return [
    ...staticRoutes.map((route) => ({
      url: `${siteUrl}${route}`,
    })),
    ...projectRoutes,
    ...publishedBlogRoutes,
  ];
}
