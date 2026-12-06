import type { ReactNode } from "react";

interface SectionProps {
  id: string;
  label?: string;
  children: ReactNode;
  className?: string;
}

export default function Section({
  id,
  label,
  children,
  className = "",
}: SectionProps) {
  return (
    <section
      id={id}
      className={`border-b border-line scroll-mt-14 ${className}`}
    >
      <div className="gutter mx-auto max-w-[1440px] py-20 sm:py-32">
        {label ? (
          <p className="mb-8 text-[11px] font-medium uppercase tracking-[0.18em] text-muted">
            {label}
          </p>
        ) : null}
        {children}
      </div>
    </section>
  );
}
