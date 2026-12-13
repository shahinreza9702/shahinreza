
"use client";

import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";

type HeroButton = {
    label: string;
    href: string;
};

type SocialLink = {
    label: string;
    href: string;
    icon: string;
};

type AboutHighlight = {
    number: string;
    title: string;
    description: string;
};

type Hero = {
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
};

type About = {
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
};

type SectionName =
    | "hero"
    | "about"
    | "skills"
    | "projects"
    | "education"
    | "experience"
    | "blog"
    | "contact";

type SectionSetting = {
    isVisible: boolean;
    sortOrder: number;
};

type Homepage = {
    hero: Hero;
    about: About;
    sections: Record<SectionName, SectionSetting>;
};

interface HomepageResponse {
    success: boolean;
    message: string;
    data: Homepage;
}

const sectionLabels: Record<SectionName, string> = {
    hero: "Hero",
    about: "About",
    skills: "Skills",
    projects: "Projects",
    education: "Education",
    experience: "Experience",
    blog: "Blog",
    contact: "Contact",
};

const inputClass =
    "mt-2 w-full rounded-lg border border-border bg-background px-4 py-3 text-sm outline-none transition-colors focus:border-primary";

const labelClass = "block text-sm font-medium text-muted";

function Field({
    label,
    value,
    onChange,
    multiline = false,
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    multiline?: boolean;
}) {
    return (
        <label className={labelClass}>
            {label}

            {multiline ? (
                <textarea
                    value={value}
                    onChange={(event) => onChange(event.target.value)}
                    rows={4}
                    className={inputClass}
                />
            ) : (
                <input
                    value={value}
                    onChange={(event) => onChange(event.target.value)}
                    className={inputClass}
                />
            )}
        </label>
    );
}

