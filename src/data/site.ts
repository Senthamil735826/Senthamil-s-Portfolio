/**
 * Editable site content.
 *
 * NOTE: Entries marked with `[SAMPLE]` are placeholder sample content —
 * replace them with your real bio, projects, email, and social links.
 */

export interface ProjectItem {
  year: string;
  title: string;
  description: string;
  tags: string[];
  href?: string;
}

export interface FactItem {
  label: string;
  value: string;
}

export interface SkillGroup {
  category: string;
  items: string[];
}

export interface SocialLink {
  label: string;
  href: string;
}

export const site = {
  meta: {
    title: "Senthamil Selvan | AI & Software Developer",
    description:
      "AI and Software Developer passionate about Artificial Intelligence, Machine Learning, Generative AI, and Full-Stack Development.",
  },

  header: {
    location: "CHENNAI, IN",
    nav: [
      { id: "home", label: "HOME" },
      { id: "about", label: "ABOUT" },
      { id: "work", label: "WORK" },
      { id: "contact", label: "CONTACT" },
    ],
  },

  hero: {
    name: "SENTHAMIL SELVAN J",
    roleLeft: "FULLSTACK",
    roleRight: "ENGINEER",
    roles: [
      "Software Developer",
      "AI & Machine Learning Enthusiast",
      "Generative AI and Agentic AI Explorer",
      "Full-Stack Developer",
      "UI/UX Design Enthusiast",
    ],
  },

  about: {
    label: "01 / ABOUT",
    statement:
      "BUILDING INTELLIGENT APPLICATIONS THROUGH AI, MACHINE LEARNING AND MODERN SOFTWARE.",
    bio: "I'm Senthamil Selvan, an AI & Data Science undergraduate based in Chennai. I explore intelligent technologies, develop AI-powered applications, and build practical software solutions with a focus on Generative AI, machine learning, and modern development.",
    // [SAMPLE] Replace with your own facts
    facts: [
      { label: "LOCATION", value: "Chennai, IN" },
      { label: "ROLE", value: "Fullstack Engineer" },
      { label: "FOCUS", value: "TypeScript, Next.js & Systems" },
    ] satisfies FactItem[],
    // [SAMPLE] Replace with your own skills
    skills: [
      {
        category: "Frontend",
        items: [
          "TypeScript / JavaScript",
          "React & Next.js (App Router)",
          "Tailwind CSS & Design Systems",
          "HTML Canvas & Web APIs",
          "Accessibility (WCAG / ARIA)",
        ],
      },
      {
        category: "Backend",
        items: [
          "Node.js & REST / GraphQL APIs",
          "PostgreSQL & Prisma / Drizzle",
          "Redis & Background Queues",
          "Authentication & RBAC",
          "Serverless & Edge Runtimes",
        ],
      },
      {
        category: "Tools",
        items: [
          "Git & GitHub Actions",
          "Docker & Linux",
          "Vercel & AWS",
          "Playwright & Vitest",
          "Figma & Performance Profiling",
        ],
      },
    ] satisfies SkillGroup[],
  },

  work: {
    label: "02 / SELECTED WORK",
    // [SAMPLE] Replace with your real projects. Add `href` to make a title a link.
    projects: [
      {
        year: "2026",
        title: "MONOLITH LEDGER [SAMPLE]",
        description:
          "Real-time multi-currency treasury dashboard with double-entry ledger reconciliation and audit trails.",
        tags: ["Next.js", "TypeScript", "PostgreSQL", "Tailwind"],
        href: "https://example.com/monolith-ledger",
      },
      {
        year: "2025",
        title: "KAVERI DISPATCH [SAMPLE]",
        description:
          "Low-latency fleet telemetry and route dispatch console handling 10k+ live WebSocket events per minute.",
        tags: ["React", "Node.js", "Redis", "WebSockets"],
        href: "https://example.com/kaveri-dispatch",
      },
      {
        year: "2025",
        title: "TYPEFRAME STUDIO [SAMPLE]",
        description:
          "Browser-based poster and kinetic typography editor powered by offscreen HTML Canvas rendering.",
        tags: ["TypeScript", "HTML Canvas", "Web Workers"],
      },
      {
        year: "2024",
        title: "NORTHSTAR DOCS [SAMPLE]",
        description:
          "Collaborative markdown knowledge base with instant full-text search and fine-grained workspace permissions.",
        tags: ["Next.js", "SQLite", "Drizzle", "Tailwind"],
        href: "https://example.com/northstar-docs",
      },
    ] satisfies ProjectItem[],
  },

  contact: {
    label: "03 / CONTACT",
    heading: "LET'S WORK TOGETHER",
    // [SAMPLE] Replace with your real email address
    email: "hello@senthamilselvan.dev",
    copyLabel: "Copy email",
    copiedLabel: "Copied",
    socials: [
      { label: "GitHub", href: "https://github.com/Senthamil735826" },
      { label: "LinkedIn", href: "https://www.linkedin.com/in/senthamil-selvan-j/" },
      { label: "Instagram", href: "https://www.instagram.com/_its_me_senthamil_/" },
    ] satisfies SocialLink[],
  },

  resume: {
    pdfUrl: "/resume.pdf",
    fileName: "Senthamil-Selvan-Resume.pdf",
    viewLabel: "View Resume",
    downloadLabel: "Download",
    headline: "AI & Software Developer",
    // [SAMPLE] Replace with your real education/summary
    summary:
      "Software Developer and AI/ML enthusiast based in Chennai, building full-stack web applications, generative AI workflows, and agentic systems.",
    education: [
      {
        period: "2021 — 2025 [SAMPLE]",
        degree: "B.E. / B.Tech in Computer Science",
        institution: "Chennai, India",
      },
    ],
  },

  footer: {
    name: "Senthamil Selvan",
    backToTop: "Back to top",
  },
} as const;
