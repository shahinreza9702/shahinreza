
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getProjectBySlug, getProjects, type Project } from "@/lib/projects";
import ProjectGallery from "@/components/projects/project-gallery";


const siteUrl = "https://shahinreza.vercel.app";

interface ProjectPageProps {
    params: Promise<{ slug: string }>;
}

export async function generateMetadata({
    params,
}: ProjectPageProps): Promise<Metadata> {
    const { slug } = await params;
    const project = await getProjectBySlug(slug);

    if (!project) {
        return {
            title: "Project Not Found",
            description: "The requested project could not be found.",
            robots: {
                index: false,
                follow: false,
            },
        };
    }

    const seoTitle = project.seo?.title || project.name;
    const seoDescription =
        project.seo?.description || project.description;

    const imageUrl =
        project.seo?.image ||
        project.socialImage ||
        project.images[0]?.src;

    const imageAlt = project.images[0]?.alt;

    return {
        title: seoTitle,
        description: seoDescription,

        alternates: {
            canonical: `/projects/${project.slug}`,
        },

        openGraph: {
            type: "website",
            title: `${seoTitle} | Shahin Reza`,
            description: seoDescription,
            url: `/projects/${project.slug}`,
            images: imageUrl
                ? [
                    {
                        url: imageUrl,
                        alt: imageAlt ?? `${project.name} project`,
                    },
                ]
                : undefined,
        },

        twitter: {
            card: "summary_large_image",
            title: `${seoTitle} | Shahin Reza`,
            description: seoDescription,
            images: imageUrl ? [imageUrl] : undefined,
        },
    };
}

