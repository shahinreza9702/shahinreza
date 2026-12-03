
import type { BlogContentBlock } from "@/lib/blogs";

interface BlogContentProps {
  content: BlogContentBlock[];
}

export default function BlogContent({
  content,
}: BlogContentProps) {
  if (content.length === 0) {
    return (
      <div className="glass-panel rounded-2xl p-8 text-center sm:p-12">
        <h2 className="text-2xl font-bold">
          Article Content Coming Soon
        </h2>

        <p className="mt-4 text-sm leading-7 text-muted">
          The content of this article has not been added yet.
        </p>
      </div>
    );
  }

  return (
    <article className="glass-panel rounded-2xl p-6 sm:p-10 lg:p-12">
      <div className="space-y-8">
        {content.map((block, index) => {
          switch (block.type) {
            case "paragraph": {
              if (!block.text) return null;

              return (
                <p
                  key={index}
                  className="text-sm leading-8 text-muted sm:text-base"
                >
                  {block.text}
                </p>
              );
            }

            case "heading": {
              if (!block.text) return null;

              if (block.headingLevel === 3) {
                return (
                  <h3
                    key={index}
                    className="text-xl font-bold leading-snug sm:text-2xl"
                  >
                    {block.text}
                  </h3>
                );
              }

              return (
                <h2
                  key={index}
                  className="text-2xl font-bold leading-snug sm:text-3xl"
                >
                  {block.text}
                </h2>
              );
            }

            case "image": {
              if (!block.url) return null;

              return (
                <figure key={index} className="space-y-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={block.url}
                    alt={block.alt || "Article image"}
                    loading="lazy"
                    className="h-auto w-full rounded-xl border border-border object-cover"
                  />

                  {block.caption && (
                    <figcaption className="text-center text-xs leading-6 text-muted">
                      {block.caption}
                    </figcaption>
                  )}
                </figure>
              );
            }

            case "list": {
              if (!block.items?.length) return null;

              const ListTag =
                block.listStyle === "ordered" ? "ol" : "ul";

              return (
                <ListTag
                  key={index}
                  className={`space-y-3 pl-6 text-sm leading-8 text-muted sm:text-base ${
                    block.listStyle === "ordered"
                      ? "list-decimal"
                      : "list-disc"
                  }`}
                >
                  {block.items.map((item, itemIndex) => (
                    <li key={itemIndex}>{item}</li>
                  ))}
                </ListTag>
              );
            }

            case "quote": {
              if (!block.text) return null;

              return (
                <blockquote
                  key={index}
                  className="rounded-r-xl border-l-4 border-primary bg-primary/5 px-6 py-5 text-base leading-8 text-gray-300 sm:text-lg"
                >
                  {block.text}
                </blockquote>
              );
            }

            case "code": {
              if (!block.text) return null;

              return (
                <div
                  key={index}
                  className="overflow-hidden rounded-xl border border-border bg-black/30"
                >
                  {block.language && (
                    <div className="border-b border-border px-5 py-3 text-xs font-semibold uppercase tracking-wider text-primary">
                      {block.language}
                    </div>
                  )}

                  <pre className="overflow-x-auto p-5 text-sm leading-7 text-gray-300">
                    <code>{block.text}</code>
                  </pre>
                </div>
              );
            }

            default:
              return null;
          }
        })}
      </div>
    </article>
  );
}
