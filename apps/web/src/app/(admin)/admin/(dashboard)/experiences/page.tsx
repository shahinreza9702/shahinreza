
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ApiRequestError, apiRequest } from "@/lib/api";

type EmploymentType =
  | "Full-time"
  | "Part-time"
  | "Internship"
  | "Freelance"
  | "Contract";

interface Experience {
  _id: string;
  jobTitle: string;
  company: string;
  employmentType: EmploymentType;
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

interface ExperiencesResponse {
  success: boolean;
  data: Experience[];
}

interface ApiResponse {
  success: boolean;
  message?: string;
  data?: Experience;
}

interface ExperienceForm {
  jobTitle: string;
  company: string;
  employmentType: EmploymentType;
  location: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  description: string;
  isVisible: boolean;
  sortOrder: number;
}

const employmentTypes: EmploymentType[] = [
  "Full-time",
  "Part-time",
  "Internship",
  "Freelance",
  "Contract",
];

const emptyForm: ExperienceForm = {
  jobTitle: "",
  company: "",
  employmentType: "Full-time",
  location: "",
  startDate: "",
  endDate: "",
  isCurrent: false,
  description: "",
  isVisible: true,
  sortOrder: 0,
};

const buttonClass =
  "rounded-lg border border-border px-3 py-2 text-sm transition hover:border-primary hover:text-primary";

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en", {
    year: "numeric",
    month: "short",
  });

