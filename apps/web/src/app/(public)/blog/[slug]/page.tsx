
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import BlogContent from "@/components/blog/blog-content";
import {
  getBlogBySlug,
  getBlogPresentation,
} from "@/lib/blogs";

const siteUrl = "https://shahinreza.vercel.app";

interface BlogDetailsPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: BlogDetailsPageProps): Promise<Metadata> {
  const { slug } = await params;
  const blog = await getBlogBySlug(slug);

  if (!blog) {
    return {
      title: "Article Not Found",
      description: "The requested article could not be found.",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const title = blog.seo?.title || blog.title;
  const description = blog.seo?.description || blog.description;

  const socialImage =
    blog.seo?.image ||
    blog.coverImage ||
    "/opengraph-image";

  const image = {
    url: socialImage,
    alt: `${blog.title} - Shahin Reza`,
  };

  return {
    title,
    description,

    alternates: {
      canonical: `/blog/${blog.slug}`,
    },

    robots: {
      index: true,
      follow: true,
    },

    openGraph: {
      type: "article",
      title: `${title} | Shahin Reza`,
      description,
      url: `/blog/${blog.slug}`,
      images: [image],
    },

    twitter: {
      card: "summary_large_image",
      title: `${title} | Shahin Reza`,
      description,
      images: [image.url],
    },
  };
}

export default async function BlogDetailsPage({
  params,
}: BlogDetailsPageProps) {
  const { slug } = await params;
  const blog = await getBlogBySlug(slug);

  if (!blog) {
    notFound();
  }

  const presentation = getBlogPresentation(blog, 0);

  const socialImage =
    blog.seo?.image ||
    blog.coverImage ||
    "/opengraph-image";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: blog.title,
    description: blog.description,
    image: new URL(socialImage, siteUrl).toString(),
    url: `${siteUrl}/blog/${blog.slug}`,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${siteUrl}/blog/${blog.slug}`,
    },
    author: {
      "@type": "Person",
      "@id": `${siteUrl}/#person`,
      name: "Shahin Reza",
    },
    publisher: {
      "@type": "Person",
      "@id": `${siteUrl}/#person`,
      name: "Shahin Reza",
    },
    articleSection: blog.category,
    keywords: blog.tags.join(", "),
    ...(blog.publishedAt
      ? { datePublished: blog.publishedAt }
      : {}),
    ...(blog.updatedAt
      ? { dateModified: blog.updatedAt }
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

      {/* Blog Header */}
      <section className="relative overflow-hidden border-b border-border">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-40 top-10 h-80 w-80 rounded-full bg-purple-600/10 blur-[120px]"
        />

        <div className="container-custom relative z-10 py-20 sm:py-28">
          {/* Breadcrumb */}
          <div className="mb-10 flex flex-wrap items-center gap-3 text-sm text-muted">
            <Link href="/" className="transition-colors hover:text-primary">
              Home
            </Link>

            <span>/</span>

            <Link
              href="/blog"
              className="transition-colors hover:text-primary"
            >
              Blog
            </Link>

            <span>/</span>

            <span className="text-primary">Article</span>
          </div>

          <div className="mx-auto max-w-4xl">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full border border-primary/20 bg-primary/10 px-4 py-2 text-xs font-semibold text-primary">
                {blog.category}
              </span>

              <span className="rounded-full border border-border bg-white/[0.03] px-4 py-2 text-xs font-medium text-muted">
                PUBLISHED
              </span>
            </div>

            <h1 className="mt-7 text-3xl font-bold leading-tight tracking-tight sm:text-4xl md:text-5xl">
              {blog.title}
            </h1>

            <p className="mt-6 max-w-3xl text-sm leading-8 text-muted sm:text-base">
              {blog.description}
            </p>

            <div className="mt-8 flex flex-wrap gap-2">
              {blog.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-md border border-border bg-white/[0.03] px-3 py-2 text-xs text-gray-300"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Article Content */}
      <section className="section-padding">
        <div className="container-custom">
          <div className="mx-auto max-w-4xl">
            {/* Article Cover */}
            {blog.coverImage ? (
              <div className="overflow-hidden rounded-2xl border border-border">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={blog.coverImage}
                  alt={blog.title}
                  className="aspect-[16/9] h-auto w-full object-cover"
                />
              </div>
            ) : (
              <div
                className={`relative flex aspect-[16/9] items-center justify-center overflow-hidden rounded-2xl border border-border bg-gradient-to-br ${presentation.gradient}`}
              >
                <div className="absolute inset-0 grid-pattern opacity-40" />

                <div className="relative flex h-32 w-32 items-center justify-center rounded-3xl border border-white/15 bg-white/5 shadow-2xl backdrop-blur-xl sm:h-40 sm:w-40">
                  <span className="gradient-text text-5xl font-bold sm:text-6xl">
                    {presentation.initials}
                  </span>
                </div>

                <span className="absolute bottom-6 right-6 font-mono text-sm text-white/40">
                  / {presentation.number}
                </span>
              </div>
            )}

            {/* Render Article Blocks */}
            <div className="mt-10">
              <BlogContent content={blog.content ?? []} />
            </div>

            {/* Back to Blog */}
            <div className="mt-10">
              <Link
                href="/blog"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-violet-600 px-6 py-3 text-sm font-semibold text-white transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-purple-500/20"
              >
                <span aria-hidden="true">←</span>
                Back to Blog
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
