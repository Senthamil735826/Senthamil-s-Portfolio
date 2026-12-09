import Link from "next/link";
import AsciiRain from "@/components/AsciiRain";
import IdCardShowcase from "@/components/IdCardShowcase";
import ResumeActions from "@/components/ResumeActions";
import { site } from "@/data/site";

interface AboutProps {
  isStandalonePage?: boolean;
}

export default function About({ isStandalonePage = false }: AboutProps) {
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

            <h2 className="font-display text-4xl leading-[0.94] tracking-[0.02em] sm:text-6xl">
              {site.about.statement}
            </h2>

            <p className="max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
              {site.about.bio}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href={isStandalonePage ? "/#work" : "#work"}
                className="border border-fg bg-fg px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.16em] text-bg transition-opacity hover:opacity-85"
              >
                View work
              </Link>
              <ResumeActions variant="section" showDownload={false} />
            </div>
          </div>

          {/* Right: Interactive Black Metallic ID Card Playground (first on mobile, second on desktop) */}
          <div className="order-1 lg:order-2 lg:col-span-5">
            <IdCardShowcase />
          </div>
        </div>

        {isStandalonePage ? (
          <div className="mt-14 border-t border-line pt-10">
            <Link
              href="/"
              className="inline-block border border-fg bg-fg px-6 py-3 text-[11px] font-medium uppercase tracking-[0.16em] text-bg transition-opacity hover:opacity-85"
            >
              &larr; Back to Portfolio
            </Link>
          </div>
        ) : null}
      </div>
    </section>
  );
}
