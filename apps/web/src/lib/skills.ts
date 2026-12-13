import { apiRequest } from "@/lib/api";

export type SkillCategory =
  | "Frontend"
  | "Backend"
  | "Database"
  | "Tools";

export interface Skill {
  _id: string;
  name: string;
  category: SkillCategory;
  icon: string;
  shortName: string;
  isVisible: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

interface SkillsResponse {
  success: boolean;
  data: Skill[];
}

export const getSkills = async (): Promise<Skill[]> => {
  try {
    const response = await apiRequest<SkillsResponse>("/skills", {
      cache: "no-store",
    });

    return response.data ?? [];
  } catch (error) {
    console.error("Failed to fetch skills:", error);
    return [];
  }
};

