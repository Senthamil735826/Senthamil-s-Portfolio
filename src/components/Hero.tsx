import ParticleText from "@/components/ParticleText";
import RoleTicker from "@/components/RoleTicker";
import { site } from "@/data/site";

export default function Hero() {
  return (
    <section
      id="home"
      aria-label="Introduction"
      className="border-b border-line scroll-mt-14"
    >
      <div className="gutter mx-auto flex min-h-[calc(100svh-3.5rem)] max-w-[1440px] flex-col justify-between py-8 sm:py-10">
        <div className="my-auto flex flex-col items-center py-6">
          <ParticleText text={site.hero.name} />
          <div className="mt-8 w-full sm:mt-12">
            <RoleTicker roles={site.hero.roles} />
          </div>
        </div>

        <div className="flex flex-col justify-between gap-6 pt-6 lg:flex-row lg:items-end">
          <div className="w-full text-center lg:w-auto lg:text-left">
            <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-muted">
              Socials
            </p>
            <ul className="mt-2 flex flex-row flex-wrap items-center justify-center gap-5 lg:mt-1.5 lg:flex-col lg:items-start lg:gap-1">
              {site.contact.socials.map((social) => (
                <li key={social.label}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] font-semibold uppercase tracking-[0.16em] text-fg transition-colors hover:text-muted"
                  >
                    {social.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
