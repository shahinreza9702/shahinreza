
import Image from "next/image";
import Link from "next/link";
import type { HeroContent } from "@/lib/homepage";

interface HeroSectionProps {
  hero: HeroContent;
}

export default function HeroSection({ hero }: HeroSectionProps) {
  return (
    <section id="home" className="relative isolate overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10 grid-pattern opacity-40" />

      <div className="pointer-events-none absolute -left-40 top-20 -z-10 h-96 w-96 rounded-full bg-purple-600/10 blur-[120px]" />

      <div className="pointer-events-none absolute -right-40 bottom-0 -z-10 h-96 w-96 rounded-full bg-violet-600/10 blur-[120px]" />

      <div className="container-custom grid min-h-[calc(100vh-80px)] items-center gap-14 py-20 lg:grid-cols-[1.15fr_0.85fr] lg:py-24">
        <div className="animate-fade-up order-2 lg:order-1">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-2">
            <span className="h-2 w-2 rounded-full bg-primary" />
            <span className="text-xs font-medium tracking-wide text-purple-300 sm:text-sm">
              {hero.badge}
            </span>
          </div>

          <p className="mb-3 text-lg text-muted">
            {hero.greeting}
          </p>

          <h1 className="text-5xl font-bold leading-[1.12] tracking-tight sm:text-6xl xl:text-7xl">
            {hero.firstName}
            <br />
            <span className="gradient-text">
              {hero.lastName}.
            </span>
          </h1>

          <h2 className="mt-7 max-w-xl text-2xl font-semibold leading-snug sm:text-3xl">
            {hero.headline}
          </h2>

          <p className="mt-6 max-w-xl text-base leading-8 text-muted">
            {hero.description}
          </p>

          <div className="mt-9 flex flex-wrap gap-4">
            <Link
              href={hero.primaryButton.href}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-primary to-secondary px-7 py-4 text-sm font-semibold text-white shadow-lg shadow-purple-500/20 transition-all hover:-translate-y-1 hover:shadow-purple-500/30"
            >
              {hero.primaryButton.label}
              <span aria-hidden="true">↗</span>
            </Link>

            <Link
              href={hero.secondaryButton.href}
              className="inline-flex items-center justify-center rounded-full border border-border px-7 py-4 text-sm font-semibold text-white transition-all hover:border-primary hover:text-primary"
            >
              {hero.secondaryButton.label}
            </Link>
          </div>

          <div className="mt-10 flex items-center gap-5">
            <span className="text-sm text-muted">
              Find me on
            </span>

            {hero.socialLinks.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target={
                  social.href.startsWith("http")
                    ? "_blank"
                    : undefined
                }
                rel={
                  social.href.startsWith("http")
                    ? "noopener noreferrer"
                    : undefined
                }
                aria-label={social.label}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-surface transition-all hover:-translate-y-1 hover:border-primary hover:bg-primary/10"
              >
                <Image
                  src={social.icon}
                  alt=""
                  width={19}
                  height={19}
                  className="brightness-0 invert"
                />
              </a>
            ))}
          </div>
        </div>

        <div className="order-1 mx-auto w-full max-w-[430px] animate-fade-up lg:order-2">
          <div className="relative">
            <div className="absolute -inset-5 rounded-[40%] bg-gradient-to-br from-primary/20 to-secondary/10 blur-3xl" />

            <div className="gradient-border glow-effect relative aspect-[4/5] overflow-hidden rounded-[32px] bg-surface">
              <Image
                src={hero.profileImage}
                alt={hero.profileImageAlt}
                fill
                priority
                sizes="(max-width: 768px) 90vw, 430px"
                className="object-contain object-bottom"
              />

              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-background/50 to-transparent" />
            </div>

            <div className="glass-panel absolute -bottom-5 -left-5 rounded-2xl px-5 py-4 sm:-left-8">
              <p className="text-sm font-semibold text-white">
                {hero.floatingName}
              </p>
              <p className="mt-1 text-xs text-muted">
                {hero.floatingRole}
              </p>
            </div>

            <div className="absolute -right-3 top-10 rounded-2xl border border-primary/20 bg-surface/90 px-4 py-3 shadow-xl shadow-purple-500/10 sm:-right-7">
              <span className="text-sm font-semibold gradient-text">
                {hero.floatingLabel}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
