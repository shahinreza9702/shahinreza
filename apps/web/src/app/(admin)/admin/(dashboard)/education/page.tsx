
"use client";

import {
    useEffect,
    useMemo,
    useState,
} from "react";

import {
    ApiRequestError,
    apiRequest,
} from "@/lib/api";

interface Education {
    _id: string;
    degree: string;
    institution: string;
    fieldOfStudy: string;
    location: string;
    startDate: string;
    endDate: string | null;
    isCurrent: boolean;
    description: string;
    isVisible: boolean;
    sortOrder: number;
    createdAt: string;
    updatedAt: string;
}

interface EducationResponse {
    success: boolean;
    message: string;
    data: Education[];
}

type EducationForm = {
    degree: string;
    institution: string;
    fieldOfStudy: string;
    location: string;
    startDate: string;
    endDate: string;
    isCurrent: boolean;
    description: string;
    isVisible: boolean;
    sortOrder: number;
};

const initialForm: EducationForm = {
    degree: "",
    institution: "",
    fieldOfStudy: "",
    location: "",
    startDate: "",
    endDate: "",
    isCurrent: false,
    description: "",
    isVisible: true,
    sortOrder: 0,
};

const getErrorMessage = (error: unknown): string => {
    if (error instanceof ApiRequestError) {
        return error.message;
    }

    if (error instanceof Error) {
        return error.message;
    }

    return "Something went wrong. Please try again.";
};

const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-US", {
        month: "short",
        year: "numeric",
    });
};

const toDateInput = (date: string | null) => {
    if (!date) return "";

    return new Date(date).toISOString().slice(0, 10);
};