export default async function ProjectDetailsPage({
    params,
}: ProjectPageProps) {
    const { slug } = await params;

    const project = await getProjectBySlug(slug);

    if (!project) {
        notFound();
    }

    // Fetch the published project list for Previous/Next navigation.
    let allProjects: Project[] = [];

    try {
        allProjects = await getProjects();
    } catch (error) {
        console.error("Failed to load project navigation:", error);
    }

    const currentIndex = allProjects.findIndex(
        (item) => item.slug === project.slug,
    );

    const previousProject =
        currentIndex > 0
            ? allProjects[currentIndex - 1]
            : null;

    const nextProject =
        currentIndex >= 0 && currentIndex < allProjects.length - 1
            ? allProjects[currentIndex + 1]
            : null;

    const projectNumber =
        currentIndex >= 0
            ? String(currentIndex + 1).padStart(2, "0")
            : project.number;

    const projectStatus =
        project.displayStatus || project.status;

    const jsonLd = {
        "@context": "https://schema.org",
        "@type": "CreativeWork",
        "@id": `${siteUrl}/projects/${project.slug}#project`,
        name: project.name,
        headline: project.name,
        description: project.description,
        abstract: project.overview,
        url: `${siteUrl}/projects/${project.slug}`,
        mainEntityOfPage: {
            "@type": "WebPage",
            "@id": `${siteUrl}/projects/${project.slug}`,
        },
        image: project.images.map((image) =>
            new URL(image.src, siteUrl).toString(),
        ),
        genre: project.category,
        keywords: [
            ...project.technologies,
            ...project.features,
        ],
        creator: {
            "@type": "Person",
            "@id": `${siteUrl}/#person`,
            name: "Shahin Reza",
        },
        author: {
            "@type": "Person",
            "@id": `${siteUrl}/#person`,
            name: "Shahin Reza",
        },
        ...(project.liveUrl
            ? { sameAs: project.liveUrl }
            : {}),
    };

    const serializedJsonLd = JSON.stringify(jsonLd).replace(
        /</g,
        "\\u003c",
    );

    return (
        <main className="min-h-screen">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: serializedJsonLd,
                }}
            />

            {/* Project Hero */}
            <section className="section-padding relative overflow-hidden">
                <div className="pointer-events-none absolute -right-40 top-0 h-96 w-96 rounded-full bg-purple-600/15 blur-[140px]" />
                <div className="pointer-events-none absolute -left-40 bottom-0 h-72 w-72 rounded-full bg-violet-600/10 blur-[120px]" />

                <div className="container-custom relative z-10">
                    <div className="mb-10 flex flex-wrap items-center gap-2 text-sm text-muted">
                        <Link
                            href="/"
                            className="transition-colors hover:text-primary"
                        >
                            Home
                        </Link>

                        <span>/</span>

                        <Link
                            href="/projects"
                            className="transition-colors hover:text-primary"
                        >
                            Projects
                        </Link>

                        <span>/</span>

                        <span className="text-white">{project.name}</span>
                    </div>

                    <div className="grid items-center gap-12 lg:grid-cols-2">
                        <div className="max-w-2xl">
                            <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-2 text-sm text-purple-300">
                                <span className="h-2 w-2 rounded-full bg-primary" />
                                {projectStatus}
                            </span>

                            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-primary">
                                {project.category}
                            </p>

                            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
                                {project.name}
                                <span className="gradient-text">.</span>
                            </h1>

                            <p className="mt-6 text-base leading-8 text-muted sm:text-lg">
                                {project.description}
                            </p>

                            <div className="mt-8 flex flex-wrap gap-4">
                                {project.liveUrl && (
                                    <a
                                        href={project.liveUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="glow-effect inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 font-semibold text-white transition-all hover:-translate-y-1 hover:bg-secondary"
                                    >
                                        Live Demo ↗
                                    </a>
                                )}

                                {project.githubUrl && (
                                    <a
                                        href={project.githubUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-2 rounded-xl border border-border px-6 py-3 font-semibold text-white transition-all hover:border-primary/50 hover:text-primary"
                                    >
                                        GitHub ↗
                                    </a>
                                )}

                                <Link
                                    href="/contact"
                                    className="inline-flex items-center gap-2 rounded-xl border border-border px-6 py-3 font-semibold text-white transition-all hover:border-primary/50 hover:text-primary"
                                >
                                    Discuss a Project
                                </Link>
                            </div>
                        </div>

                        <div
                            className={`group relative aspect-[16/11] overflow-hidden rounded-3xl border border-primary/20 bg-gradient-to-br ${project.accent}`}
                        >
                            {project.images[0] ? (
                                <Image
                                    src={project.images[0].src}
                                    alt={`${project.name} project preview`}
                                    fill
                                    priority
                                    sizes="(max-width: 1024px) 100vw, 50vw"
                                    className="object-cover object-center transition-transform duration-700 group-hover:scale-105"
                                />
                            ) : (
                                <div className="flex h-full items-center justify-center">
                                    <span className="text-7xl font-bold text-white/20">
                                        {project.initials}
                                    </span>
                                </div>
                            )}

                            <div className="absolute inset-0 bg-gradient-to-t from-[#080b1c]/80 via-transparent to-[#080b1c]/10" />

                            <span className="absolute bottom-6 right-6 rounded-lg border border-white/10 bg-black/40 px-4 py-2 font-mono text-sm text-white/80 backdrop-blur-md">
                                PROJECT / {projectNumber}
                            </span>
                        </div>
                    </div>
                </div>
            </section>

            {/* Screenshot Gallery */}
            <ProjectGallery
                images={project.images}
                projectName={project.name}
            />

            {/* Project Overview */}
            <section className="section-padding relative pt-0">
                <div className="container-custom">
                    <div className="grid gap-10 lg:grid-cols-[1.5fr_1fr]">
                        <div className="glass-panel rounded-2xl p-6 sm:p-8">
                            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">
                                About the Project
                            </p>

                            <h2 className="mt-3 text-2xl font-bold sm:text-3xl">
                                Project <span className="gradient-text">Overview</span>
                            </h2>

                            <p className="mt-6 text-sm leading-8 text-muted sm:text-base">
                                {project.overview}
                            </p>

                            <div className="mt-8 border-t border-border pt-6">
                                <p className="text-sm font-semibold text-white">
                                    Project Focus
                                </p>

                                <p className="mt-3 text-sm leading-7 text-muted">
                                    {project.focus}
                                </p>
                            </div>
                        </div>

                        <aside className="glass-panel rounded-2xl p-6 sm:p-8">
                            <h2 className="text-xl font-bold">
                                Project <span className="gradient-text">Information</span>
                            </h2>

                            <div className="mt-6 space-y-5">
                                <div>
                                    <p className="text-xs uppercase tracking-wider text-muted">
                                        Project Name
                                    </p>
                                    <p className="mt-2 font-semibold text-white">
                                        {project.name}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs uppercase tracking-wider text-muted">
                                        Category
                                    </p>
                                    <p className="mt-2 font-semibold text-white">
                                        {project.category}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs uppercase tracking-wider text-muted">
                                        Status
                                    </p>
                                    <p className="mt-2 font-semibold text-white">
                                        {projectStatus}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs uppercase tracking-wider text-muted">
                                        Project Number
                                    </p>
                                    <p className="mt-2 font-semibold text-white">
                                        {projectNumber}
                                    </p>
                                </div>
                            </div>
                        </aside>
                    </div>
                </div>
            </section>

            {/* Project Features */}
            <section className="section-padding relative pt-0">
                <div className="container-custom">
                    <div className="mb-10">
                        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">
                            What It Offers
                        </p>

                        <h2 className="mt-3 text-2xl font-bold sm:text-3xl">
                            Project <span className="gradient-text">Highlights</span>
                        </h2>

                        <p className="mt-3 max-w-2xl text-sm leading-7 text-muted">
                            The main concepts and areas this project focuses on.
                        </p>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                        {project.features.map((feature, index) => (
                            <div
                                key={feature}
                                className="glass-panel group flex items-start gap-4 rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1 hover:border-primary/40"
                            >
                                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 font-mono text-sm font-bold text-primary transition-colors group-hover:bg-primary group-hover:text-white">
                                    {String(index + 1).padStart(2, "0")}
                                </span>

                                <p className="pt-2 text-sm font-medium leading-7 text-gray-200">
                                    {feature}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Technologies */}
            <section className="section-padding relative pt-0">
                <div className="container-custom">
                    <div className="glass-panel rounded-3xl p-6 sm:p-10">
                        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">
                            Built With
                        </p>

                        <h2 className="mt-3 text-2xl font-bold sm:text-3xl">
                            Technologies <span className="gradient-text">Used</span>
                        </h2>

                        <p className="mt-3 text-sm leading-7 text-muted">
                            Technologies associated with this project.
                        </p>

                        <div className="mt-8 flex flex-wrap gap-3">
                            {project.technologies.map((technology) => (
                                <span
                                    key={technology}
                                    className="rounded-xl border border-border bg-white/[0.03] px-5 py-3 text-sm font-medium text-gray-200 transition-all duration-300 hover:border-primary/50 hover:bg-primary/10 hover:text-white"
                                >
                                    {technology}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* Previous and Next Projects */}
            <section className="section-padding relative pt-0">
                <div className="container-custom">
                    <div className="flex flex-col justify-between gap-5 border-t border-border pt-8 sm:flex-row">
                        {previousProject ? (
                            <Link
                                href={`/projects/${previousProject.slug}`}
                                className="group max-w-sm"
                            >
                                <span className="text-xs uppercase tracking-wider text-muted">
                                    ← Previous Project
                                </span>

                                <p className="mt-2 text-lg font-semibold text-white transition-colors group-hover:text-primary">
                                    {previousProject.name}
                                </p>
                            </Link>
                        ) : (
                            <div />
                        )}

                        {nextProject && (
                            <Link
                                href={`/projects/${nextProject.slug}`}
                                className="group max-w-sm text-left sm:text-right"
                            >
                                <span className="text-xs uppercase tracking-wider text-muted">
                                    Next Project →
                                </span>

                                <p className="mt-2 text-lg font-semibold text-white transition-colors group-hover:text-primary">
                                    {nextProject.name}
                                </p>
                            </Link>
                        )}
                    </div>
                </div>
            </section>
        </main>
    );
}
