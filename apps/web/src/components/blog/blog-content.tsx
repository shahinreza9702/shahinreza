
import Image from "next/image";
import type { BlogContentBlock } from "@/lib/blogs";

interface BlogContentProps {
  content: BlogContentBlock[];
}

export default function BlogContent({
  content,
}: BlogContentProps) {
  if (content.length === 0) {
    return null;
  }

  return (
    <div className="space-y-7">
      {content.map((block, index) => {
        switch (block.type) {
          case "paragraph":
            return (
              <p
                key={index}
                className="text-base leading-8 text-muted"
              >
                {block.text}
              </p>
            );

          case "heading":
            return block.headingLevel === 3 ? (
              <h3
                key={index}
                className="text-2xl font-bold tracking-tight"
              >
                {block.text}
              </h3>
            ) : (
              <h2
                key={index}
                className="text-3xl font-bold tracking-tight"
              >
                {block.text}
              </h2>
            );

          case "image":
            return (
              <figure key={index} className="space-y-3">
                {block.url && (
                  <Image
                    src={block.url}
                    alt={block.alt || "Blog image"}
                    width={1200}
                    height={800}
                    unoptimized
                    className="h-auto w-full rounded-2xl border border-border object-cover"
                  />
                )}

                {block.caption && (
                  <figcaption className="text-center text-sm text-muted">
                    {block.caption}
                  </figcaption>
                )}
              </figure>
            );

          case "list":
            return block.listStyle === "ordered" ? (
              <ol
                key={index}
                className="list-decimal space-y-3 pl-6 text-base leading-8 text-muted"
              >
                {block.items?.map((item, itemIndex) => (
                  <li key={itemIndex}>{item}</li>
                ))}
              </ol>
            ) : (
              <ul
                key={index}
                className="list-disc space-y-3 pl-6 text-base leading-8 text-muted"
              >
                {block.items?.map((item, itemIndex) => (
                  <li key={itemIndex}>{item}</li>
                ))}
              </ul>
            );

          case "quote":
            return (
              <blockquote
                key={index}
                className="rounded-r-xl border-l-4 border-primary bg-primary/5 px-6 py-5 text-lg italic leading-8 text-muted"
              >
                {block.text}
              </blockquote>
            );

          case "code":
            return (
              <div key={index} className="overflow-hidden rounded-xl border border-border">
                {block.language && (
                  <div className="border-b border-border bg-white/5 px-4 py-2 text-xs text-muted">
                    {block.language}
                  </div>
                )}

                <pre className="overflow-x-auto p-5 text-sm leading-7">
                  <code>{block.text}</code>
                </pre>
              </div>
            );

          default:
            return null;
        }
      })}
    </div>
  );
}
