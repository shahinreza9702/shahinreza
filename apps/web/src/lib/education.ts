
import { apiRequest } from "@/lib/api";

export interface Education {
  _id: string;
  degree: string;
  institution: string;
  fieldOfStudy: string;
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

interface EducationResponse {
  success: boolean;
  data: Education[];
}

export const getEducation = async (): Promise<Education[]> => {
  try {
    const response = await apiRequest<EducationResponse>(
      "/education",
      { cache: "no-store" },
    );

    return response.data ?? [];
  } catch (error) {
    console.error("Failed to fetch education:", error);
    return [];
  }
};
