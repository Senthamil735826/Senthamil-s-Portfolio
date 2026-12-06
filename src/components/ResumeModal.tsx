"use client";

import { useEffect } from "react";
import { site } from "@/data/site";

interface ResumeModalProps {
  open: boolean;
  onClose: () => void;
}

export default function ResumeModal({ open, onClose }: ResumeModalProps) {
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="resume-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-bg/85 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto border border-line bg-bg p-6 text-fg sm:p-10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-6">
          <div>
            <h2
              id="resume-modal-title"
              className="font-display text-4xl uppercase tracking-[0.02em] sm:text-5xl"
            >
              {site.hero.name}
            </h2>
            <p className="mt-1 text-xs font-medium uppercase tracking-[0.16em] text-muted sm:text-sm">
              {site.resume.headline} &middot; {site.header.location} &middot;{" "}
              {site.contact.email}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href={site.resume.pdfUrl}
              download={site.resume.fileName}
              className="border border-fg bg-fg px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-bg transition-opacity hover:opacity-85"
            >
              {site.resume.downloadLabel} PDF
            </a>
            <button
              type="button"
              onClick={() => window.print()}
              className="border border-line px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-fg transition-colors hover:border-fg"
            >
              Print
            </button>
            <button
              type="button"
              onClick={onClose}
              className="border border-line px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-muted transition-colors hover:border-fg hover:text-fg"
            >
              Close
            </button>
          </div>
        </div>

        <div className="mt-6 space-y-8">
          <section>
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
              Summary
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-fg sm:text-base">
              {site.resume.summary}
            </p>
          </section>

          <section>
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
              Focus Areas
            </h3>
            <ul className="mt-2 flex flex-wrap gap-2">
              {site.hero.roles.map((role) => (
                <li
                  key={role}
                  className="border border-line px-2.5 py-1 text-xs font-medium text-fg"
                >
                  {role}
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
              Selected Projects
            </h3>
            <div className="mt-3 space-y-4">
              {site.work.projects.map((project) => (
                <div
                  key={project.title}
                  className="border-l border-line pl-4"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h4 className="font-display text-xl uppercase tracking-[0.02em] text-fg">
                      {project.title}
                    </h4>
                    <span className="text-[11px] uppercase tracking-[0.14em] text-muted tabular-nums">
                      {project.year}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-muted">
                    {project.description}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
              Skills
            </h3>
            <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {site.about.skills.map((group) => (
                <div key={group.category}>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-fg">
                    {group.category}
                  </p>
                  <ul className="mt-1.5 space-y-1 text-xs text-muted sm:text-sm">
                    {group.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
              Education
            </h3>
            <div className="mt-2 space-y-2">
              {site.resume.education.map((edu) => (
                <div
                  key={edu.degree}
                  className="flex flex-wrap items-baseline justify-between gap-2 text-sm"
                >
                  <span className="font-medium text-fg">
                    {edu.degree} — {edu.institution}
                  </span>
                  <span className="text-xs text-muted">{edu.period}</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
