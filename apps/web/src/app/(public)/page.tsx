
import HeroSection from "@/components/home/hero-section";
import AboutSection from "@/components/home/about-section";
import SkillsSection from "@/components/home/skills-section";
import EducationSection from "@/components/home/education-section";
import ProjectsSection from "@/components/home/projects-section";
import ExperienceSection from "@/components/home/experience-section";
import BlogSection from "@/components/home/blog-section";
import ContactSection from "@/components/home/contact-section";

import { getHomepage } from "@/lib/homepage";
import { getSkills } from "@/lib/skills";
import { getEducation } from "@/lib/education";
import { getExperiences } from "@/lib/experiences";

export default async function Home() {
  const [homepage, skills, education, experiences] = await Promise.all([
    getHomepage(),
    getSkills(),
    getEducation(),
    getExperiences(),
  ]);

  const sections = [
    {
      key: "hero" as const,
      component: <HeroSection hero={homepage.hero} />,
    },
    {
      key: "about" as const,
      component: <AboutSection about={homepage.about} />,
    },
    {
      key: "skills" as const,
      component: <SkillsSection skills={skills} />,
    },
    {
      key: "education" as const,
      component: <EducationSection education={education} />,
    },
    {
      key: "projects" as const,
      component: <ProjectsSection />,
    },
    {
      key: "experience" as const,
      component: <ExperienceSection experiences={experiences} />,
    },
    {
      key: "blog" as const,
      component: <BlogSection />,
    },
    {
      key: "contact" as const,
      component: <ContactSection />,
    },
  ];

  const visibleSections = sections
    .filter(({ key }) => homepage.sections[key]?.isVisible !== false)
    .sort(
      (a, b) =>
        (homepage.sections[a.key]?.sortOrder ?? 0) -
        (homepage.sections[b.key]?.sortOrder ?? 0),
    );

  return (
    <main>
      {visibleSections.map(({ key, component }) => (
        <div key={key}>{component}</div>
      ))}
    </main>
  );
}
