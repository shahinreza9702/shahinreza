
"use client";

import Image from "next/image";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ApiRequestError, apiRequest, apiUpload } from "@/lib/api";

type ProjectStatus = "draft" | "published";
type UploadTarget = "gallery" | "social" | "seo";

interface ProjectImage {
    url: string;
    alt: string;
    caption?: string;
}

interface ProjectSeo {
    title?: string;
    description?: string;
    image?: string;
}

interface Project {
    _id: string;
    name: string;
    slug: string;
    category: string;
    filterCategory: "Web App" | "Website" | "E-commerce" | "Blog";
    description: string;
    overview: string;
    focus: string;
    features: string[];
    technologies: string[];
    images: ProjectImage[];
    socialImage?: string;
    liveUrl?: string;
    githubUrl?: string;
    displayStatus: string;
    status: ProjectStatus;
    isFeatured: boolean;
    sortOrder: number;
    seo?: ProjectSeo;
}

interface ProjectFormProps {
    mode: "create" | "edit";
    initialProject?: Project;
}

interface ProjectFormData {
    name: string;
    slug: string;
    category: string;
    filterCategory: Project["filterCategory"];
    description: string;
    overview: string;
    focus: string;
    features: string[];
    technologies: string[];
    images: ProjectImage[];
    socialImage: string;
    liveUrl: string;
    githubUrl: string;
    displayStatus: string;
    status: ProjectStatus;
    isFeatured: boolean;
    sortOrder: number;
    seo: ProjectSeo;
}

interface ApiResponse {
    success: boolean;
    message?: string;
    data: Project;
}

interface ImageUploadResponse {
    success: boolean;
    message: string;
    data: {
        url: string;
        displayUrl: string;
    };
}

const inputClass =
    "mt-2 w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition focus:border-primary";

const labelClass = "text-sm font-medium text-foreground";

const MAX_IMAGE_SIZE = 10 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = [
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
];

const emptyForm: ProjectFormData = {
    name: "",
    slug: "",
    category: "",
    filterCategory: "Website",
    description: "",
    overview: "",
    focus: "",
    features: [],
    technologies: [],
    images: [],
    socialImage: "",
    liveUrl: "",
    githubUrl: "",
    displayStatus: "Personal Project",
    status: "draft",
    isFeatured: false,
    sortOrder: 0,
    seo: {},
};

function createSlug(value: string) {
    return value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
}

function isValidUrl(value: string) {
    if (!value.trim()) return true;

    try {
        const url = new URL(value.trim());
        return url.protocol === "http:" || url.protocol === "https:";
    } catch {
        return false;
    }
}

function getErrorMessage(err: unknown) {
    if (err instanceof ApiRequestError || err instanceof Error) {
        return err.message;
    }

    return "Something went wrong. Please try again.";
}

function getFileAlt(file: File) {
    return file.name
        .replace(/\.[^/.]+$/, "")
        .replace(/[-_]+/g, " ")
        .trim();
}