export default function HomepageAdminPage() {
    const [homepage, setHomepage] = useState<Homepage | null>(null);
    const [socialLinksJson, setSocialLinksJson] = useState("");
    const [highlightsJson, setHighlightsJson] = useState("");
    const [paragraphsText, setParagraphsText] = useState("");

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const fetchHomepage = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const response = await apiRequest<HomepageResponse>("/homepage");

            const data = response.data;

            const sectionDefaults: Record<SectionName, SectionSetting> = {
                hero: { isVisible: true, sortOrder: 1 },
                about: { isVisible: true, sortOrder: 2 },
                skills: { isVisible: true, sortOrder: 3 },
                projects: { isVisible: true, sortOrder: 4 },
                experience: { isVisible: true, sortOrder: 5 },
                education: { isVisible: true, sortOrder: 6 },
                blog: { isVisible: true, sortOrder: 7 },
                contact: { isVisible: true, sortOrder: 8 },
            };

            const sections = { ...sectionDefaults };

            for (const section of Object.keys(sectionDefaults) as SectionName[]) {
                if (data.sections?.[section]) {
                    sections[section] = {
                        ...sectionDefaults[section],
                        ...data.sections[section],
                    };
                }
            }

            setHomepage({
                ...data,
                sections,
            });

            setSocialLinksJson(
                JSON.stringify(data.hero.socialLinks, null, 2),
            );
            setHighlightsJson(
                JSON.stringify(data.about.highlights, null, 2),
            );
            setParagraphsText(data.about.paragraphs.join("\n\n"));
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to load homepage data.",
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void Promise.resolve().then(fetchHomepage);
    }, [fetchHomepage]);

    const updateHero = <K extends keyof Hero>(
        field: K,
        value: Hero[K],
    ) => {
        setHomepage((current) =>
            current
                ? {
                    ...current,
                    hero: {
                        ...current.hero,
                        [field]: value,
                    },
                }
                : current,
        );
    };

    const updateAbout = <K extends keyof About>(
        field: K,
        value: About[K],
    ) => {
        setHomepage((current) =>
            current
                ? {
                    ...current,
                    about: {
                        ...current.about,
                        [field]: value,
                    },
                }
                : current,
        );
    };

    const updateHeroButton = (
        field: "primaryButton" | "secondaryButton",
        key: keyof HeroButton,
        value: string,
    ) => {
        if (!homepage) return;

        updateHero(field, {
            ...homepage.hero[field],
            [key]: value,
        });
    };

    const updateSection = (
        section: SectionName,
        key: keyof SectionSetting,
        value: boolean | number,
    ) => {
        setHomepage((current) =>
            current
                ? {
                    ...current,
                    sections: {
                        ...current.sections,
                        [section]: {
                            ...current.sections[section],
                            [key]: value,
                        },
                    },
                }
                : current,
        );
    };

    const handleSave = async () => {
        if (!homepage) return;

        setSaving(true);
        setError("");
        setSuccess("");

        try {
            const socialLinks = JSON.parse(socialLinksJson);
            const highlights = JSON.parse(highlightsJson);

            if (!Array.isArray(socialLinks) || !Array.isArray(highlights)) {
                throw new Error("Social Links and Highlights must be JSON arrays.");
            }

            const updatedHomepage = {
                hero: {
                    ...homepage.hero,
                    socialLinks,
                },
                about: {
                    ...homepage.about,
                    paragraphs: paragraphsText
                        .split(/\n\s*\n/)
                        .map((paragraph) => paragraph.trim())
                        .filter(Boolean),
                    highlights,
                },
                sections: homepage.sections,
            };

            const response = await apiRequest<HomepageResponse>("/homepage", {
                method: "PATCH",
                body: JSON.stringify(updatedHomepage),
            });

            setHomepage(response.data);
            setSocialLinksJson(
                JSON.stringify(response.data.hero.socialLinks, null, 2),
            );
            setHighlightsJson(
                JSON.stringify(response.data.about.highlights, null, 2),
            );
            setParagraphsText(response.data.about.paragraphs.join("\n\n"));

            setSuccess("Homepage updated successfully.");
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to update homepage.",
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="py-20 text-center text-sm text-muted">
                Loading homepage settings...
            </div>
        );
    }

    if (!homepage) {
        return (
            <div className="space-y-4">
                <p role="alert" className="text-sm text-red-400">
                    {error || "Homepage data could not be loaded."}
                </p>

                <button
                    type="button"
                    onClick={() => void fetchHomepage()}
                    className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white"
                >
                    Try Again
                </button>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-6xl space-y-8">
            <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                    <p className="text-sm font-medium text-primary">
                        CONTENT MANAGEMENT
                    </p>

                    <h1 className="mt-2 text-3xl font-bold tracking-tight">
                        Homepage Settings
                    </h1>

                    <p className="mt-2 text-sm text-muted">
                        Manage your homepage content and section visibility.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={handleSave}
                    disabled={saving}
                    className="rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {saving ? "Saving..." : "Save Changes"}
                </button>
            </header>

            {error && (
                <div
                    role="alert"
                    className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400"
                >
                    {error}
                </div>
            )}

            {success && (
                <div
                    role="status"
                    className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-400"
                >
                    {success}
                </div>
            )}

            <section className="space-y-5 rounded-2xl border border-border bg-surface p-6">
                <div>
                    <h2 className="text-xl font-semibold">Section Visibility</h2>
                    <p className="mt-1 text-sm text-muted">
                        Control which homepage sections are visible.
                    </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {(Object.keys(sectionLabels) as SectionName[]).map((section) => (
                        <label
                            key={section}
                            className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background p-4"
                        >
                            <span className="text-sm font-medium">
                                {sectionLabels[section]}
                            </span>

                            <input
                                type="checkbox"
                                checked={homepage.sections[section].isVisible}
                                onChange={(event) =>
                                    updateSection(
                                        section,
                                        "isVisible",
                                        event.target.checked,
                                    )
                                }
                                className="h-5 w-5 accent-primary"
                            />
                        </label>
                    ))}
                </div>
            </section>

            <section className="space-y-6 rounded-2xl border border-border bg-surface p-6">
                <div>
                    <h2 className="text-xl font-semibold">Hero Section</h2>
                    <p className="mt-1 text-sm text-muted">
                        Manage the main introduction displayed on your homepage.
                    </p>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                    <Field label="Badge" value={homepage.hero.badge} onChange={(v) => updateHero("badge", v)} />
                    <Field label="Greeting" value={homepage.hero.greeting} onChange={(v) => updateHero("greeting", v)} />
                    <Field label="First Name" value={homepage.hero.firstName} onChange={(v) => updateHero("firstName", v)} />
                    <Field label="Last Name" value={homepage.hero.lastName} onChange={(v) => updateHero("lastName", v)} />
                    <Field label="Headline" value={homepage.hero.headline} onChange={(v) => updateHero("headline", v)} />
                    <Field label="Profile Image URL" value={homepage.hero.profileImage} onChange={(v) => updateHero("profileImage", v)} />
                    <Field label="Profile Image Alt" value={homepage.hero.profileImageAlt} onChange={(v) => updateHero("profileImageAlt", v)} />
                    <Field label="Description" value={homepage.hero.description} onChange={(v) => updateHero("description", v)} multiline />
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                    <div className="space-y-4 rounded-xl border border-border p-4">
                        <h3 className="font-semibold">Primary Button</h3>
                        <Field label="Label" value={homepage.hero.primaryButton.label} onChange={(v) => updateHeroButton("primaryButton", "label", v)} />
                        <Field label="Link" value={homepage.hero.primaryButton.href} onChange={(v) => updateHeroButton("primaryButton", "href", v)} />
                    </div>

                    <div className="space-y-4 rounded-xl border border-border p-4">
                        <h3 className="font-semibold">Secondary Button</h3>
                        <Field label="Label" value={homepage.hero.secondaryButton.label} onChange={(v) => updateHeroButton("secondaryButton", "label", v)} />
                        <Field label="Link" value={homepage.hero.secondaryButton.href} onChange={(v) => updateHeroButton("secondaryButton", "label", v)} />
                    </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-3">
                    <Field label="Floating Name" value={homepage.hero.floatingName} onChange={(v) => updateHero("floatingName", v)} />
                    <Field label="Floating Role" value={homepage.hero.floatingRole} onChange={(v) => updateHero("floatingRole", v)} />
                    <Field label="Floating Label" value={homepage.hero.floatingLabel} onChange={(v) => updateHero("floatingLabel", v)} />
                </div>

                <Field
                    label="Social Links (JSON Array)"
                    value={socialLinksJson}
                    onChange={setSocialLinksJson}
                    multiline
                />
            </section>

            <section className="space-y-6 rounded-2xl border border-border bg-surface p-6">
                <div>
                    <h2 className="text-xl font-semibold">About Section</h2>
                    <p className="mt-1 text-sm text-muted">
                        Manage your introduction, approach and highlights.
                    </p>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                    <Field label="Badge" value={homepage.about.badge} onChange={(v) => updateAbout("badge", v)} />
                    <Field label="Title" value={homepage.about.title} onChange={(v) => updateAbout("title", v)} />
                    <Field label="Subtitle" value={homepage.about.subtitle} onChange={(v) => updateAbout("subtitle", v)} multiline />
                    <Field label="Introduction Title" value={homepage.about.introductionTitle} onChange={(v) => updateAbout("introductionTitle", v)} />
                    <Field label="Approach Title" value={homepage.about.approachTitle} onChange={(v) => updateAbout("approachTitle", v)} />
                    <Field label="Approach Description" value={homepage.about.approachDescription} onChange={(v) => updateAbout("approachDescription", v)} multiline />
                    <Field label="Motivation Title" value={homepage.about.motivationTitle} onChange={(v) => updateAbout("motivationTitle", v)} />
                    <Field label="Motivation Description" value={homepage.about.motivationDescription} onChange={(v) => updateAbout("motivationDescription", v)} multiline />
                </div>

                <Field
                    label="Introduction Paragraphs (Separate paragraphs with a blank line)"
                    value={paragraphsText}
                    onChange={setParagraphsText}
                    multiline
                />

                <Field
                    label="Highlights (JSON Array)"
                    value={highlightsJson}
                    onChange={setHighlightsJson}
                    multiline
                />
            </section>

            <div className="flex justify-end">
                <button
                    type="button"
                    onClick={handleSave}
                    disabled={saving}
                    className="rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {saving ? "Saving..." : "Save Homepage"}
                </button>
            </div>
        </div>
    );
}
