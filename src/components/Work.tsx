import Section from "@/components/Section";
import { site } from "@/data/site";

export default function Work() {
  return (
    <Section id="work" label={site.work.label}>
      <div className="divide-y divide-line border-t border-b border-line">
        {site.work.projects.map((project) => (
          <article
            key={project.title}
            className="group grid grid-cols-1 gap-4 py-8 md:grid-cols-12 md:items-baseline"
          >
            <div className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted tabular-nums md:col-span-2">
              {project.year}
            </div>

            <div className="md:col-span-5">
              {project.href ? (
                <a
                  href={project.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-display inline-block text-3xl uppercase tracking-[0.02em] text-fg transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-2 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0 sm:text-5xl"
                >
                  {project.title}
                </a>
              ) : (
                <h3 className="font-display inline-block text-3xl uppercase tracking-[0.02em] text-fg transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-2 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0 sm:text-5xl">
                  {project.title}
                </h3>
              )}
            </div>

            <div className="flex flex-col gap-3 md:col-span-5">
              <p className="text-sm leading-relaxed text-muted sm:text-base">
                {project.description}
              </p>
              <ul className="flex flex-wrap gap-2">
                {project.tags.map((tag) => (
                  <li
                    key={tag}
                    className="border border-line px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-muted"
                  >
                    {tag}
                  </li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </div>
    </Section>
  );
}