export default function ProjectForm({
    mode,
    initialProject,
}: ProjectFormProps) {
    const router = useRouter();

    const [form, setForm] = useState<ProjectFormData>(() => {
        if (!initialProject) return { ...emptyForm };

        return {
            name: initialProject.name,
            slug: initialProject.slug,
            category: initialProject.category,
            filterCategory: initialProject.filterCategory,
            description: initialProject.description,
            overview: initialProject.overview,
            focus: initialProject.focus,
            features: initialProject.features ?? [],
            technologies: initialProject.technologies ?? [],
            images: initialProject.images ?? [],
            socialImage: initialProject.socialImage ?? "",
            liveUrl: initialProject.liveUrl ?? "",
            githubUrl: initialProject.githubUrl ?? "",
            displayStatus: initialProject.displayStatus ?? "Personal Project",
            status: initialProject.status,
            isFeatured: initialProject.isFeatured ?? false,
            sortOrder: initialProject.sortOrder ?? 0,
            seo: initialProject.seo ?? {},
        };
    });

    const [initialFormSnapshot] = useState(() => JSON.stringify(form));

    const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
    const [featureInput, setFeatureInput] = useState("");
    const [technologyInput, setTechnologyInput] = useState("");

    const [imageInput, setImageInput] = useState<ProjectImage>({
        url: "",
        alt: "",
        caption: "",
    });

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [isSaving, setIsSaving] = useState(false);

    const [uploadTarget, setUploadTarget] =
        useState<UploadTarget | null>(null);

    const [galleryUploadError, setGalleryUploadError] = useState("");
    const [socialUploadError, setSocialUploadError] = useState("");
    const [seoUploadError, setSeoUploadError] = useState("");

    const isUploading = uploadTarget !== null;

    const hasUnsavedChanges =
        JSON.stringify(form) !== initialFormSnapshot ||
        Boolean(featureInput.trim()) ||
        Boolean(technologyInput.trim()) ||
        Boolean(imageInput.url.trim()) ||
        Boolean(imageInput.alt.trim()) ||
        Boolean(imageInput.caption?.trim());

    function updateField<K extends keyof ProjectFormData>(
        field: K,
        value: ProjectFormData[K],
    ) {
        setForm((current) => ({ ...current, [field]: value }));
    }

    function updateSeo<K extends keyof ProjectSeo>(
        field: K,
        value: ProjectSeo[K],
    ) {
        setForm((current) => ({
            ...current,
            seo: { ...current.seo, [field]: value },
        }));
    }

    function addListItem(
        field: "features" | "technologies",
        value: string,
    ) {
        const cleaned = value.trim();

        if (!cleaned) {
            setError(
                field === "features"
                    ? "Please enter a feature before adding it."
                    : "Please enter a technology before adding it.",
            );
            return;
        }

        const alreadyExists = form[field].some(
            (item) => item.trim().toLowerCase() === cleaned.toLowerCase(),
        );

        if (alreadyExists) {
            setError(
                `This ${field === "features" ? "feature" : "technology"} already exists.`,
            );
            return;
        }

        setError("");

        setForm((current) => ({
            ...current,
            [field]: [...current[field], cleaned],
        }));

        if (field === "features") setFeatureInput("");
        else setTechnologyInput("");
    }

    function removeListItem(
        field: "features" | "technologies",
        index: number,
    ) {
        setForm((current) => ({
            ...current,
            [field]: current[field].filter((_, i) => i !== index),
        }));
    }

    function updateGalleryImage(
        index: number,
        field: keyof ProjectImage,
        value: string,
    ) {
        setForm((current) => ({
            ...current,
            images: current.images.map((image, i) =>
                i === index ? { ...image, [field]: value } : image,
            ),
        }));
    }

    function addImage() {
        if (!imageInput.url.trim() || !imageInput.alt.trim()) {
            setGalleryUploadError("Image URL and Alt Text are required.");
            return;
        }

        if (!isValidUrl(imageInput.url)) {
            setGalleryUploadError("Please enter a valid image URL.");
            return;
        }

        setGalleryUploadError("");

        setForm((current) => ({
            ...current,
            images: [
                ...current.images,
                {
                    url: imageInput.url.trim(),
                    alt: imageInput.alt.trim(),
                    caption: imageInput.caption?.trim() ?? "",
                },
            ],
        }));

        setImageInput({ url: "", alt: "", caption: "" });
    }

    function removeImage(index: number) {
        setForm((current) => ({
            ...current,
            images: current.images.filter((_, i) => i !== index),
        }));
    }

    function moveImage(index: number, direction: -1 | 1) {
        setForm((current) => {
            const nextIndex = index + direction;

            if (nextIndex < 0 || nextIndex >= current.images.length) {
                return current;
            }

            const images = [...current.images];

            [images[index], images[nextIndex]] = [
                images[nextIndex],
                images[index],
            ];

            return { ...current, images };
        });
    }

    async function uploadImage(file: File): Promise<string> {
        if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
            throw new Error(
                "Only JPEG, PNG, WebP and GIF images are allowed.",
            );
        }

        if (file.size > MAX_IMAGE_SIZE) {
            throw new Error("Image size must not exceed 10 MB.");
        }

        const formData = new FormData();
        formData.append("image", file);

        const response = await apiUpload<ImageUploadResponse>(
            "/admin/uploads/image",
            formData,
        );

        if (!response.data?.url) {
            throw new Error("Image upload did not return a valid URL.");
        }

        return response.data.url;
    }

    async function handleGalleryUpload(files: FileList | null) {
        if (!files?.length || isUploading) return;

        setUploadTarget("gallery");
        setGalleryUploadError("");
        setError("");

        const selectedFiles = Array.from(files);
        const uploadedImages: ProjectImage[] = [];
        const failedFiles: string[] = [];

        for (const file of selectedFiles) {
            try {
                const url = await uploadImage(file);

                uploadedImages.push({
                    url,
                    alt: getFileAlt(file),
                    caption: "",
                });
            } catch (err) {
                failedFiles.push(`${file.name}: ${getErrorMessage(err)}`);
            }
        }

        if (uploadedImages.length > 0) {
            setForm((current) => ({
                ...current,
                images: [...current.images, ...uploadedImages],
            }));
        }

        if (failedFiles.length > 0) {
            setGalleryUploadError(failedFiles.join(" "));
        }

        setUploadTarget(null);
    }

    async function handleSingleImageUpload(
        file: File | undefined,
        target: "social" | "seo",
    ) {
        if (!file || isUploading) return;

        setUploadTarget(target);
        setError("");

        if (target === "social") setSocialUploadError("");
        else setSeoUploadError("");

        try {
            const url = await uploadImage(file);

            if (target === "social") {
                updateField("socialImage", url);
            } else {
                updateSeo("image", url);
            }
        } catch (err) {
            if (target === "social") {
                setSocialUploadError(getErrorMessage(err));
            } else {
                setSeoUploadError(getErrorMessage(err));
            }
        } finally {
            setUploadTarget(null);
        }
    }

    function handleCancel() {
        if (
            hasUnsavedChanges &&
            !window.confirm(
                "You have unsaved changes. Are you sure you want to leave this page?",
            )
        ) {
            return;
        }

        router.push("/admin/projects");
    }

    function validateForm() {
        if (
            !form.name.trim() ||
            !form.slug.trim() ||
            !form.category.trim() ||
            !form.description.trim() ||
            !form.overview.trim() ||
            !form.focus.trim()
        ) {
            return "Please complete all required fields.";
        }

        if (form.name.trim().length < 2) {
            return "Project name must contain at least 2 characters.";
        }

        if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(form.slug.trim())) {
            return "Slug must contain lowercase letters, numbers and hyphens only.";
        }

        if (form.description.trim().length < 10) {
            return "Short description must contain at least 10 characters.";
        }

        if (form.overview.trim().length < 10) {
            return "Overview must contain at least 10 characters.";
        }

        if (form.focus.trim().length < 3) {
            return "Development focus must contain at least 3 characters.";
        }

        if (form.features.some((item) => !item.trim())) {
            return "Please remove empty features.";
        }

        if (form.technologies.some((item) => !item.trim())) {
            return "Please remove empty technologies.";
        }

        if (
            form.sortOrder === null ||
            !Number.isInteger(form.sortOrder) ||
            form.sortOrder < 0
        ) {
            return "Sort Order must be a whole number greater than or equal to 0.";
        }

        if (
            !isValidUrl(form.liveUrl) ||
            !isValidUrl(form.githubUrl) ||
            !isValidUrl(form.socialImage) ||
            !isValidUrl(form.seo.image ?? "")
        ) {
            return "Please enter valid URLs starting with http:// or https://.";
        }

        for (const [index, image] of form.images.entries()) {
            if (!image.url.trim() || !image.alt.trim()) {
                return `Gallery image ${index + 1} needs both an image URL and Alt Text.`;
            }

            if (!isValidUrl(image.url)) {
                return `Gallery image ${index + 1} has an invalid URL.`;
            }
        }

        return "";
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError("");
        setSuccess("");

        if (isUploading) {
            setError("Please wait until all image uploads are complete.");
            return;
        }

        const validationError = validateForm();

        if (validationError) {
            setError(validationError);
            return;
        }

        const submitter = (event.nativeEvent as SubmitEvent)
            .submitter as HTMLButtonElement | null;

        const status: ProjectStatus =
            submitter?.value === "published" ? "published" : "draft";

        const payload = {
            ...form,
            name: form.name.trim(),
            slug: form.slug.trim(),
            category: form.category.trim(),
            description: form.description.trim(),
            overview: form.overview.trim(),
            focus: form.focus.trim(),
            features: form.features.map((item) => item.trim()),
            technologies: form.technologies.map((item) => item.trim()),
            images: form.images.map((image) => ({
                url: image.url.trim(),
                alt: image.alt.trim(),
                caption: image.caption?.trim() || "",
            })),
            status,
            socialImage: form.socialImage.trim() || undefined,
            liveUrl: form.liveUrl.trim() || undefined,
            githubUrl: form.githubUrl.trim() || undefined,
            seo: {
                title: form.seo.title?.trim() || form.name.trim(),
                description:
                    form.seo.description?.trim() ||
                    form.description.trim(),
                image:
                    form.seo.image?.trim() ||
                    form.socialImage.trim() ||
                    undefined,
            },
        };

        setIsSaving(true);

        try {
            const response =
                mode === "create"
                    ? await apiRequest<ApiResponse>("/admin/projects", {
                        method: "POST",
                        body: JSON.stringify(payload),
                    })
                    : await apiRequest<ApiResponse>(
                        `/admin/projects/${initialProject?._id}`,
                        {
                            method: "PATCH",
                            body: JSON.stringify(payload),
                        },
                    );

            if (!response.success) {
                throw new Error(response.message || "Unable to save project.");
            }

            setSuccess(
                response.message ||
                (mode === "create"
                    ? "Project created successfully."
                    : "Project updated successfully."),
            );


            window.setTimeout(() => {
                router.push("/admin/projects");
                router.refresh();
            }, 900);
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setIsSaving(false);
        }
    }

    const effectiveSeoImage =
        form.seo.image?.trim() || form.socialImage.trim();

    return (
        <div className="mx-auto max-w-5xl space-y-8">
            <div>
                <p className="text-sm font-medium text-primary">
                    PROJECT MANAGEMENT
                </p>

                <h1 className="mt-2 text-2xl font-bold">
                    {mode === "create" ? "Create Project" : "Edit Project"}
                </h1>

                <p className="mt-2 text-sm text-muted">
                    Manage project information and portfolio display settings.
                </p>
            </div>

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

            <form onSubmit={handleSubmit} className="space-y-8">
                {/* Basic Information */}
                <section className="space-y-5 rounded-2xl border border-border bg-surface p-6">
                    <div>
                        <h2 className="text-lg font-semibold">
                            Basic Information
                        </h2>
                        <p className="mt-1 text-sm text-muted">
                            Add the project&apos;s main details.
                        </p>
                    </div>

                    <div>
                        <label className={labelClass}>Project Name *</label>
                        <input
                            required
                            minLength={2}
                            maxLength={120}
                            className={inputClass}
                            value={form.name}
                            onChange={(e) => {
                                const name = e.target.value;

                                setForm((current) => ({
                                    ...current,
                                    name,
                                    ...(!slugManuallyEdited
                                        ? { slug: createSlug(name) }
                                        : {}),
                                }));
                            }}
                            placeholder="e.g. Kindora"
                        />
                    </div>

                    <div>
                        <label className={labelClass}>Slug *</label>
                        <input
                            required
                            minLength={3}
                            maxLength={160}
                            pattern="[a-z0-9]+(-[a-z0-9]+)*"
                            className={inputClass}
                            value={form.slug}
                            onChange={(e) => {
                                setSlugManuallyEdited(true);
                                updateField("slug", e.target.value);
                            }}
                            placeholder="kindora"
                        />
                        <p className="mt-2 text-xs text-muted">
                            URL: /projects/{form.slug || "your-project-slug"}
                        </p>
                        <p className="mt-1 text-xs text-muted">
                            Automatically generated from Project Name. Manual
                            edits will be preserved.
                        </p>
                    </div>

                    <div className="grid gap-5 md:grid-cols-2">
                        <div>
                            <label className={labelClass}>Category *</label>
                            <input
                                required
                                minLength={2}
                                maxLength={100}
                                className={inputClass}
                                value={form.category}
                                onChange={(e) =>
                                    updateField("category", e.target.value)
                                }
                                placeholder="e.g. Full Stack Development"
                            />
                        </div>

                        <div>
                            <label className={labelClass}>
                                Filter Category *
                            </label>
                            <select
                                required
                                className={inputClass}
                                value={form.filterCategory}
                                onChange={(e) =>
                                    updateField(
                                        "filterCategory",
                                        e.target.value as Project["filterCategory"],
                                    )
                                }
                            >
                                <option value="Web App">Web App</option>
                                <option value="Website">Website</option>
                                <option value="E-commerce">E-commerce</option>
                                <option value="Blog">Blog</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className={labelClass}>
                            Short Description *
                        </label>
                        <textarea
                            required
                            minLength={10}
                            maxLength={500}
                            rows={3}
                            className={inputClass}
                            value={form.description}
                            onChange={(e) =>
                                updateField("description", e.target.value)
                            }
                            placeholder="A short summary of this project..."
                        />
                        <p className="mt-1 text-right text-xs text-muted">
                            {form.description.length}/500
                        </p>
                    </div>

                    <div>
                        <label className={labelClass}>Display Status</label>
                        <input
                            maxLength={60}
                            className={inputClass}
                            value={form.displayStatus}
                            onChange={(e) =>
                                updateField("displayStatus", e.target.value)
                            }
                            placeholder="Personal Project"
                        />
                    </div>
                </section>

                {/* Project Details */}
                <section className="space-y-5 rounded-2xl border border-border bg-surface p-6">
                    <h2 className="text-lg font-semibold">
                        Project Details
                    </h2>

                    <div>
                        <label className={labelClass}>Overview *</label>
                        <textarea
                            required
                            minLength={10}
                            rows={6}
                            className={inputClass}
                            value={form.overview}
                            onChange={(e) =>
                                updateField("overview", e.target.value)
                            }
                            placeholder="Describe the project in detail..."
                        />
                    </div>

                    <div>
                        <label className={labelClass}>
                            Development Focus *
                        </label>
                        <textarea
                            required
                            minLength={3}
                            rows={4}
                            className={inputClass}
                            value={form.focus}
                            onChange={(e) =>
                                updateField("focus", e.target.value)
                            }
                            placeholder="Explain the main development focus..."
                        />
                    </div>

                    {/* Features */}
                    <div>
                        <label className={labelClass}>Features</label>

                        <div className="mt-2 flex gap-2">
                            <input
                                className={inputClass + " mt-0"}
                                value={featureInput}
                                onChange={(e) => setFeatureInput(e.target.value)}
                                placeholder="Add a feature"
                                onKeyDown={(e) => {
                                    if (e.key === "Enter") {
                                        e.preventDefault();
                                        addListItem("features", featureInput);
                                    }
                                }}
                            />

                            <button
                                type="button"
                                onClick={() =>
                                    addListItem("features", featureInput)
                                }
                                className="rounded-xl bg-primary px-5 text-sm font-medium text-white"
                            >
                                Add
                            </button>
                        </div>

                        <ul className="mt-3 space-y-2">
                            {form.features.map((feature, index) => (
                                <li
                                    key={`${feature}-${index}`}
                                    className="flex items-center justify-between gap-3 rounded-lg border border-border px-4 py-3 text-sm"
                                >
                                    <span>{feature}</span>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            removeListItem("features", index)
                                        }
                                        className="shrink-0 text-red-400"
                                    >
                                        Remove
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Technologies */}
                    <div>
                        <label className={labelClass}>Technologies</label>

                        <div className="mt-2 flex gap-2">
                            <input
                                className={inputClass + " mt-0"}
                                value={technologyInput}
                                onChange={(e) =>
                                    setTechnologyInput(e.target.value)
                                }
                                placeholder="e.g. Next.js"
                                onKeyDown={(e) => {
                                    if (e.key === "Enter") {
                                        e.preventDefault();
                                        addListItem(
                                            "technologies",
                                            technologyInput,
                                        );
                                    }
                                }}
                            />

                            <button
                                type="button"
                                onClick={() =>
                                    addListItem(
                                        "technologies",
                                        technologyInput,
                                    )
                                }
                                className="rounded-xl bg-primary px-5 text-sm font-medium text-white"
                            >
                                Add
                            </button>
                        </div>

                        <div className="mt-3 flex flex-wrap gap-2">
                            {form.technologies.map((technology, index) => (
                                <span
                                    key={`${technology}-${index}`}
                                    className="flex items-center gap-2 rounded-full border border-border px-3 py-2 text-sm"
                                >
                                    {technology}
                                    <button
                                        type="button"
                                        onClick={() =>
                                            removeListItem("technologies", index)
                                        }
                                        className="text-red-400"
                                        aria-label={`Remove ${technology}`}
                                    >
                                        ×
                                    </button>
                                </span>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Project Gallery */}
                <section className="space-y-5 rounded-2xl border border-border bg-surface p-6">
                    <div>
                        <h2 className="text-lg font-semibold">
                            Project Gallery
                        </h2>
                        <p className="mt-1 text-sm text-muted">
                            Upload multiple images or add an image URL manually.
                            JPEG, PNG, WebP or GIF. Maximum 10 MB per image.
                        </p>
                    </div>

                    <div className="space-y-3 rounded-xl border border-border bg-background p-4">
                        <label className={labelClass}>
                            Upload Gallery Images
                        </label>

                        <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/gif"
                            multiple
                            disabled={isUploading || isSaving}
                            onChange={(e) => {
                                void handleGalleryUpload(e.target.files);
                                e.target.value = "";
                            }}
                            className="block w-full text-sm text-muted file:mr-4 file:rounded-lg file:border-0 file:bg-primary file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white disabled:opacity-50"
                        />

                        {uploadTarget === "gallery" && (
                            <p
                                role="status"
                                className="flex items-center gap-2 text-sm text-primary"
                            >
                                <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary/30 border-t-primary" />
                                Uploading gallery images to ImgBB...
                            </p>
                        )}

                        {galleryUploadError && (
                            <p role="alert" className="text-sm text-red-400">
                                {galleryUploadError}
                            </p>
                        )}
                    </div>

                    <div className="space-y-3 rounded-xl border border-border p-4">
                        <h3 className="text-sm font-semibold">
                            Add Image Using URL
                        </h3>

                        <div>
                            <label className={labelClass}>Image URL</label>
                            <input
                                type="url"
                                className={inputClass}
                                value={imageInput.url}
                                onChange={(e) =>
                                    setImageInput((current) => ({
                                        ...current,
                                        url: e.target.value,
                                    }))
                                }
                                placeholder="https://example.com/image.jpg"
                            />
                        </div>

                        <div>
                            <label className={labelClass}>Alt Text *</label>
                            <input
                                className={inputClass}
                                value={imageInput.alt}
                                onChange={(e) =>
                                    setImageInput((current) => ({
                                        ...current,
                                        alt: e.target.value,
                                    }))
                                }
                                placeholder="Describe the image"
                            />
                        </div>

                        <div>
                            <label className={labelClass}>
                                Caption (Optional)
                            </label>
                            <input
                                className={inputClass}
                                value={imageInput.caption}
                                onChange={(e) =>
                                    setImageInput((current) => ({
                                        ...current,
                                        caption: e.target.value,
                                    }))
                                }
                                placeholder="Image caption"
                            />
                        </div>

                        <button
                            type="button"
                            onClick={addImage}
                            disabled={
                                !imageInput.url.trim() ||
                                !imageInput.alt.trim() ||
                                isUploading
                            }
                            className="rounded-xl border border-border px-5 py-3 text-sm font-medium disabled:opacity-50"
                        >
                            Add Image
                        </button>
                    </div>

                    {form.images.length > 0 && (
                        <div className="space-y-4">
                            <h3 className="text-sm font-semibold">
                                Gallery Images ({form.images.length})
                            </h3>

                            {form.images.map((image, index) => (
                                <div
                                    key={`${image.url}-${index}`}
                                    className="space-y-4 rounded-xl border border-border p-4"
                                >
                                    <div className="flex flex-col gap-4 sm:flex-row">
                                        <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-border bg-background sm:w-56">
                                            <Image
                                                src={image.url}
                                                alt={image.alt || "Project gallery preview"}
                                                fill
                                                unoptimized
                                                sizes="(max-width: 640px) 100vw, 224px"
                                                className="object-contain"
                                            />
                                        </div>

                                        <div className="min-w-0 flex-1 space-y-3">
                                            <p className="break-all text-xs text-muted">
                                                {image.url}
                                            </p>

                                            <div>
                                                <label className={labelClass}>
                                                    Alt Text *
                                                </label>
                                                <input
                                                    value={image.alt}
                                                    onChange={(e) =>
                                                        updateGalleryImage(
                                                            index,
                                                            "alt",
                                                            e.target.value,
                                                        )
                                                    }
                                                    className={inputClass}
                                                    placeholder="Describe the image"
                                                />
                                            </div>

                                            <div>
                                                <label className={labelClass}>
                                                    Caption
                                                </label>
                                                <input
                                                    value={image.caption ?? ""}
                                                    onChange={(e) =>
                                                        updateGalleryImage(
                                                            index,
                                                            "caption",
                                                            e.target.value,
                                                        )
                                                    }
                                                    className={inputClass}
                                                    placeholder="Optional caption"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
                                        <span className="text-xs text-muted">
                                            Image {index + 1} of {form.images.length}
                                        </span>

                                        <div className="flex flex-wrap gap-2">
                                            <button
                                                type="button"
                                                disabled={index === 0}
                                                onClick={() =>
                                                    moveImage(index, -1)
                                                }
                                                className="rounded-lg border border-border px-3 py-2 text-xs disabled:opacity-30"
                                            >
                                                Move Up
                                            </button>

                                            <button
                                                type="button"
                                                disabled={
                                                    index === form.images.length - 1
                                                }
                                                onClick={() =>
                                                    moveImage(index, 1)
                                                }
                                                className="rounded-lg border border-border px-3 py-2 text-xs disabled:opacity-30"
                                            >
                                                Move Down
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => removeImage(index)}
                                                className="rounded-lg border border-red-500/30 px-3 py-2 text-xs text-red-400"
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {form.images.length === 0 && (
                        <p className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted">
                            No gallery images added yet.
                        </p>
                    )}
                </section>

                {/* Project Links */}
                <section className="space-y-5 rounded-2xl border border-border bg-surface p-6">
                    <h2 className="text-lg font-semibold">Project Links</h2>

                    <div>
                        <label className={labelClass}>
                            Live Project URL
                        </label>
                        <input
                            type="url"
                            className={inputClass}
                            value={form.liveUrl}
                            onChange={(e) =>
                                updateField("liveUrl", e.target.value)
                            }
                            placeholder="https://example.com"
                        />
                    </div>

                    <div>
                        <label className={labelClass}>
                            GitHub Repository URL
                        </label>
                        <input
                            type="url"
                            className={inputClass}
                            value={form.githubUrl}
                            onChange={(e) =>
                                updateField("githubUrl", e.target.value)
                            }
                            placeholder="https://github.com/username/project"
                        />
                    </div>

                    {/* Social Image */}
                    <div className="space-y-3 border-t border-border pt-5">
                        <div>
                            <label className={labelClass}>
                                Social Image
                            </label>
                            <p className="mt-1 text-xs text-muted">
                                Image used for social sharing. You can upload
                                an image or enter a URL.
                            </p>
                        </div>

                        <label className="inline-flex cursor-pointer items-center rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white">
                            {uploadTarget === "social"
                                ? "Uploading..."
                                : "Upload Social Image"}

                            <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp,image/gif"
                                disabled={isUploading || isSaving}
                                className="sr-only"
                                onChange={(e) => {
                                    void handleSingleImageUpload(
                                        e.target.files?.[0],
                                        "social",
                                    );
                                    e.target.value = "";
                                }}
                            />
                        </label>

                        {uploadTarget === "social" && (
                            <p
                                role="status"
                                className="flex items-center gap-2 text-sm text-primary"
                            >
                                <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary/30 border-t-primary" />
                                Uploading social image to ImgBB...
                            </p>
                        )}

                        {socialUploadError && (
                            <p role="alert" className="text-sm text-red-400">
                                {socialUploadError}
                            </p>
                        )}

                        {form.socialImage && (
                            <div className="space-y-2">
                                <p className="text-xs font-medium text-muted">
                                    Social Image Preview
                                </p>
                                <div className="relative aspect-video max-h-72 overflow-hidden rounded-lg border border-border bg-background">
                                    <Image
                                        src={form.socialImage}
                                        alt="Project social image preview"
                                        fill
                                        unoptimized
                                        sizes="(max-width: 768px) 100vw, 768px"
                                        className="object-contain"
                                    />
                                </div>
                                <button
                                    type="button"
                                    onClick={() => updateField("socialImage", "")}
                                    className="text-xs text-red-400"
                                >
                                    Remove Social Image
                                </button>
                            </div>
                        )}

                        <input
                            type="url"
                            className={inputClass}
                            value={form.socialImage}
                            onChange={(e) =>
                                updateField("socialImage", e.target.value)
                            }
                            placeholder="https://example.com/social-image.jpg"
                        />
                    </div>
                </section>

                {/* SEO */}
                <section className="space-y-5 rounded-2xl border border-border bg-surface p-6">
                    <div>
                        <h2 className="text-lg font-semibold">
                            SEO Settings
                        </h2>
                        <p className="mt-1 text-sm text-muted">
                            Empty SEO fields automatically use project
                            information as fallback.
                        </p>
                    </div>

                    <div>
                        <label className={labelClass}>SEO Title</label>
                        <input
                            maxLength={160}
                            className={inputClass}
                            value={form.seo.title ?? ""}
                            onChange={(e) =>
                                updateSeo("title", e.target.value)
                            }
                            placeholder="Project SEO title"
                        />
                        <p className="mt-1 text-right text-xs text-muted">
                            {(form.seo.title ?? "").length}/160
                        </p>
                        <p className="text-xs text-muted">
                            Fallback: {form.name || "Project Name"}
                        </p>
                    </div>

                    <div>
                        <label className={labelClass}>
                            SEO Description
                        </label>
                        <textarea
                            maxLength={320}
                            rows={3}
                            className={inputClass}
                            value={form.seo.description ?? ""}
                            onChange={(e) =>
                                updateSeo("description", e.target.value)
                            }
                            placeholder="Search engine description..."
                        />
                        <p className="mt-1 text-right text-xs text-muted">
                            {(form.seo.description ?? "").length}/320
                        </p>
                        <p className="text-xs text-muted">
                            Fallback: Project Short Description
                        </p>
                    </div>

                    {/* SEO Image */}
                    <div className="space-y-3 border-t border-border pt-5">
                        <div>
                            <label className={labelClass}>SEO Image</label>
                            <p className="mt-1 text-xs text-muted">
                                Image used for SEO and social previews. If empty,
                                the Social Image will be used.
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                            <label className="inline-flex cursor-pointer items-center rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white">
                                {uploadTarget === "seo"
                                    ? "Uploading..."
                                    : "Upload SEO Image"}

                                <input
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp,image/gif"
                                    disabled={isUploading || isSaving}
                                    className="sr-only"
                                    onChange={(e) => {
                                        void handleSingleImageUpload(
                                            e.target.files?.[0],
                                            "seo",
                                        );
                                        e.target.value = "";
                                    }}
                                />
                            </label>

                            <button
                                type="button"
                                disabled={!form.socialImage.trim() || isUploading}
                                onClick={() => {
                                    updateSeo("image", form.socialImage);
                                    setSeoUploadError("");
                                }}
                                className="rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-muted disabled:opacity-40"
                            >
                                Use Social Image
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

                        {effectiveSeoImage && (
                            <div className="space-y-2">
                                <p className="text-xs font-medium text-muted">
                                    SEO Image Preview
                                </p>
                                <div className="relative aspect-video max-h-72 overflow-hidden rounded-lg border border-border bg-background">
                                    <Image
                                        src={effectiveSeoImage}
                                        alt="Project SEO image preview"
                                        fill
                                        unoptimized
                                        sizes="(max-width: 768px) 100vw, 768px"
                                        className="object-contain"
                                    />
                                </div>
                                <p className="text-xs text-muted">
                                    {form.seo.image?.trim()
                                        ? "Using SEO Image"
                                        : "Using Social Image as fallback"}
                                </p>
                            </div>
                        )}

                        <input
                            type="url"
                            className={inputClass}
                            value={form.seo.image ?? ""}
                            onChange={(e) =>
                                updateSeo("image", e.target.value)
                            }
                            placeholder="https://example.com/seo-image.jpg"
                        />

                        {form.seo.image && (
                            <button
                                type="button"
                                onClick={() => updateSeo("image", "")}
                                className="text-xs text-red-400"
                            >
                                Remove SEO Image
                            </button>
                        )}
                    </div>
                </section>

                {/* Publishing Settings */}
                <section className="space-y-5 rounded-2xl border border-border bg-surface p-6">
                    <h2 className="text-lg font-semibold">
                        Publishing Settings
                    </h2>

                    <label className="flex items-center gap-3 text-sm">
                        <input
                            type="checkbox"
                            checked={form.isFeatured}
                            onChange={(e) =>
                                updateField("isFeatured", e.target.checked)
                            }
                            className="h-4 w-4 accent-primary"
                        />
                        Feature this project on the homepage
                    </label>

                    <div>
                        <label className={labelClass}>Sort Order</label>
                        <input
                            type="number"
                            min={0}
                            step={1}
                            required
                            className={inputClass}
                            value={form.sortOrder}
                            onChange={(e) =>
                                updateField(
                                    "sortOrder",
                                    e.target.value === ""
                                        ? ("" as unknown as number)
                                        : Number(e.target.value),
                                )
                            }
                        />
                        <p className="mt-2 text-xs text-muted">
                            Use a whole number greater than or equal to 0.
                            Lower numbers appear earlier.
                        </p>
                    </div>
                </section>

                {/* Actions */}
                <div className="flex flex-col-reverse gap-3 border-t border-border pt-6 sm:flex-row sm:justify-between">
                    <button
                        type="button"
                        onClick={handleCancel}
                        disabled={isSaving || isUploading}
                        className="rounded-xl border border-border px-6 py-3 text-sm font-medium disabled:opacity-50"
                    >
                        Cancel
                    </button>

                    <div className="flex flex-col gap-3 sm:flex-row">
                        <button
                            type="submit"
                            value="draft"
                            disabled={isSaving || isUploading}
                            className="rounded-xl border border-border px-6 py-3 text-sm font-medium disabled:opacity-50"
                        >
                            {isSaving ? "Saving..." : "Save Draft"}
                        </button>

                        <button
                            type="submit"
                            value="published"
                            disabled={isSaving || isUploading}
                            className="rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white disabled:opacity-50"
                        >
                            {isSaving
                                ? "Publishing..."
                                : mode === "create"
                                    ? "Publish Project"
                                    : "Update Project"}
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
}
