
import type { Education } from "@/lib/education";

interface EducationSectionProps {
  education: Education[];
}

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });

export default function EducationSection({
  education,
}: EducationSectionProps) {
  return (
    <section id="education" className="section-padding">
      <div className="container-custom">
        <div className="mb-14 text-center">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.25em] text-primary">
            Academic Background
          </p>

          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">
            My <span className="gradient-text">Education</span>
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-muted sm:text-base">
            My academic journey and educational background.
          </p>
        </div>

        {education.length > 0 ? (
          <div className="mx-auto max-w-2xl space-y-6 border-l border-primary/30 pl-7">
            {education.map((item) => (
              <article
                key={item._id}
                className="glass-panel relative rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 sm:p-8"
              >
                <span className="absolute -left-[34px] top-9 h-3 w-3 rounded-full border-2 border-primary bg-background" />

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                    {formatDate(item.startDate)} —{" "}
                    {item.isCurrent
                      ? "Present"
                      : item.endDate
                        ? formatDate(item.endDate)
                        : "Not specified"}
                  </span>

                  {item.isCurrent && (
                    <span className="rounded-full border border-green-500/20 bg-green-500/10 px-3 py-1 text-xs font-medium text-green-400">
                      Currently Studying
                    </span>
                  )}
                </div>

                <h3 className="mt-5 text-xl font-bold sm:text-2xl">
                  {item.degree}
                </h3>

                <p className="mt-2 text-sm font-medium text-gray-300">
                  {item.institution}
                </p>

                <div className="mt-3 flex flex-wrap gap-2 text-xs text-muted">
                  {item.fieldOfStudy && (
                    <span>{item.fieldOfStudy}</span>
                  )}

                  {item.fieldOfStudy && item.location && (
                    <span>·</span>
                  )}

                  {item.location && (
                    <span>{item.location}</span>
                  )}
                </div>

                {item.description && (
                  <p className="mt-4 whitespace-pre-line text-sm leading-7 text-muted">
                    {item.description}
                  </p>
                )}
              </article>
            ))}
          </div>
        ) : (
          <p className="text-center text-sm text-muted">
            Education details will be available soon.
          </p>
        )}
      </div>
    </section>
  );
}
