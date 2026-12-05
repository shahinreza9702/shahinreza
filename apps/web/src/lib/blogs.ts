
import { apiRequest } from "@/lib/api";

export type BlogContentBlockType =
  | "paragraph"
  | "heading"
  | "image"
  | "list"
  | "quote"
  | "code";

export interface BlogContentBlock {
  type: BlogContentBlockType;
  text?: string;
  headingLevel?: 2 | 3;
  url?: string;
  alt?: string;
  caption?: string;
  listStyle?: "ordered" | "unordered";
  items?: string[];
  language?: string;
}

export interface BlogSeo {
  title?: string;
  description?: string;
  image?: string;
}

export interface Blog {
  _id: string;
  title: string;
  slug: string;
  category: string;
  description: string;
  content?: BlogContentBlock[];
  coverImage?: string;
  tags: string[];
  status: "published";
  seo?: BlogSeo;
  publishedAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

interface BlogListResponse {
  success: boolean;
  results: number;
  data: Blog[];
}

interface BlogDetailsResponse {
  success: boolean;
  data: Blog;
}

export interface BlogPresentation {
  number: string;
  initials: string;
  gradient: string;
}

const API_UNAVAILABLE_MESSAGE =
  "Unable to load articles right now. Please try again later.";

const categoryGradients: Record<string, string> = {
  "Frontend Development":
    "from-violet-600/30 via-purple-500/10 to-transparent",
  "Web Development":
    "from-blue-600/30 via-cyan-500/10 to-transparent",
  "Learning & Growth":
    "from-pink-600/30 via-fuchsia-500/10 to-transparent",
};

const defaultGradient =
  "from-violet-600/30 via-purple-500/10 to-transparent";

export async function getBlogs(): Promise<Blog[]> {
  try {
    const response = await apiRequest<BlogListResponse>(
      "/blogs",
      {
        cache: "no-store",
      },
    );

    if (!response.success || !Array.isArray(response.data)) {
      throw new Error(API_UNAVAILABLE_MESSAGE);
    }

    return response.data;
  } catch (error) {
    console.error("Failed to fetch blogs:", error);

    throw new Error(API_UNAVAILABLE_MESSAGE);
  }
}

export async function getBlogBySlug(
  slug: string,
): Promise<Blog | null> {
  try {
    const response = await apiRequest<BlogDetailsResponse>(
      `/blogs/${encodeURIComponent(slug)}`,
    );

    if (!response.success || !response.data) {
      throw new Error(API_UNAVAILABLE_MESSAGE);
    }

    return response.data;
  } catch (error) {
    if (
      error instanceof Error &&
      "status" in error &&
      error.status === 404
    ) {
      return null;
    }

    console.error(`Failed to fetch blog "${slug}":`, error);

    throw new Error(API_UNAVAILABLE_MESSAGE);
  }
}

export function getBlogPresentation(
  blog: Pick<Blog, "title" | "category">,
  index: number,
): BlogPresentation {
  const initials = blog.title
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join("")
    .toUpperCase();

  return {
    number: String(index + 1).padStart(2, "0"),
    initials: initials || "BL",
    gradient: categoryGradients[blog.category] ?? defaultGradient,
  };
}
