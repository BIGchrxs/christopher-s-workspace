import type { Metadata, Viewport } from "next";
import "./globals.css";
import CursorSplash from "@/components/CursorSplash";

export const metadata: Metadata = {
  title: "Christopher's Workshop | Christopher Graham",
  description:
    "Portfolio of Christopher Graham, Full-Stack Technical Solutions Architect at Inhouse and Founder of Nimbrial. Cape Town, South Africa.",
  openGraph: {
    title: "Christopher's Workshop",
    description: "Full-stack builds, engineered like performance cars.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0c14",
};

// Root layout with fonts loaded from Google Fonts at runtime
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Silkscreen:wght@400;700&family=VT323&family=Doto:wght@700;900&display=swap"
        />
      </head>
      <body>{children}<CursorSplash /></body>
    </html>
  );
}
//-----------//
