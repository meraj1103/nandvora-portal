import type { Metadata, Viewport } from "next";
import "./globals.css";
import { PortalProvider } from "@/context/PortalContext";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: "NANDVORA — Internal Company Management Portal",
  description:
    "Private internal operating system for NANDVORA (PRD v1.2): people, projects, LMS learning centre, approvals, documents, and governance.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans bg-espresso text-cream min-h-screen antialiased">
        <PortalProvider>{children}</PortalProvider>
      </body>
    </html>
  );
}
