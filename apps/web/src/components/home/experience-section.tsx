
import type { Experience } from "@/lib/experiences";

interface ExperienceSectionProps {
  experiences: Experience[];
}

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });

export default function ExperienceSection({
  experiences,
}: ExperienceSectionProps) {
  return (
    <section id="experience" className="section-padding">
      <div className="container-custom">
        <div className="mb-14 text-center">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.25em] text-primary">
            My Journey
          </p>

          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">
            Professional <span className="gradient-text">Experience</span>
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-muted sm:text-base">
            My professional experience has helped me develop
            responsibility, communication, and practical workplace skills.
          </p>
        </div>

        {experiences.length > 0 ? (
          <div className="mx-auto max-w-2xl space-y-6 border-l border-primary/30 pl-7">
            {experiences.map((experience) => (
              <article
                key={experience._id}
                className="glass-panel relative rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 sm:p-8"
              >
                <span className="absolute -left-[34px] top-9 h-3 w-3 rounded-full border-2 border-primary bg-background" />

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                    {formatDate(experience.startDate)} —{" "}
                    {experience.isCurrent
                      ? "Present"
                      : experience.endDate
                        ? formatDate(experience.endDate)
                        : "Not specified"}
                  </span>

                  {experience.isCurrent && (
                    <span className="rounded-full border border-green-500/20 bg-green-500/10 px-3 py-1 text-xs font-medium text-green-400">
                      Current Position
                    </span>
                  )}
                </div>

                <h3 className="mt-5 text-xl font-bold sm:text-2xl">
                  {experience.jobTitle}
                </h3>

                <p className="mt-2 text-sm font-medium text-gray-300">
                  {experience.company}
                </p>

                <div className="mt-3 flex flex-wrap gap-2 text-xs text-muted">
                  <span>{experience.employmentType}</span>

                  {experience.location && (
                    <>
                      <span>·</span>
                      <span>{experience.location}</span>
                    </>
                  )}
                </div>

                {experience.description && (
                  <p className="mt-4 whitespace-pre-line text-sm leading-7 text-muted">
                    {experience.description}
                  </p>
                )}
              </article>
            ))}
          </div>
        ) : (
          <p className="text-center text-sm text-muted">
            Experience details will be available soon.
          </p>
        )}
      </div>
    </section>
  );
}
