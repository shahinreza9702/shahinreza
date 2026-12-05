
"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ApiRequestError, apiRequest, apiUpload } from "@/lib/api";

export type ContentBlock =
  | { type: "paragraph"; text: string }
  | { type: "heading"; text: string; headingLevel: 2 | 3 }
  | { type: "image"; url: string; alt: string; caption?: string }
  | { type: "list"; listStyle: "ordered" | "unordered"; items: string[] }
  | { type: "quote"; text: string }
  | { type: "code"; text: string; language?: string };

interface BlogPayload {
  title: string;
  slug: string;
  category: string;
  description: string;
  content: ContentBlock[];
  coverImage?: string;
  tags: string[];
  status: "draft" | "published";
  seo: {
    title?: string;
    description?: string;
    image?: string;
  };
}

interface CreateBlogResponse {
  success: boolean;
  message: string;
  data: { _id: string };
}

interface ImageUploadResponse {
  success: boolean;
  message: string;
  data: {
    url: string;
    displayUrl: string;
  };
}

export interface BlogFormData {
  _id: string;
  title: string;
  slug: string;
  category: string;
  description: string;
  content: ContentBlock[];
  coverImage?: string;
  tags: string[];
  status: "draft" | "published";
  seo?: {
    title?: string;
    description?: string;
    image?: string;
  };
}

interface BlogFormProps {
  mode: "create" | "edit";
  initialBlog?: BlogFormData;
}

type UploadTarget = "cover" | "seo" | `content-${number}`;

const inputClass =
  "w-full rounded-lg border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted focus:border-primary";

const labelClass = "mb-2 block text-sm font-medium";

const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const MAX_IMAGE_SIZE = 10 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
];

