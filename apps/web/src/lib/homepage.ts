
import { apiRequest } from "@/lib/api";

export interface HeroButton {
    label: string;
    href: string;
}

export interface SocialLink {
    label: string;
    href: string;
    icon: string;
}

export interface HeroContent {
    badge: string;
    greeting: string;
    firstName: string;
    lastName: string;
    headline: string;
    description: string;
    profileImage: string;
    profileImageAlt: string;
    primaryButton: HeroButton;
    secondaryButton: HeroButton;
    socialLinks: SocialLink[];
    floatingName: string;
    floatingRole: string;
    floatingLabel: string;
}

export interface AboutHighlight {
    number: string;
    title: string;
    description: string;
}

export interface AboutContent {
    badge: string;
    title: string;
    subtitle: string;
    introductionTitle: string;
    paragraphs: string[];
    approachTitle: string;
    approachDescription: string;
    highlights: AboutHighlight[];
    motivationTitle: string;
    motivationDescription: string;
}

export type HomepageSection =
    | "hero"
    | "about"
    | "skills"
    | "projects"
    | "experience"
    | "education"
    | "blog"
    | "contact";

export interface SectionSetting {
    isVisible: boolean;
    sortOrder: number;
}

export interface Homepage {
    hero: HeroContent;
    about: AboutContent;
    sections: Record<HomepageSection, SectionSetting>;
}

interface HomepageResponse {
    success: boolean;
    message: string;
    data: Homepage;
}

export async function getHomepage(): Promise<Homepage> {
    const response = await apiRequest<HomepageResponse>("/homepage", {
        cache: "no-store",
    });

    if (!response.success || !response.data) {
        throw new Error("Unable to load homepage content.");
    }

    return response.data;
}
