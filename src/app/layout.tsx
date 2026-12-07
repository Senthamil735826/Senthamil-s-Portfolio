import type { Metadata, Viewport } from "next";
import { Archivo, Bebas_Neue } from "next/font/google";
import "./globals.css";
import "./preloader.css";
import Preloader from "@/components/Preloader";
import { site } from "@/data/site";

const bebasNeue = Bebas_Neue({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-bebas",
  display: "swap",
});

const archivo = Archivo({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-archivo",
  display: "swap",
});

export const metadata: Metadata = {
  title: site.meta.title,
  description: site.meta.description,
  applicationName: "Senthamil Selvan Portfolio",
  authors: [{ name: "Senthamil Selvan" }],
  creator: "Senthamil Selvan",
  openGraph: {
    title: site.meta.title,
    description: site.meta.description,
    type: "website",
    locale: "en_IN",
    siteName: "Senthamil Selvan",
  },
  twitter: {
    card: "summary",
    title: site.meta.title,
    description: site.meta.description,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${bebasNeue.variable} ${archivo.variable}`}>
      <body className="bg-bg text-fg font-sans selection:bg-fg selection:text-bg">
        <Preloader />
        {children}
      </body>
    </html>
  );
}