export default function ExperiencesPage() {
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingExperience, setEditingExperience] =
    useState<Experience | null>(null);
  const [form, setForm] = useState<ExperienceForm>(emptyForm);
  const [isSaving, setIsSaving] = useState(false);

  const [experienceToDelete, setExperienceToDelete] =
    useState<Experience | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [updatingExperienceId, setUpdatingExperienceId] =
    useState<string | null>(null);

  const loadExperiences = useCallback(
    () => apiRequest<ExperiencesResponse>("/admin/experiences"),
    [],
  );

  useEffect(() => {
    void loadExperiences()
      .then((response) => setExperiences(response.data ?? []))
      .catch((err: unknown) =>
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load experiences.",
        ),
      )
      .finally(() => setIsLoading(false));
  }, [loadExperiences]);

  const statistics = useMemo(
    () => ({
      total: experiences.length,
      visible: experiences.filter((item) => item.isVisible).length,
      hidden: experiences.filter((item) => !item.isVisible).length,
      current: experiences.filter((item) => item.isCurrent).length,
    }),
    [experiences],
  );

  const filteredExperiences = useMemo(() => {
    const query = search.trim().toLowerCase();

    return experiences.filter((item) =>
      [item.jobTitle, item.company, item.employmentType, item.location]
        .join(" ")
        .toLowerCase()
        .includes(query),
    );
  }, [experiences, search]);

  function openCreateForm() {
    setEditingExperience(null);
    setForm(emptyForm);
    setError("");
    setIsFormOpen(true);
  }

  function openEditForm(experience: Experience) {
    setEditingExperience(experience);

    setForm({
      jobTitle: experience.jobTitle,
      company: experience.company,
      employmentType: experience.employmentType,
      location: experience.location ?? "",
      startDate: experience.startDate.slice(0, 10),
      endDate: experience.endDate
        ? experience.endDate.slice(0, 10)
        : "",
      isCurrent: experience.isCurrent,
      description: experience.description ?? "",
      isVisible: experience.isVisible,
      sortOrder: experience.sortOrder,
    });

    setError("");
    setIsFormOpen(true);
  }

  function closeForm() {
    if (isSaving) return;

    setIsFormOpen(false);
    setEditingExperience(null);
    setForm(emptyForm);
  }

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setIsSaving(true);
    setError("");

    try {
      const payload = {
        ...form,
        jobTitle: form.jobTitle.trim(),
        company: form.company.trim(),
        location: form.location.trim(),
        description: form.description.trim(),
        startDate: form.startDate,
        endDate: form.isCurrent || !form.endDate ? null : form.endDate,
      };

      if (editingExperience) {
        const response = await apiRequest<ApiResponse>(
          `/admin/experiences/${editingExperience._id}`,
          {
            method: "PATCH",
            body: JSON.stringify(payload),
          },
        );

        if (response.data) {
          setExperiences((current) =>
            current.map((item) =>
              item._id === editingExperience._id
                ? response.data!
                : item,
            ),
          );
        }
      } else {
        const response = await apiRequest<ApiResponse>(
          "/admin/experiences",
          {
            method: "POST",
            body: JSON.stringify(payload),
          },
        );

        if (response.data) {
          setExperiences((current) => [...current, response.data!]);
        }
      }

      setIsFormOpen(false);
      setEditingExperience(null);
      setForm(emptyForm);
    } catch (err) {
      setError(
        err instanceof ApiRequestError || err instanceof Error
          ? err.message
          : "Unable to save experience.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleVisibilityToggle(experience: Experience) {
    setUpdatingExperienceId(experience._id);
    setError("");

    try {
      await apiRequest<ApiResponse>(
        `/admin/experiences/${experience._id}`,
        {
          method: "PATCH",
          body: JSON.stringify({
            isVisible: !experience.isVisible,
          }),
        },
      );

      setExperiences((current) =>
        current.map((item) =>
          item._id === experience._id
            ? { ...item, isVisible: !item.isVisible }
            : item,
        ),
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update visibility.",
      );
    } finally {
      setUpdatingExperienceId(null);
    }
  }

  async function handleDelete() {
    if (!experienceToDelete) return;

    setIsDeleting(true);
    setError("");

    try {
      await apiRequest<ApiResponse>(
        `/admin/experiences/${experienceToDelete._id}`,
        { method: "DELETE" },
      );

      setExperiences((current) =>
        current.filter(
          (item) => item._id !== experienceToDelete._id,
        ),
      );

      setExperienceToDelete(null);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to delete experience.",
      );
    } finally {
      setIsDeleting(false);
    }
  }

  const statCards = [
    { label: "Total Experience", value: statistics.total },
    { label: "Visible", value: statistics.visible },
    { label: "Hidden", value: statistics.hidden },
    { label: "Current Positions", value: statistics.current },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold">Experience</h1>
          <p className="mt-2 text-sm text-muted">
            Manage your professional work experience.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateForm}
          className="rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover"
        >
          + Add Experience
        </button>
      </div>

      {/* Error */}
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400"
        >
          {error}
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {statCards.map((card) => (
          <div
            key={card.label}
            className="rounded-2xl border border-border bg-surface p-5"
          >
            <p className="text-sm text-muted">{card.label}</p>
            <p className="mt-3 text-3xl font-bold tabular-nums">
              {isLoading ? "—" : card.value}
            </p>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="rounded-2xl border border-border bg-surface p-5">
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search job title, company or location..."
          className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary"
        />
      </div>

      {/* Experience List */}
      <section className="overflow-hidden rounded-2xl border border-border bg-surface">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h2 className="font-semibold">All Experiences</h2>
          <span className="text-sm text-muted">
            {filteredExperiences.length} experiences
          </span>
        </div>

        {isLoading ? (
          <div className="p-10 text-center text-sm text-muted">
            Loading experiences...
          </div>
        ) : filteredExperiences.length === 0 ? (
          <div className="p-10 text-center">
            <h3 className="font-semibold">No experiences found</h3>
            <p className="mt-2 text-sm text-muted">
              {experiences.length === 0
                ? "Add your first work experience to get started."
                : "Try another search term."}
            </p>
            {experiences.length === 0 && (
              <button
                type="button"
                onClick={openCreateForm}
                className="mt-5 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white"
              >
                Create Experience
              </button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-border">
            {filteredExperiences.map((experience) => (
              <article
                key={experience._id}
                className="flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold">
                      {experience.jobTitle}
                    </h3>

                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                        experience.isVisible
                          ? "bg-green-500/10 text-green-400"
                          : "bg-yellow-500/10 text-yellow-400"
                      }`}
                    >
                      {experience.isVisible ? "Visible" : "Hidden"}
                    </span>

                    {experience.isCurrent && (
                      <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs text-primary">
                        Current
                      </span>
                    )}
                  </div>

                  <p className="mt-1 text-sm text-muted">
                    {experience.company} · {experience.employmentType}
                  </p>

                  <p className="mt-1 text-xs text-muted">
                    {formatDate(experience.startDate)} –{" "}
                    {experience.isCurrent
                      ? "Present"
                      : experience.endDate
                        ? formatDate(experience.endDate)
                        : "Not specified"}
                    {experience.location
                      ? ` · ${experience.location}`
                      : ""}
                  </p>

                  <p className="mt-1 text-xs text-muted">
                    Display order: {experience.sortOrder}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={updatingExperienceId === experience._id}
                    onClick={() =>
                      void handleVisibilityToggle(experience)
                    }
                    className={buttonClass + " disabled:opacity-50"}
                  >
                    {updatingExperienceId === experience._id
                      ? "Updating..."
                      : experience.isVisible
                        ? "Hide"
                        : "Show"}
                  </button>

                  <button
                    type="button"
                    onClick={() => openEditForm(experience)}
                    className={buttonClass}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => setExperienceToDelete(experience)}
                    className="rounded-lg border border-red-500/30 px-3 py-2 text-sm text-red-400 transition hover:bg-red-500/10"
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Create / Edit Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="experience-form-title"
            className="my-auto w-full max-w-2xl rounded-2xl border border-border bg-surface p-6 shadow-2xl"
          >
            <h2 id="experience-form-title" className="text-lg font-bold">
              {editingExperience ? "Edit Experience" : "Add Experience"}
            </h2>

            <form onSubmit={handleSave} className="mt-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Job Title
                  </label>
                  <input
                    required
                    maxLength={150}
                    value={form.jobTitle}
                    onChange={(event) =>
                      setForm({ ...form, jobTitle: event.target.value })
                    }
                    placeholder="e.g. Manager"
                    className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Company Name
                  </label>
                  <input
                    required
                    maxLength={150}
                    value={form.company}
                    onChange={(event) =>
                      setForm({ ...form, company: event.target.value })
                    }
                    placeholder="Company name"
                    className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Employment Type
                  </label>
                  <select
                    value={form.employmentType}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        employmentType: event.target.value as EmploymentType,
                      })
                    }
                    className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary"
                  >
                    {employmentTypes.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Location (Optional)
                  </label>
                  <input
                    maxLength={150}
                    value={form.location}
                    onChange={(event) =>
                      setForm({ ...form, location: event.target.value })
                    }
                    placeholder="e.g. Dhaka, Bangladesh"
                    className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Start Date
                  </label>
                  <input
                    required
                    type="date"
                    value={form.startDate}
                    onChange={(event) =>
                      setForm({ ...form, startDate: event.target.value })
                    }
                    className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary"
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
                      setForm({ ...form, endDate: event.target.value })
                    }
                    className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary disabled:opacity-50"
                  />
                </div>
              </div>

              <label className="flex items-center gap-3 text-sm">
                <input
                  type="checkbox"
                  checked={form.isCurrent}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      isCurrent: event.target.checked,
                      endDate: event.target.checked ? "" : form.endDate,
                    })
                  }
                  className="size-4 accent-primary"
                />
                I currently work here
              </label>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Description
                </label>
                <textarea
                  maxLength={3000}
                  rows={5}
                  value={form.description}
                  onChange={(event) =>
                    setForm({ ...form, description: event.target.value })
                  }
                  placeholder="Describe your responsibilities and work..."
                  className="w-full resize-y rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary"
                />
              </div>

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
                    setForm({
                      ...form,
                      sortOrder: Number(event.target.value),
                    })
                  }
                  className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary"
                />
              </div>

              <label className="flex items-center gap-3 text-sm">
                <input
                  type="checkbox"
                  checked={form.isVisible}
                  onChange={(event) =>
                    setForm({ ...form, isVisible: event.target.checked })
                  }
                  className="size-4 accent-primary"
                />
                Show this experience on the portfolio
              </label>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={closeForm}
                  className={buttonClass + " disabled:opacity-50"}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isSaving}
                  className="rounded-lg bg-primary px-5 py-2 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:opacity-50"
                >
                  {isSaving
                    ? "Saving..."
                    : editingExperience
                      ? "Update Experience"
                      : "Create Experience"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {experienceToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-experience-title"
            className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-2xl"
          >
            <h2 id="delete-experience-title" className="text-lg font-bold">
              Delete Experience?
            </h2>

            <p className="mt-3 text-sm leading-6 text-muted">
              Are you sure you want to delete{" "}
              <strong className="text-foreground">
                {experienceToDelete.jobTitle}
              </strong>
              ? This action cannot be undone.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setExperienceToDelete(null)}
                className={buttonClass + " disabled:opacity-50"}
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={isDeleting}
                onClick={() => void handleDelete()}
                className="rounded-lg bg-red-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-600 disabled:opacity-50"
              >
                {isDeleting ? "Deleting..." : "Delete Experience"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
