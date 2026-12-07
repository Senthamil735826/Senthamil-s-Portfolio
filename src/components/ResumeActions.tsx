"use client";

import { useState } from "react";
import ResumeModal from "@/components/ResumeModal";
import { site } from "@/data/site";

interface ResumeActionsProps {
  variant?: "hero" | "section";
  showDownload?: boolean;
}

export default function ResumeActions({
  variant = "section",
  showDownload = true,
}: ResumeActionsProps) {
  const [open, setOpen] = useState(false);

  if (variant === "hero") {
    return (
      <>
        <div className="mt-1 flex flex-wrap items-center gap-3 sm:justify-end">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="font-display text-xl uppercase tracking-[0.03em] text-fg transition-colors hover:text-muted sm:text-2xl"
          >
            {site.resume.viewLabel}
          </button>
          <span aria-hidden="true" className="text-muted">
            /
          </span>
          <a
            href={site.resume.pdfUrl}
            download={site.resume.fileName}
            className="font-display text-xl uppercase tracking-[0.03em] text-fg transition-colors hover:text-muted sm:text-2xl"
          >
            {site.resume.downloadLabel}
          </a>
        </div>
        <ResumeModal open={open} onClose={() => setOpen(false)} />
      </>
    );
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="border border-line px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.16em] text-fg transition-colors hover:border-fg"
        >
          {site.resume.viewLabel}
        </button>
        {showDownload ? (
          <a
            href={site.resume.pdfUrl}
            download={site.resume.fileName}
            className="border border-line px-4 py-2 text-[11px] font-medium uppercase tracking-[0.16em] text-fg transition-colors hover:border-fg"
          >
            {site.resume.downloadLabel} PDF
          </a>
        ) : null}
      </div>
      <ResumeModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}