export default function BlogForm({
  mode,
  initialBlog,
}: BlogFormProps) {
  const router = useRouter();

  const [title, setTitle] = useState(initialBlog?.title ?? "");
  const [slug, setSlug] = useState(initialBlog?.slug ?? "");
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(
    mode === "edit",
  );
  const [category, setCategory] = useState(initialBlog?.category ?? "");
  const [description, setDescription] = useState(
    initialBlog?.description ?? "",
  );
  const [coverImage, setCoverImage] = useState(
    initialBlog?.coverImage ?? "",
  );
  const [tags, setTags] = useState(
    initialBlog?.tags.join(", ") ?? "",
  );
  const [content, setContent] = useState<ContentBlock[]>(
    initialBlog?.content ?? [],
  );

  const [seoTitle, setSeoTitle] = useState(
    initialBlog?.seo?.title ?? "",
  );
  const [seoDescription, setSeoDescription] = useState(
    initialBlog?.seo?.description ?? "",
  );
  const [seoImage, setSeoImage] = useState(
    initialBlog?.seo?.image ?? "",
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Separate image upload states
  const [uploadTarget, setUploadTarget] =
    useState<UploadTarget | null>(null);

  const [coverUploadError, setCoverUploadError] = useState("");
  const [seoUploadError, setSeoUploadError] = useState("");
  const [contentUploadError, setContentUploadError] = useState("");

  const isUploading = uploadTarget !== null;

  const updateBlock = (
    index: number,
    updated: ContentBlock,
  ) => {
    setContent((current) =>
      current.map((block, i) => (i === index ? updated : block)),
    );
  };

  const addBlock = (type: ContentBlock["type"]) => {
    const defaults: Record<ContentBlock["type"], ContentBlock> = {
      paragraph: { type: "paragraph", text: "" },
      heading: { type: "heading", text: "", headingLevel: 2 },
      image: { type: "image", url: "", alt: "", caption: "" },
      list: { type: "list", listStyle: "unordered", items: [""] },
      quote: { type: "quote", text: "" },
      code: { type: "code", text: "", language: "" },
    };

    setContent((current) => [...current, defaults[type]]);
  };

  const removeBlock = (index: number) => {
    setContent((current) =>
      current.filter((_, i) => i !== index),
    );
  };

  // Shared ImgBB upload handler
  const uploadImage = async (
    file: File,
    target: UploadTarget,
    onSuccess: (url: string) => void,
    onError: (message: string) => void,
  ) => {
    onError("");

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      onError(
        "Only JPEG, PNG, WebP and GIF images are allowed.",
      );
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      onError("Image size must not exceed 10 MB.");
      return;
    }

    const formData = new FormData();
    formData.append("image", file);

    try {
      setUploadTarget(target);

      const response = await apiUpload<ImageUploadResponse>(
        "/admin/uploads/image",
        formData,
      );

      if (!response.data?.url) {
        throw new Error("Image upload did not return a valid URL.");
      }

      onSuccess(response.data.url);
    } catch (err) {
      onError(
        err instanceof ApiRequestError
          ? err.message
          : err instanceof Error
            ? err.message
            : "Image upload failed. Please try again.",
      );
    } finally {
      setUploadTarget(null);
    }
  };

  const handleCoverImageUpload = (file: File) => {
    void uploadImage(
      file,
      "cover",
      setCoverImage,
      setCoverUploadError,
    );
  };

  const handleSeoImageUpload = (file: File) => {
    void uploadImage(
      file,
      "seo",
      setSeoImage,
      setSeoUploadError,
    );
  };

  const handleContentImageUpload = (
    index: number,
    file: File,
  ) => {
    void uploadImage(
      file,
      `content-${index}`,
      (url) => {
        setContent((current) =>
          current.map((block, i) =>
            i === index && block.type === "image"
              ? { ...block, url }
              : block,
          ),
        );
      },
      setContentUploadError,
    );
  };

  const handleSubmit = async (
    status: "draft" | "published",
  ) => {
    setError("");
    setSuccess("");

    if (isUploading) {
      setError("Please wait until the image upload is complete.");
      return;
    }

    if (
      !title.trim() ||
      !slug.trim() ||
      !category.trim() ||
      !description.trim()
    ) {
      setError("Please complete all required fields.");
      return;
    }

    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      setError(
        "Slug must contain lowercase letters, numbers and hyphens only.",
      );
      return;
    }

    if (
      content.some((block) => {
        if (
          block.type === "paragraph" ||
          block.type === "heading" ||
          block.type === "quote"
        ) {
          return !block.text.trim();
        }

        if (block.type === "image") {
          return !block.url.trim() || !block.alt.trim();
        }

        if (block.type === "list") {
          return (
            block.items.length === 0 ||
            block.items.some((item) => !item.trim())
          );
        }

        return false;
      })
    ) {
      setError(
        "Please complete or remove every empty content block.",
      );
      return;
    }

    const payload: BlogPayload = {
      title: title.trim(),
      slug: slug.trim(),
      category: category.trim(),
      description: description.trim(),
      content: content.map((block) => {
        if (block.type === "list") {
          return {
            ...block,
            items: block.items.map((item) => item.trim()),
          };
        }

        return block;
      }),
      tags: tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
      status,
      seo: {
        ...(seoTitle.trim() && { title: seoTitle.trim() }),
        ...(seoDescription.trim() && {
          description: seoDescription.trim(),
        }),
        ...(seoImage.trim() && { image: seoImage.trim() }),
      },
      ...(coverImage.trim() && {
        coverImage: coverImage.trim(),
      }),
    };

    try {
      setLoading(true);

      const endpoint =
        mode === "edit"
          ? `/admin/blogs/${initialBlog?._id}`
          : "/admin/blogs";

      const response = await apiRequest<CreateBlogResponse>(
        endpoint,
        {
          method: mode === "edit" ? "PATCH" : "POST",
          body: JSON.stringify(payload),
        },
      );

      setSuccess(
        response.message ||
          (mode === "edit"
            ? "Blog updated successfully."
            : "Blog created successfully."),
      );

      router.push("/admin/blogs");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof ApiRequestError
          ? err.message
          : err instanceof Error
            ? err.message
            : mode === "edit"
              ? "Unable to update blog."
              : "Unable to create blog.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <section>
        <Link
          href="/admin/blogs"
          className="text-sm text-muted transition-colors hover:text-primary"
        >
          ← Back to Blogs
        </Link>

        <p className="mt-6 text-sm font-medium text-primary">
          CONTENT MANAGEMENT
        </p>

        <h1 className="text-2xl font-bold">
          {mode === "edit" ? "Edit Blog" : "Create New Blog"}
        </h1>

        <p className="mt-1 text-sm text-muted">
          {mode === "edit"
            ? "Update your article details and content."
            : "Write and publish a new article."}
        </p>
      </section>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400"
        >
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-400"
        >
          {success}
        </div>
      )}

      <form
        onSubmit={(event) => event.preventDefault()}
        className="space-y-7"
      >
        {/* Basic Information */}
        <section className="space-y-5 rounded-2xl border border-border bg-surface p-6">
          <div>
            <h2 className="text-lg font-semibold">
              Basic Information
            </h2>
            <p className="mt-1 text-sm text-muted">
              Add the main details of your article.
            </p>
          </div>

          <div>
            <label className={labelClass}>Blog Title *</label>
            <input
              value={title}
              onChange={(event) => {
                const value = event.target.value;
                setTitle(value);

                if (!slugManuallyEdited) {
                  setSlug(slugify(value));
                }
              }}
              maxLength={160}
              required
              placeholder="Enter blog title"
              className={inputClass}
            />
            <p className="mt-1 text-right text-xs text-muted">
              {title.length}/160
            </p>
          </div>

          <div>
            <label className={labelClass}>Slug *</label>
            <input
              value={slug}
              onChange={(event) => {
                setSlugManuallyEdited(true);
                setSlug(slugify(event.target.value));
              }}
              maxLength={160}
              required
              placeholder="blog-url-slug"
              className={inputClass}
            />
            <p className="mt-1 text-xs text-muted">
              URL: /blog/{slug || "your-blog-slug"}
            </p>
          </div>

          <div>
            <label className={labelClass}>Category *</label>
            <input
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              maxLength={80}
              required
              placeholder="e.g. Web Development"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Description *</label>
            <textarea
              value={description}
              onChange={(event) =>
                setDescription(event.target.value)
              }
              maxLength={320}
              minLength={10}
              required
              rows={4}
              placeholder="Write a short description..."
              className={inputClass}
            />
            <p className="mt-1 text-right text-xs text-muted">
              {description.length}/320
            </p>
          </div>

          {/* Cover Image */}
          <div className="space-y-3 border-t border-border pt-5">
            <div>
              <label className={labelClass}>Cover Image</label>
              <p className="text-xs text-muted">
                Main image displayed on your blog article and listing.
                JPEG, PNG, WebP or GIF. Maximum 10 MB.
              </p>
            </div>

            <label
              className={`inline-flex cursor-pointer items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-hover ${
                isUploading ? "pointer-events-none opacity-50" : ""
              }`}
            >
              {uploadTarget === "cover"
                ? "Uploading..."
                : "Upload Cover Image"}

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                disabled={isUploading}
                className="sr-only"
                onChange={(event) => {
                  const file = event.target.files?.[0];

                  if (file) {
                    handleCoverImageUpload(file);
                  }

                  event.target.value = "";
                }}
              />
            </label>

            {uploadTarget === "cover" && (
              <p
                role="status"
                className="flex items-center gap-2 text-sm text-primary"
              >
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary/30 border-t-primary" />
                Uploading cover image to ImgBB...
              </p>
            )}

            {coverUploadError && (
              <p role="alert" className="text-sm text-red-400">
                {coverUploadError}
              </p>
            )}

            {coverImage && (
              <div className="space-y-2">
                <p className="text-xs font-medium text-muted">
                  Cover Image Preview
                </p>

                <div className="overflow-hidden rounded-lg border border-border bg-background">
                  <Image
                    src={coverImage}
                    alt="Blog cover preview"
                    width={1200}
                    height={675}
                    unoptimized
                    className="max-h-72 w-full object-contain"
                  />
                </div>
              </div>
            )}

            <input
              type="url"
              value={coverImage}
              onChange={(event) => setCoverImage(event.target.value)}
              placeholder="Cover image URL (or upload above)"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Tags</label>
            <input
              value={tags}
              onChange={(event) => setTags(event.target.value)}
              placeholder="React, Next.js, JavaScript"
              className={inputClass}
            />
            <p className="mt-1 text-xs text-muted">
              Separate tags with commas.
            </p>
          </div>
        </section>

        {/* Content Editor */}
        <section className="space-y-5 rounded-2xl border border-border bg-surface p-6">
          <div>
            <h2 className="text-lg font-semibold">Blog Content</h2>
            <p className="mt-1 text-sm text-muted">
              Build your article using different content blocks.
            </p>
          </div>

          <div className="sticky top-4 z-30 -mx-6 border-y border-border bg-surface/95 px-6 py-4 shadow-lg shadow-black/5 backdrop-blur-xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-2 text-xs font-semibold uppercase tracking-wider text-muted">
                Add Block
              </span>

              {(
                [
                  "paragraph",
                  "heading",
                  "image",
                  "list",
                  "quote",
                  "code",
                ] as const
              ).map((type) => (
                <button
                  key={type}
                  type="button"
                  disabled={isUploading}
                  onClick={() => addBlock(type)}
                  className="rounded-lg border border-border bg-background px-3 py-2 text-xs font-medium capitalize text-muted transition-colors hover:border-primary hover:bg-primary/10 hover:text-primary disabled:cursor-not-allowed disabled:opacity-50"
                >
                  + {type}
                </button>
              ))}
            </div>
          </div>

          {content.length === 0 && (
            <div className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted">
              No content blocks yet. Add your first block above.
            </div>
          )}

          <div className="space-y-4">
            {content.map((block, index) => (
              <article
                key={index}
                className="space-y-4 rounded-xl border border-border bg-background p-4"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold capitalize">
                    {index + 1}. {block.type}
                  </h3>

                  <button
                    type="button"
                    disabled={isUploading}
                    onClick={() => removeBlock(index)}
                    className="text-xs font-medium text-red-400 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Remove
                  </button>
                </div>

                {(block.type === "paragraph" ||
                  block.type === "quote" ||
                  block.type === "code") && (
                  <>
                    <textarea
                      rows={block.type === "code" ? 6 : 4}
                      value={block.text}
                      onChange={(event) =>
                        updateBlock(index, {
                          ...block,
                          text: event.target.value,
                        })
                      }
                      placeholder={`Write ${block.type} content...`}
                      className={inputClass}
                    />

                    {block.type === "code" && (
                      <input
                        value={block.language || ""}
                        onChange={(event) =>
                          updateBlock(index, {
                            ...block,
                            language: event.target.value,
                          })
                        }
                        placeholder="Language (e.g. typescript)"
                        className={inputClass}
                      />
                    )}
                  </>
                )}

                {block.type === "heading" && (
                  <>
                    <select
                      value={block.headingLevel}
                      onChange={(event) =>
                        updateBlock(index, {
                          ...block,
                          headingLevel: Number(
                            event.target.value,
                          ) as 2 | 3,
                        })
                      }
                      className={inputClass}
                    >
                      <option value={2}>Heading 2</option>
                      <option value={3}>Heading 3</option>
                    </select>

                    <input
                      value={block.text}
                      onChange={(event) =>
                        updateBlock(index, {
                          ...block,
                          text: event.target.value,
                        })
                      }
                      placeholder="Enter heading"
                      className={inputClass}
                    />
                  </>
                )}

                {block.type === "image" && (
                  <>
                    <div className="space-y-3 rounded-lg border border-border bg-surface p-4">
                      <div>
                        <h4 className="text-sm font-semibold">
                          Upload Content Image
                        </h4>
                        <p className="mt-1 text-xs text-muted">
                          JPEG, PNG, WebP or GIF. Maximum size 10 MB.
                        </p>
                      </div>

                      <label
                        className={`inline-flex cursor-pointer items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-hover ${
                          isUploading
                            ? "pointer-events-none opacity-50"
                            : ""
                        }`}
                      >
                        {uploadTarget === `content-${index}`
                          ? "Uploading..."
                          : "Choose Image"}

                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/gif"
                          disabled={isUploading}
                          className="sr-only"
                          onChange={(event) => {
                            const file = event.target.files?.[0];

                            if (file) {
                              handleContentImageUpload(index, file);
                            }

                            event.target.value = "";
                          }}
                        />
                      </label>

                      {uploadTarget === `content-${index}` && (
                        <div
                          role="status"
                          className="flex items-center gap-2 text-sm text-primary"
                        >
                          <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary/30 border-t-primary" />
                          Uploading image to ImgBB...
                        </div>
                      )}

                      {contentUploadError && (
                        <p
                          role="alert"
                          className="text-sm text-red-400"
                        >
                          {contentUploadError}
                        </p>
                      )}
                    </div>

                    {block.url && (
                      <div className="space-y-2">
                        <p className="text-xs font-medium text-muted">
                          Image Preview
                        </p>

                        <div className="overflow-hidden rounded-lg border border-border bg-surface">
                          <Image
                            src={block.url}
                            alt={block.alt || "Blog image preview"}
                            width={1200}
                            height={800}
                            unoptimized
                            className="max-h-80 w-full object-contain"
                          />
                        </div>
                      </div>
                    )}

                    <div>
                      <label className={labelClass}>
                        Image URL
                      </label>
                      <input
                        type="url"
                        value={block.url}
                        onChange={(event) =>
                          updateBlock(index, {
                            ...block,
                            url: event.target.value,
                          })
                        }
                        placeholder="Image URL (or upload an image above)"
                        className={inputClass}
                      />
                    </div>

                    <input
                      value={block.alt}
                      onChange={(event) =>
                        updateBlock(index, {
                          ...block,
                          alt: event.target.value,
                        })
                      }
                      placeholder="Image alt text"
                      className={inputClass}
                    />

                    <input
                      value={block.caption || ""}
                      onChange={(event) =>
                        updateBlock(index, {
                          ...block,
                          caption: event.target.value,
                        })
                      }
                      placeholder="Image caption (optional)"
                      className={inputClass}
                    />
                  </>
                )}

                {block.type === "list" && (
                  <>
                    <select
                      value={block.listStyle}
                      onChange={(event) =>
                        updateBlock(index, {
                          ...block,
                          listStyle: event.target.value as
                            | "ordered"
                            | "unordered",
                        })
                      }
                      className={inputClass}
                    >
                      <option value="unordered">
                        Unordered List
                      </option>
                      <option value="ordered">
                        Ordered List
                      </option>
                    </select>

                    {block.items.map((item, itemIndex) => (
                      <div
                        key={itemIndex}
                        className="flex gap-2"
                      >
                        <input
                          value={item}
                          onChange={(event) =>
                            updateBlock(index, {
                              ...block,
                              items: block.items.map(
                                (value, i) =>
                                  i === itemIndex
                                    ? event.target.value
                                    : value,
                              ),
                            })
                          }
                          placeholder={`List item ${itemIndex + 1}`}
                          className={inputClass}
                        />

                        <button
                          type="button"
                          disabled={block.items.length === 1}
                          onClick={() =>
                            updateBlock(index, {
                              ...block,
                              items: block.items.filter(
                                (_, i) => i !== itemIndex,
                              ),
                            })
                          }
                          className="px-2 text-red-400 disabled:opacity-30"
                        >
                          ×
                        </button>
                      </div>
                    ))}

                    <button
                      type="button"
                      onClick={() =>
                        updateBlock(index, {
                          ...block,
                          items: [...block.items, ""],
                        })
                      }
                      className="text-xs font-semibold text-primary hover:text-white"
                    >
                      + Add List Item
                    </button>
                  </>
                )}
              </article>
            ))}
          </div>
        </section>

        {/* SEO Settings */}
        <section className="space-y-5 rounded-2xl border border-border bg-surface p-6">
          <div>
            <h2 className="text-lg font-semibold">SEO Settings</h2>
            <p className="mt-1 text-sm text-muted">
              Optional metadata for search engines and social sharing.
            </p>
          </div>

          <div>
            <label className={labelClass}>SEO Title</label>
            <input
              value={seoTitle}
              onChange={(event) =>
                setSeoTitle(event.target.value)
              }
              maxLength={160}
              placeholder="SEO title"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>SEO Description</label>
            <textarea
              value={seoDescription}
              onChange={(event) =>
                setSeoDescription(event.target.value)
              }
              maxLength={320}
              rows={3}
              placeholder="SEO description"
              className={inputClass}
            />
          </div>

          {/* SEO Image */}
          <div className="space-y-3 border-t border-border pt-5">
            <div>
              <label className={labelClass}>SEO Image</label>
              <p className="text-xs text-muted">
                Image used when sharing this article on social media.
                If empty, the Cover Image will be used automatically.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <label
                className={`inline-flex cursor-pointer items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-hover ${
                  isUploading ? "pointer-events-none opacity-50" : ""
                }`}
              >
                {uploadTarget === "seo"
                  ? "Uploading..."
                  : "Upload SEO Image"}

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  disabled={isUploading}
                  className="sr-only"
                  onChange={(event) => {
                    const file = event.target.files?.[0];

                    if (file) {
                      handleSeoImageUpload(file);
                    }

                    event.target.value = "";
                  }}
                />
              </label>

              <button
                type="button"
                disabled={!coverImage.trim() || isUploading}
                onClick={() => {
                  setSeoImage(coverImage.trim());
                  setSeoUploadError("");
                }}
                className="rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-muted transition-colors hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
              >
                Use Cover Image
              </button>
            </div>

            {uploadTarget === "seo" && (
              <p
                role="status"
                className="flex items-center gap-2 text-sm text-primary"
              >
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary/30 border-t-primary" />
                Uploading SEO image to ImgBB...
              </p>
            )}

            {seoUploadError && (
              <p role="alert" className="text-sm text-red-400">
                {seoUploadError}
              </p>
            )}

            {seoImage && (
              <div className="space-y-2">
                <p className="text-xs font-medium text-muted">
                  SEO Image Preview
                </p>

                <div className="overflow-hidden rounded-lg border border-border bg-background">
                  <Image
                    src={seoImage}
                    alt="SEO image preview"
                    width={1200}
                    height={630}
                    unoptimized
                    className="max-h-72 w-full object-contain"
                  />
                </div>
              </div>
            )}

            <input
              type="url"
              value={seoImage}
              onChange={(event) => setSeoImage(event.target.value)}
              placeholder="SEO image URL (or upload an image above)"
              className={inputClass}
            />

            <p className="text-xs text-muted">
              Current fallback: SEO Image → Cover Image → Default Open
              Graph Image.
            </p>
          </div>
        </section>

        {/* Actions */}
        <div className="flex flex-col-reverse justify-end gap-3 border-t border-border pt-6 sm:flex-row">
          <Link
            href="/admin/blogs"
            className="rounded-lg border border-border px-5 py-3 text-center text-sm font-semibold text-muted transition-colors hover:bg-surface"
          >
            Cancel
          </Link>

          <button
            type="button"
            disabled={loading || isUploading}
            onClick={() => void handleSubmit("draft")}
            className="rounded-lg border border-border px-5 py-3 text-sm font-semibold transition-colors hover:bg-surface disabled:opacity-50"
          >
            {loading
              ? "Saving..."
              : mode === "edit"
                ? "Update as Draft"
                : "Save as Draft"}
          </button>

          <button
            type="button"
            disabled={loading || isUploading}
            onClick={() => void handleSubmit("published")}
            className="rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-hover disabled:opacity-50"
          >
            {loading
              ? "Processing..."
              : mode === "edit"
                ? "Update & Publish"
                : "Publish Blog"}
          </button>
        </div>
      </form>
    </div>
  );
}