export default function EducationAdminPage() {
    const [education, setEducation] = useState<Education[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");

    const [modalOpen, setModalOpen] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [form, setForm] = useState<EducationForm>(initialForm);

    const loadEducation = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await apiRequest<EducationResponse>(
                "/admin/education",
                { cache: "no-store" },
            );

            setEducation(response.data ?? []);
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const fetchEducation = async () => {
            try {
                setError("");

                const response = await apiRequest<EducationResponse>(
                    "/admin/education",
                    { cache: "no-store" },
                );

                setEducation(response.data ?? []);
            } catch (err) {
                setError(getErrorMessage(err));
            } finally {
                setLoading(false);
            }
        };

        void fetchEducation();
    }, []);

    const filteredEducation = useMemo(() => {
        const query = search.trim().toLowerCase();

        if (!query) return education;

        return education.filter((item) =>
            [
                item.degree,
                item.institution,
                item.fieldOfStudy,
                item.location,
            ].some((value) => value.toLowerCase().includes(query)),
        );
    }, [education, search]);

    const stats = useMemo(
        () => ({
            total: education.length,
            visible: education.filter((item) => item.isVisible).length,
            hidden: education.filter((item) => !item.isVisible).length,
            current: education.filter((item) => item.isCurrent).length,
        }),
        [education],
    );

    const openCreateModal = () => {
        setEditingId(null);
        setForm(initialForm);
        setError("");
        setModalOpen(true);
    };

    const openEditModal = (item: Education) => {
        setEditingId(item._id);

        setForm({
            degree: item.degree,
            institution: item.institution,
            fieldOfStudy: item.fieldOfStudy,
            location: item.location,
            startDate: toDateInput(item.startDate),
            endDate: toDateInput(item.endDate),
            isCurrent: item.isCurrent,
            description: item.description,
            isVisible: item.isVisible,
            sortOrder: item.sortOrder,
        });

        setError("");
        setModalOpen(true);
    };

    const closeModal = () => {
        if (saving) return;

        setModalOpen(false);
        setEditingId(null);
        setForm(initialForm);
        setError("");
    };

    const updateField = <K extends keyof EducationForm>(
        field: K,
        value: EducationForm[K],
    ) => {
        setForm((previous) => ({
            ...previous,
            [field]: value,
        }));
    };

    const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!form.degree.trim() || !form.institution.trim()) {
            setError("Degree and institution are required.");
            return;
        }

        if (!form.startDate) {
            setError("Please select a start date.");
            return;
        }

        if (
            !form.isCurrent &&
            form.endDate &&
            form.endDate < form.startDate
        ) {
            setError("End date cannot be before start date.");
            return;
        }

        try {
            setSaving(true);
            setError("");

            const payload = {
                ...form,
                endDate: form.isCurrent || !form.endDate
                    ? null
                    : form.endDate,
            };

            if (editingId) {
                await apiRequest(
                    `/admin/education/${editingId}`,
                    {
                        method: "PATCH",
                        body: JSON.stringify(payload),
                    },
                );
            } else {
                await apiRequest("/admin/education", {
                    method: "POST",
                    body: JSON.stringify(payload),
                });
            }

            setModalOpen(false);
            setEditingId(null);
            setForm(initialForm);

            await loadEducation();
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setSaving(false);
        }
    };

    const toggleVisibility = async (item: Education) => {
        try {
            setError("");

            await apiRequest(`/admin/education/${item._id}`, {
                method: "PATCH",
                body: JSON.stringify({
                    isVisible: !item.isVisible,
                }),
            });

            await loadEducation();
        } catch (err) {
            setError(getErrorMessage(err));
        }
    };

    const handleDelete = async (item: Education) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${item.degree}"?`,
        );

        if (!confirmed) return;

        try {
            setError("");

            await apiRequest(`/admin/education/${item._id}`, {
                method: "DELETE",
            });

            await loadEducation();
        } catch (err) {
            setError(getErrorMessage(err));
        }
    };

    return (
        <div className="space-y-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                        Education
                    </h1>

                    <p className="mt-2 text-sm text-muted">
                        Manage your academic qualifications and education history.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={openCreateModal}
                    className="rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90"
                >
                    + Add Education
                </button>
            </div>

            {error && !modalOpen && (
                <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
                    {error}
                </div>
            )}

            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                {[
                    { label: "Total Education", value: stats.total },
                    { label: "Visible", value: stats.visible },
                    { label: "Hidden", value: stats.hidden },
                    { label: "Currently Studying", value: stats.current },
                ].map((stat) => (
                    <div
                        key={stat.label}
                        className="glass-panel rounded-2xl p-5"
                    >
                        <p className="text-sm text-muted">{stat.label}</p>
                        <p className="mt-2 text-2xl font-bold">
                            {stat.value}
                        </p>
                    </div>
                ))}
            </div>

            <div className="glass-panel rounded-2xl p-5">
                <input
                    type="search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search degree, institution, field or location..."
                    className="w-full rounded-xl border border-white/10 bg-background px-4 py-3 text-sm outline-none transition-colors focus:border-primary"
                />
            </div>

            {loading ? (
                <div className="glass-panel rounded-2xl p-10 text-center text-sm text-muted">
                    Loading education records...
                </div>
            ) : filteredEducation.length === 0 ? (
                <div className="glass-panel rounded-2xl p-10 text-center">
                    <h3 className="text-lg font-semibold">
                        No education records found
                    </h3>

                    <p className="mt-2 text-sm text-muted">
                        {search
                            ? "Try a different search term."
                            : "Add your first education record to get started."}
                    </p>
                </div>
            ) : (
                <div className="space-y-4">
                    {filteredEducation.map((item) => (
                        <article
                            key={item._id}
                            className="glass-panel rounded-2xl p-5 sm:p-6"
                        >
                            <div className="flex flex-col justify-between gap-5 sm:flex-row">
                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h3 className="text-lg font-bold">
                                            {item.degree}
                                        </h3>

                                        <span
                                            className={`rounded-full px-3 py-1 text-xs font-medium ${item.isVisible
                                                    ? "bg-green-500/10 text-green-400"
                                                    : "bg-gray-500/10 text-gray-400"
                                                }`}
                                        >
                                            {item.isVisible ? "Visible" : "Hidden"}
                                        </span>

                                        {item.isCurrent && (
                                            <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                                                Currently Studying
                                            </span>
                                        )}
                                    </div>

                                    <p className="mt-2 text-sm font-medium text-gray-300">
                                        {item.institution}
                                    </p>

                                    {item.fieldOfStudy && (
                                        <p className="mt-1 text-sm text-muted">
                                            {item.fieldOfStudy}
                                        </p>
                                    )}

                                    <div className="mt-3 flex flex-wrap gap-2 text-xs text-muted">
                                        <span>
                                            {formatDate(item.startDate)} —{" "}
                                            {item.isCurrent
                                                ? "Present"
                                                : item.endDate
                                                    ? formatDate(item.endDate)
                                                    : "Not specified"}
                                        </span>

                                        {item.location && (
                                            <>
                                                <span>·</span>
                                                <span>{item.location}</span>
                                            </>
                                        )}

                                        <span>·</span>
                                        <span>Order: {item.sortOrder}</span>
                                    </div>

                                    {item.description && (
                                        <p className="mt-3 whitespace-pre-line text-sm leading-7 text-muted">
                                            {item.description}
                                        </p>
                                    )}
                                </div>

                                <div className="flex shrink-0 flex-wrap items-start gap-2">
                                    <button
                                        type="button"
                                        onClick={() => openEditModal(item)}
                                        className="rounded-lg border border-white/10 px-3 py-2 text-xs font-medium transition-colors hover:border-primary hover:text-primary"
                                    >
                                        Edit
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => void toggleVisibility(item)}
                                        className="rounded-lg border border-white/10 px-3 py-2 text-xs font-medium transition-colors hover:border-primary hover:text-primary"
                                    >
                                        {item.isVisible ? "Hide" : "Show"}
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => void handleDelete(item)}
                                        className="rounded-lg border border-red-500/20 px-3 py-2 text-xs font-medium text-red-400 transition-colors hover:bg-red-500/10"
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            )}

            {modalOpen && (
                <div
                    className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            closeModal();
                        }
                    }}
                >
                    <div className="my-8 w-full max-w-2xl rounded-2xl border border-white/10 bg-background p-6 shadow-2xl sm:p-8">
                        <div className="mb-6 flex items-center justify-between gap-4">
                            <div>
                                <h2 className="text-xl font-bold">
                                    {editingId ? "Edit Education" : "Add Education"}
                                </h2>

                                <p className="mt-1 text-sm text-muted">
                                    Enter your education details below.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={closeModal}
                                disabled={saving}
                                className="rounded-lg px-3 py-2 text-muted transition-colors hover:bg-white/5 hover:text-white"
                                aria-label="Close modal"
                            >
                                ✕
                            </button>
                        </div>

                        {error && (
                            <div className="mb-5 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSave} className="space-y-5">
                            <div className="grid gap-5 sm:grid-cols-2">
                                <div>
                                    <label className="mb-2 block text-sm font-medium">
                                        Degree / Qualification *
                                    </label>

                                    <input
                                        required
                                        maxLength={150}
                                        value={form.degree}
                                        onChange={(event) =>
                                            updateField("degree", event.target.value)
                                        }
                                        placeholder="e.g. Higher Secondary Certificate"
                                        className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm outline-none focus:border-primary"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-medium">
                                        Institution *
                                    </label>

                                    <input
                                        required
                                        maxLength={150}
                                        value={form.institution}
                                        onChange={(event) =>
                                            updateField("institution", event.target.value)
                                        }
                                        placeholder="Institution name"
                                        className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm outline-none focus:border-primary"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-medium">
                                        Field of Study
                                    </label>

                                    <input
                                        maxLength={150}
                                        value={form.fieldOfStudy}
                                        onChange={(event) =>
                                            updateField("fieldOfStudy", event.target.value)
                                        }
                                        placeholder="e.g. Science, Business Studies"
                                        className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm outline-none focus:border-primary"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-medium">
                                        Location
                                    </label>

                                    <input
                                        maxLength={150}
                                        value={form.location}
                                        onChange={(event) =>
                                            updateField("location", event.target.value)
                                        }
                                        placeholder="City, Country"
                                        className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm outline-none focus:border-primary"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-medium">
                                        Start Date *
                                    </label>

                                    <input
                                        required
                                        type="date"
                                        value={form.startDate}
                                        onChange={(event) =>
                                            updateField("startDate", event.target.value)
                                        }
                                        className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm outline-none focus:border-primary"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-medium">
                                        End Date
                                    </label>

                                    <input
                                        type="date"
                                        disabled={form.isCurrent}
                                        min={form.startDate || undefined}
                                        value={form.endDate}
                                        onChange={(event) =>
                                            updateField("endDate", event.target.value)
                                        }
                                        className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm outline-none focus:border-primary disabled:opacity-40"
                                    />
                                </div>
                            </div>

                            <label className="flex items-center gap-3 text-sm">
                                <input
                                    type="checkbox"
                                    checked={form.isCurrent}
                                    onChange={(event) => {
                                        updateField("isCurrent", event.target.checked);

                                        if (event.target.checked) {
                                            updateField("endDate", "");
                                        }
                                    }}
                                    className="h-4 w-4 accent-primary"
                                />
                                I am currently studying here
                            </label>

                            <div>
                                <label className="mb-2 block text-sm font-medium">
                                    Description
                                </label>

                                <textarea
                                    rows={4}
                                    maxLength={3000}
                                    value={form.description}
                                    onChange={(event) =>
                                        updateField("description", event.target.value)
                                    }
                                    placeholder="Additional details about your education..."
                                    className="w-full resize-y rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm outline-none focus:border-primary"
                                />
                            </div>

                            <div className="grid gap-5 sm:grid-cols-2">
                                <div>
                                    <label className="mb-2 block text-sm font-medium">
                                        Sort Order
                                    </label>

                                    <input
                                        type="number"
                                        min={0}
                                        step={1}
                                        value={form.sortOrder}
                                        onChange={(event) =>
                                            updateField(
                                                "sortOrder",
                                                Math.max(0, Number(event.target.value)),
                                            )
                                        }
                                        className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm outline-none focus:border-primary"
                                    />
                                </div>

                                <label className="flex items-center gap-3 self-end pb-3 text-sm">
                                    <input
                                        type="checkbox"
                                        checked={form.isVisible}
                                        onChange={(event) =>
                                            updateField("isVisible", event.target.checked)
                                        }
                                        className="h-4 w-4 accent-primary"
                                    />
                                    Show on portfolio
                                </label>
                            </div>

                            <div className="flex flex-col-reverse justify-end gap-3 border-t border-white/10 pt-5 sm:flex-row">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    disabled={saving}
                                    className="rounded-xl border border-white/10 px-5 py-3 text-sm font-medium transition-colors hover:bg-white/5 disabled:opacity-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
                                >
                                    {saving
                                        ? "Saving..."
                                        : editingId
                                            ? "Update Education"
                                            : "Create Education"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
