import AsciiRain from "@/components/AsciiRain";
import IdCardShowcase from "@/components/IdCardShowcase";
import ResumeActions from "@/components/ResumeActions";
import { site } from "@/data/site";

export default function About() {
  return (
    <section
      id="about"
      className="relative overflow-hidden border-b border-line scroll-mt-14"
    >
      <AsciiRain />
      <div className="gutter relative z-10 mx-auto flex min-h-[calc(100svh-3.5rem)] max-w-[1440px] flex-col justify-between pb-20 sm:pb-28">
        <div className="grid items-start gap-12 lg:grid-cols-12">
          {/* Left: About Yourself (second on mobile, first on desktop) */}
          <div className="order-2 space-y-7 pt-4 sm:pt-8 lg:order-1 lg:col-span-7 lg:pt-24">
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted">
              {site.about.label}
            </p>

            <div className="inline-flex items-center gap-2 border border-line px-3 py-1 text-[11px] font-medium uppercase tracking-[0.16em] text-muted">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-emerald-500"
              />
              <span>Open to work &middot; Chennai, IN</span>
            </div>

            <h2 className="font-display text-4xl leading-[0.94] tracking-[0.02em] sm:text-6xl">
              {site.about.statement}
            </h2>

            <p className="max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
              {site.about.bio}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#work"
                className="border border-fg bg-fg px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.16em] text-bg transition-opacity hover:opacity-85"
              >
                View work
              </a>
              <a
                href="#contact"
                className="border border-line px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.16em] text-fg transition-colors hover:border-fg"
              >
                Get in touch
              </a>
              <ResumeActions variant="section" />
            </div>

            <dl className="grid grid-cols-1 gap-4 border-t border-line pt-6 sm:grid-cols-3">
              {site.about.facts.map((fact) => (
                <div key={fact.label}>
                  <dt className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted">
                    {fact.label}
                  </dt>
                  <dd className="mt-1 text-sm font-medium text-fg">
                    {fact.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Right: Interactive Black Metallic ID Card Playground (first on mobile, second on desktop) */}
          <div className="order-1 lg:order-2 lg:col-span-5">
            <IdCardShowcase />
          </div>
        </div>
      </div>
    </section>
  );
}
