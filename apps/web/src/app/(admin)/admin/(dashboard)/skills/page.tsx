
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ApiRequestError, apiRequest } from "@/lib/api";

type SkillCategory = "Frontend" | "Backend" | "Database" | "Tools";

interface Skill {
  _id: string;
  name: string;
  category: SkillCategory;
  icon: string;
  shortName: string;
  isVisible: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

interface SkillsResponse {
  success: boolean;
  data: Skill[];
}

interface ApiResponse {
  success: boolean;
  message?: string;
  data?: Skill;
}

interface SkillForm {
  name: string;
  category: SkillCategory;
  icon: string;
  shortName: string;
  isVisible: boolean;
  sortOrder: number;
}

type CategoryFilter = "all" | SkillCategory;

const categories: SkillCategory[] = [
  "Frontend",
  "Backend",
  "Database",
  "Tools",
];

const emptyForm: SkillForm = {
  name: "",
  category: "Frontend",
  icon: "",
  shortName: "",
  isVisible: true,
  sortOrder: 0,
};

const buttonClass =
  "rounded-lg border border-border px-3 py-2 text-sm transition hover:border-primary hover:text-primary";

export default function SkillsPage() {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] =
    useState<CategoryFilter>("all");

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingSkill, setEditingSkill] = useState<Skill | null>(null);
  const [form, setForm] = useState<SkillForm>(emptyForm);
  const [isSaving, setIsSaving] = useState(false);

  const [skillToDelete, setSkillToDelete] = useState<Skill | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [updatingSkillId, setUpdatingSkillId] = useState<string | null>(
    null,
  );

  const loadSkills = useCallback(
    () => apiRequest<SkillsResponse>("/admin/skills"),
    [],
  );

  useEffect(() => {
    void loadSkills()
      .then((response) => setSkills(response.data ?? []))
      .catch((err: unknown) =>
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load skills.",
        ),
      )
      .finally(() => setIsLoading(false));
  }, [loadSkills]);

  const statistics = useMemo(
    () => ({
      total: skills.length,
      visible: skills.filter((skill) => skill.isVisible).length,
      hidden: skills.filter((skill) => !skill.isVisible).length,
      categories: new Set(skills.map((skill) => skill.category)).size,
    }),
    [skills],
  );

  const filteredSkills = useMemo(() => {
    const query = search.trim().toLowerCase();

    return skills.filter((skill) => {
      const matchesCategory =
        categoryFilter === "all" || skill.category === categoryFilter;

      const searchableText = [
        skill.name,
        skill.shortName,
        skill.category,
      ]
        .join(" ")
        .toLowerCase();

      return matchesCategory && searchableText.includes(query);
    });
  }, [skills, search, categoryFilter]);

  function openCreateForm() {
    setEditingSkill(null);
    setForm(emptyForm);
    setError("");
    setIsFormOpen(true);
  }

  function openEditForm(skill: Skill) {
    setEditingSkill(skill);
    setForm({
      name: skill.name,
      category: skill.category,
      icon: skill.icon ?? "",
      shortName: skill.shortName,
      isVisible: skill.isVisible,
      sortOrder: skill.sortOrder,
    });
    setError("");
    setIsFormOpen(true);
  }

  function closeForm() {
    if (isSaving) return;

    setIsFormOpen(false);
    setEditingSkill(null);
    setForm(emptyForm);
  }

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setIsSaving(true);
    setError("");

    try {
      const payload = {
        ...form,
        name: form.name.trim(),
        shortName: form.shortName.trim(),
        icon: form.icon.trim(),
      };

      if (editingSkill) {
        const response = await apiRequest<ApiResponse>(
          `/admin/skills/${editingSkill._id}`,
          {
            method: "PATCH",
            body: JSON.stringify(payload),
          },
        );

        if (response.data) {
          setSkills((current) =>
            current.map((skill) =>
              skill._id === editingSkill._id ? response.data! : skill,
            ),
          );
        }
      } else {
        const response = await apiRequest<ApiResponse>("/admin/skills", {
          method: "POST",
          body: JSON.stringify(payload),
        });

        if (response.data) {
          setSkills((current) => [...current, response.data!]);
        }
      }

      setIsFormOpen(false);
      setEditingSkill(null);
      setForm(emptyForm);
    } catch (err) {
      setError(
        err instanceof ApiRequestError || err instanceof Error
          ? err.message
          : "Unable to save skill.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleVisibilityToggle(skill: Skill) {
    setUpdatingSkillId(skill._id);
    setError("");

    try {
      await apiRequest<ApiResponse>(`/admin/skills/${skill._id}`, {
        method: "PATCH",
        body: JSON.stringify({ isVisible: !skill.isVisible }),
      });

      setSkills((current) =>
        current.map((item) =>
          item._id === skill._id
            ? { ...item, isVisible: !item.isVisible }
            : item,
        ),
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update skill visibility.",
      );
    } finally {
      setUpdatingSkillId(null);
    }
  }

  async function handleDelete() {
    if (!skillToDelete) return;

    setIsDeleting(true);
    setError("");

    try {
      await apiRequest<ApiResponse>(
        `/admin/skills/${skillToDelete._id}`,
        { method: "DELETE" },
      );

      setSkills((current) =>
        current.filter((skill) => skill._id !== skillToDelete._id),
      );

      setSkillToDelete(null);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to delete skill.",
      );
    } finally {
      setIsDeleting(false);
    }
  }

  const statCards = [
    { label: "Total Skills", value: statistics.total },
    { label: "Visible", value: statistics.visible },
    { label: "Hidden", value: statistics.hidden },
    { label: "Categories Used", value: statistics.categories },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold">Skills</h1>
          <p className="mt-2 text-sm text-muted">
            Manage the skills displayed on your portfolio.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateForm}
          className="rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover"
        >
          + Add New Skill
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

      {/* Search and Filter */}
      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-5 sm:flex-row">
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search skills..."
          className="min-w-0 flex-1 rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary"
        />

        <select
          value={categoryFilter}
          onChange={(event) =>
            setCategoryFilter(event.target.value as CategoryFilter)
          }
          className="rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary"
        >
          <option value="all">All Categories</option>
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </div>

      {/* Skills List */}
      <section className="overflow-hidden rounded-2xl border border-border bg-surface">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h2 className="font-semibold">All Skills</h2>
          <span className="text-sm text-muted">
            {filteredSkills.length} skills
          </span>
        </div>

        {isLoading ? (
          <div className="p-10 text-center text-sm text-muted">
            Loading skills...
          </div>
        ) : filteredSkills.length === 0 ? (
          <div className="p-10 text-center">
            <h3 className="font-semibold">No skills found</h3>
            <p className="mt-2 text-sm text-muted">
              {skills.length === 0
                ? "Add your first skill to get started."
                : "Try changing your search or category filter."}
            </p>
            {skills.length === 0 && (
              <button
                type="button"
                onClick={openCreateForm}
                className="mt-5 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white"
              >
                Create Skill
              </button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-border">
            {filteredSkills.map((skill) => (
              <article
                key={skill._id}
                className="flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="flex min-w-0 items-center gap-4">
                  <div className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-border bg-background text-sm font-bold text-primary">
                    {skill.shortName}
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold">{skill.name}</h3>

                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                          skill.isVisible
                            ? "bg-green-500/10 text-green-400"
                            : "bg-yellow-500/10 text-yellow-400"
                        }`}
                      >
                        {skill.isVisible ? "Visible" : "Hidden"}
                      </span>
                    </div>

                    <p className="mt-1 text-sm text-muted">
                      {skill.category} · Order: {skill.sortOrder}
                    </p>

                    {skill.icon && (
                      <p className="mt-1 truncate text-xs text-muted">
                        Icon: {skill.icon}
                      </p>
                    )}

                    <p className="mt-2 text-xs text-muted">
                      Updated:{" "}
                      {new Date(skill.updatedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={updatingSkillId === skill._id}
                    onClick={() => void handleVisibilityToggle(skill)}
                    className={buttonClass + " disabled:opacity-50"}
                  >
                    {updatingSkillId === skill._id
                      ? "Updating..."
                      : skill.isVisible
                        ? "Hide"
                        : "Show"}
                  </button>

                  <button
                    type="button"
                    onClick={() => openEditForm(skill)}
                    className={buttonClass}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => setSkillToDelete(skill)}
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
            aria-labelledby="skill-form-title"
            className="my-auto w-full max-w-lg rounded-2xl border border-border bg-surface p-6 shadow-2xl"
          >
            <h2 id="skill-form-title" className="text-lg font-bold">
              {editingSkill ? "Edit Skill" : "Add New Skill"}
            </h2>

            <form onSubmit={handleSave} className="mt-6 space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Skill Name
                </label>
                <input
                  required
                  maxLength={100}
                  value={form.name}
                  onChange={(event) =>
                    setForm({ ...form, name: event.target.value })
                  }
                  placeholder="e.g. JavaScript"
                  className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Category
                </label>
                <select
                  value={form.category}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      category: event.target.value as SkillCategory,
                    })
                  }
                  className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary"
                >
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Short Name
                </label>
                <input
                  required
                  maxLength={20}
                  value={form.shortName}
                  onChange={(event) =>
                    setForm({ ...form, shortName: event.target.value })
                  }
                  placeholder="e.g. JS"
                  className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Icon URL or Path (Optional)
                </label>
                <input
                  maxLength={500}
                  value={form.icon}
                  onChange={(event) =>
                    setForm({ ...form, icon: event.target.value })
                  }
                  placeholder="/assets/icons/javascript.svg"
                  className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary"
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
                Show this skill on the portfolio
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
                    : editingSkill
                      ? "Update Skill"
                      : "Create Skill"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {skillToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-skill-title"
            className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-2xl"
          >
            <h2 id="delete-skill-title" className="text-lg font-bold">
              Delete Skill?
            </h2>

            <p className="mt-3 text-sm leading-6 text-muted">
              Are you sure you want to delete{" "}
              <strong className="text-foreground">
                {skillToDelete.name}
              </strong>
              ? This action cannot be undone.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setSkillToDelete(null)}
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
                {isDeleting ? "Deleting..." : "Delete Skill"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
