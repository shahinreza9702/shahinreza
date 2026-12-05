
import Image from "next/image";
import Link from "next/link";
import {
  getBlogs,
  getBlogPresentation,
} from "@/lib/blogs";

export default async function BlogSection() {
  let articles: Awaited<ReturnType<typeof getBlogs>> = [];
  let hasError = false;

  try {
    articles = await getBlogs();
  } catch {
    hasError = true;
  }

  const latestArticles = articles.slice(0, 3);

  return (
    <section id="blog" className="section-padding">
      <div className="container-custom">
        <div className="mb-12 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.25em] text-primary">
              My Blog
            </p>

            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">
              Latest <span className="gradient-text">Articles</span>
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-7 text-muted sm:text-base">
              Thoughts, insights, and experiences about web development,
              technology, and continuous learning.
            </p>
          </div>

          {!hasError && latestArticles.length > 0 && (
            <span className="w-fit rounded-full border border-primary/20 bg-primary/10 px-4 py-2 text-xs font-medium text-primary">
              {articles.length} Published Articles
            </span>
          )}
        </div>

        {hasError ? (
          <div className="glass-panel rounded-2xl border border-border p-10 text-center">
            <h3 className="text-xl font-bold">
              Unable to Load Articles
            </h3>

            <p className="mt-3 text-sm leading-7 text-muted">
              Articles could not be loaded right now. Please try again later.
            </p>
          </div>
        ) : latestArticles.length === 0 ? (
          <div className="glass-panel rounded-2xl border border-border p-10 text-center">
            <h3 className="text-xl font-bold">
              Articles Coming Soon
            </h3>

            <p className="mt-3 text-sm leading-7 text-muted">
              New articles will appear here once they are published.
            </p>
          </div>
        ) : (
          <>
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {latestArticles.map((article, index) => {
                const presentation = getBlogPresentation(article, index);

                return (
                  <article
                    key={article._id}
                    className="glass-panel group overflow-hidden rounded-2xl transition-all duration-300 hover:-translate-y-2 hover:border-primary/40 hover:shadow-xl hover:shadow-purple-500/10"
                  >
                    <div
                      className={`relative aspect-[16/10] overflow-hidden bg-gradient-to-br ${presentation.gradient}`}
                    >
                      {article.coverImage ? (
                        <Image
                          src={article.coverImage}
                          alt={article.title}
                          fill
                          sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="grid-pattern absolute inset-0 opacity-40" />

                          <div className="relative flex h-28 w-28 items-center justify-center rounded-3xl border border-white/15 bg-white/5 shadow-2xl backdrop-blur-xl">
                            <span className="gradient-text text-5xl font-bold">
                              {presentation.initials}
                            </span>
                          </div>
                        </div>
                      )}

                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

                      <span className="absolute left-5 top-5 rounded-full border border-white/10 bg-black/40 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-md">
                        {article.category}
                      </span>

                      <span className="absolute bottom-5 right-5 font-mono text-sm text-white/80">
                        / {presentation.number}
                      </span>
                    </div>

                    <div className="p-5 sm:p-6">
                      <span className="text-xs font-semibold text-primary">
                        PUBLISHED
                      </span>

                      <h3 className="mt-3 text-xl font-bold leading-snug transition-colors group-hover:text-primary">
                        {article.title}
                      </h3>

                      <p className="mt-3 min-h-20 text-sm leading-7 text-muted">
                        {article.description}
                      </p>

                      <div className="mt-5 flex flex-wrap gap-2">
                        {article.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-md border border-border bg-white/[0.03] px-2.5 py-1.5 text-xs text-gray-300"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      <div className="mt-6 border-t border-border pt-5">
                        <Link
                          href={`/blog/${article.slug}`}
                          className="inline-flex items-center gap-2 text-sm font-semibold text-primary transition-all hover:gap-3"
                        >
                          Read Article
                          <span aria-hidden="true">→</span>
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {articles.length > 3 && (
              <div className="mt-10 text-center">
                <Link
                  href="/blog"
                  className="inline-flex items-center gap-2 rounded-xl border border-primary/30 px-6 py-3 text-sm font-semibold text-primary transition-colors hover:bg-primary/10"
                >
                  View All Articles
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
