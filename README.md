# Senthamil Selvan — Portfolio

Single-page portfolio website for **Senthamil Selvan**, a fullstack engineer based in Chennai, India.

Built with **Next.js 15 (App Router)**, **React 19**, **TypeScript 5**, **Tailwind CSS 3**, and **HTML Canvas** (`requestAnimationFrame`) with zero external animation or UI libraries.

## Getting Started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Run the development server:

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

3. Build for production:

   ```bash
   npm run build
   npm start
   ```

## Editing Content

All editable copy, facts, skills, projects, email, and social links live in a single file:

- [`src/data/site.ts`](src/data/site.ts)

Entries marked with `[SAMPLE]` are placeholder sample content — replace them with your real bio, projects, email address, and social links.

- **Projects**: Add an `href` property to any project in `site.work.projects` to turn its title into an external link. Omit `href` to render it as plain text.
- **Colors & Typography**: Theme variables (`--bg`, `--fg`, `--muted`, `--line`) are defined in [`src/app/globals.css`](src/app/globals.css) and mapped in [`tailwind.config.ts`](tailwind.config.ts). Light and dark modes switch automatically via `prefers-color-scheme`.

## Project Structure

- `src/app/layout.tsx` — Google Fonts (`Bebas Neue` & `Archivo`), metadata, viewport
- `src/app/globals.css` — CSS variables, light/dark theme, safe-area gutter, focus styles
- `src/app/page.tsx` — Main page composition
- `src/components/Header.tsx` — Sticky header with live IST clock and scroll-spy navigation
- `src/components/Hero.tsx` — Full-viewport hero with `ParticleText` and role edges
- `src/components/ParticleText.tsx` — Canvas particle dust effect with `Float32Array`s, batched opacity rendering, cached idle frames, pointer/touch support, `IntersectionObserver`, and `prefers-reduced-motion` support
- `src/components/DisplaceText.tsx` — Per-letter scatter effect for the contact heading
- `src/components/About.tsx` — Statement, bio, facts, and three-column skills
- `src/components/Work.tsx` — Selected work list with hover slide and optional links
- `src/components/Contact.tsx` & `src/components/CopyEmail.tsx` — Contact heading, click-to-copy email with DOM selection fallback, and social links
- `src/components/Footer.tsx` — Copyright and back-to-top link

## Deploying

### Vercel (Recommended)

1. Push the repository to GitHub, GitLab, or Bitbucket.
2. Import the repository in [Vercel](https://vercel.com/new).
3. Keep the default Next.js build settings (`npm run build`) and click **Deploy**.

### Self-Hosting / Node.js

```bash
npm run build
npm start
```
