import type { Metadata } from "next";
import About from "@/components/About";
import Footer from "@/components/Footer";
import Header from "@/components/Header";

export const metadata: Metadata = {
  title: "About — Senthamil Selvan",
  description:
    "About Senthamil Selvan, an AI & Data Science undergraduate and Software Developer based in Chennai.",
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-bg text-fg">
      <Header />
      <main>
        <About isStandalonePage />
      </main>
      <Footer />
    </div>
  );
}
