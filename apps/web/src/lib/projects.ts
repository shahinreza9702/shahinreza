
import { apiRequest } from "@/lib/api";

export type ProjectCategory =
  | "Web App"
  | "Website"
  | "E-commerce"
  | "Blog";

export interface ProjectImage {
  src: string;
  alt: string;
  caption?: string;
}

export interface ProjectSeo {
  title?: string;
  description?: string;
  image?: string;
}

export interface Project {
  _id: string;
  name: string;
  slug: string;
  category: string;
  filterCategory: ProjectCategory;
  description: string;
  overview?: string;
  focus?: string;
  features: string[];
  technologies: string[];
  images: ProjectImage[];
  socialImage?: string;
  liveUrl?: string;
  githubUrl?: string;
  displayStatus: string;
  status: "published";
  isFeatured: boolean;
  sortOrder: number;
  seo?: ProjectSeo;

  // Frontend presentation fields
  number: string;
  initials: string;
  accent: string;
}

interface ApiProjectImage {
  url: string;
  alt: string;
  caption?: string;
}

interface ApiProject {
  _id: string;
  name: string;
  slug: string;
  category: string;
  filterCategory: ProjectCategory;
  description: string;
  overview?: string;
  focus?: string;
  features?: string[];
  technologies?: string[];
  images?: ApiProjectImage[];
  socialImage?: string;
  liveUrl?: string;
  githubUrl?: string;
  displayStatus?: string;
  status: "published";
  isFeatured?: boolean;
  sortOrder?: number;
  seo?: ProjectSeo;
}

interface ProjectListResponse {
  success: boolean;
  results: number;
  data: ApiProject[];
}

interface ProjectDetailsResponse {
  success: boolean;
  data: ApiProject;
}

const API_UNAVAILABLE_MESSAGE =
  "Unable to load projects right now. Please try again later.";

const categoryAccents: Record<ProjectCategory, string> = {
  "Web App": "from-violet-600/30 via-purple-500/10 to-transparent",
  Website: "from-blue-600/30 via-cyan-500/10 to-transparent",
  "E-commerce": "from-pink-600/30 via-fuchsia-500/10 to-transparent",
  Blog: "from-indigo-600/30 via-violet-500/10 to-transparent",
};

const defaultAccent =
  "from-violet-600/30 via-purple-500/10 to-transparent";

function getInitials(name: string): string {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join("")
    .toUpperCase();

  return initials || "PR";
}

function mapProject(
  project: ApiProject,
  index: number,
): Project {
  return {
    ...project,
    features: project.features ?? [],
    technologies: project.technologies ?? [],
    images: (project.images ?? []).map((image) => ({
      src: image.url,
      alt: image.alt,
      caption: image.caption,
    })),
    displayStatus: project.displayStatus ?? "Personal Project",
    isFeatured: project.isFeatured ?? false,
    sortOrder: project.sortOrder ?? 0,

    number: String(index + 1).padStart(2, "0"),
    initials: getInitials(project.name),
    accent: categoryAccents[project.filterCategory] ?? defaultAccent,
  };
}

export async function getProjects(): Promise<Project[]> {
  try {
    const response = await apiRequest<ProjectListResponse>(
      "/projects",
      {
        cache: "no-store",
      },
    );

    if (!response.success || !Array.isArray(response.data)) {
      throw new Error(API_UNAVAILABLE_MESSAGE);
    }

    return response.data.map(mapProject);
  } catch (error) {
    console.error("Failed to fetch projects:", error);

    throw new Error(API_UNAVAILABLE_MESSAGE);
  }
}

export async function getProjectBySlug(
  slug: string,
): Promise<Project | null> {
  try {
    const response = await apiRequest<ProjectDetailsResponse>(
      `/projects/${encodeURIComponent(slug)}`,
      {
        cache: "no-store",
      },
    );

    if (!response.success || !response.data) {
      throw new Error(API_UNAVAILABLE_MESSAGE);
    }

    return mapProject(response.data, 0);
  } catch (error) {
    if (
      error instanceof Error &&
      "status" in error &&
      error.status === 404
    ) {
      return null;
    }

    console.error(`Failed to fetch project "${slug}":`, error);

    throw new Error(API_UNAVAILABLE_MESSAGE);
  }
}
