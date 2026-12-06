import { site } from "@/data/site";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer>
      <div className="gutter mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 py-8 text-[11px] font-medium uppercase tracking-[0.16em] text-muted">
        <p>
          &copy; {year} {site.footer.name}
        </p>
        <a
          href="#home"
          className="text-muted transition-colors hover:text-fg"
        >
          {site.footer.backToTop}
        </a>
      </div>
    </footer>
  );
}
