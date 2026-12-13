
import HomePage from "../models/homepage.model.js";
import ApiError from "../utils/ApiError.js";

import type {
    UpdateHomepageInput,
} from "../validators/homepage.validator.js";

const defaultHomepage = {
    key: "main",
    sections: {
        hero: { isVisible: true, sortOrder: 1 },
        about: { isVisible: true, sortOrder: 2 },
        skills: { isVisible: true, sortOrder: 3 },
        projects: { isVisible: true, sortOrder: 4 },
        experience: { isVisible: true, sortOrder: 5 },
        education: { isVisible: true, sortOrder: 6 },
        blog: { isVisible: true, sortOrder: 7 },
        contact: { isVisible: true, sortOrder: 8 },
    },
    hero: {
        badge: "FRONTEND DEVELOPER",
        greeting: "Hello, I'm",
        firstName: "Shahin",
        lastName: "Reza",
        headline: "Building digital products that make an impact.",
        description:
            "I build responsive and user-focused web experiences using modern frontend technologies. I enjoy turning ideas into clean, accessible, and functional interfaces.",
        profileImage: "/assets/images/shahin-reza-hero.png",
        profileImageAlt: "Shahin Reza",
        primaryButton: {
            label: "Explore My Work",
            href: "#projects",
        },
        secondaryButton: {
            label: "Get In Touch",
            href: "#contact",
        },
        socialLinks: [
            {
                label: "GitHub",
                href: "https://github.com/shahinreza9702",
                icon: "/assets/icons/github.svg",
            },
            {
                label: "Email",
                href: "mailto:iamshahinreza@gmail.com",
                icon: "/assets/icons/email.svg",
            },
        ],
        floatingName: "Shahin Reza",
        floatingRole: "Web Developer",
        floatingLabel: "Creative Developer",
    },
    about: {
        badge: "Get to know me",
        title: "About Me",
        subtitle:
            "A little introduction about my journey, interests and approach to web development.",
        introductionTitle: "Hello, I'm Shahin Reza.",
        paragraphs: [
            "I'm a Web Developer passionate about building modern, responsive and meaningful digital experiences.",
            "My journey into web development started with the fundamentals of HTML, CSS and JavaScript. Since then, I've expanded my knowledge through React, Next.js, TypeScript and Tailwind CSS.",
            "I enjoy transforming ideas into functional user interfaces, exploring modern web technologies and solving development challenges through practical work.",
            "My goal is to keep growing as a developer, contribute to meaningful projects and create digital products that deliver a useful experience.",
        ],
        approachTitle: "My approach",
        approachDescription:
            "Keep learning, write maintainable code, focus on user experience and improve with every project.",
        highlights: [
            {
                number: "01",
                title: "Frontend Development",
                description:
                    "Building modern, responsive and user-friendly web interfaces.",
            },
            {
                number: "02",
                title: "Modern Technologies",
                description:
                    "Working with React, Next.js, TypeScript and modern frontend tools.",
            },
            {
                number: "03",
                title: "Continuous Learning",
                description:
                    "Exploring new technologies and improving development skills through practical projects.",
            },
        ],
        motivationTitle: "What drives me?",
        motivationDescription:
            "Building digital products that make an impact.",
    },
};


export const getHomepage = async () => {
    let homepage = await HomePage.findOne({ key: "main" });

    if (!homepage) {
        try {
            homepage = await HomePage.create(defaultHomepage);
        } catch (error) {
            // Another request may have created the singleton simultaneously.
            if (
                error instanceof Error &&
                "code" in error &&
                error.code === 11000
            ) {
                homepage = await HomePage.findOne({ key: "main" });
            } else {
                throw error;
            }
        }
    }

    if (!homepage) {
        throw new ApiError(500, "Unable to initialize homepage data.");
    }

    // Add Education section to existing homepage data only once.
    await HomePage.updateOne(
        {
            key: "main",
            "sections.education": { $exists: false },
        },
        {
            $set: {
                "sections.education": {
                    isVisible: true,
                    sortOrder: 5,
                },
                "sections.projects.sortOrder": 4,
                "sections.experience.sortOrder": 6,
                "sections.blog.sortOrder": 7,
                "sections.contact.sortOrder": 8,
            },
        },
    );

    homepage = await HomePage.findOne({ key: "main" });

    if (!homepage) {
        throw new ApiError(500, "Unable to fetch homepage data.");
    }

    return homepage.toObject();
};

export const updateHomepage = async (
    input: UpdateHomepageInput,
) => {
    const homepage = await HomePage.findOne({ key: "main" });

    if (!homepage) {
        await getHomepage();
    }

    const updateData: Record<string, unknown> = {};

    if (input.hero) {
        updateData.hero = input.hero;
    }

    if (input.about) {
        updateData.about = input.about;
    }

    if (input.sections) {
        for (const [section, settings] of Object.entries(input.sections)) {
            for (const [field, value] of Object.entries(settings ?? {})) {
                updateData[`sections.${section}.${field}`] = value;
            }
        }
    }

    const updatedHomepage = await HomePage.findOneAndUpdate(
        { key: "main" },
        { $set: updateData },
        {
            new: true,
            runValidators: true,
        },
    ).lean();

    if (!updatedHomepage) {
        throw new ApiError(500, "Unable to update homepage data.");
    }

    return updatedHomepage;
};
