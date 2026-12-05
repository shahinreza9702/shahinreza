
import { apiRequest } from "@/lib/api";

export type EmploymentType =
  | "Full-time"
  | "Part-time"
  | "Internship"
  | "Freelance"
  | "Contract";

export interface Experience {
  _id: string;
  jobTitle: string;
  company: string;
  employmentType: EmploymentType;
  location: string;
  startDate: string;
  endDate: string | null;
  isCurrent: boolean;
  description: string;
  isVisible: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

interface ExperiencesResponse {
  success: boolean;
  data: Experience[];
}

export const getExperiences = async (): Promise<Experience[]> => {
  try {
    const response = await apiRequest<ExperiencesResponse>(
      "/experiences",
      { cache: "no-store" },
    );

    return response.data ?? [];
  } catch (error) {
    console.error("Failed to fetch experiences:", error);
    return [];
  }
};
