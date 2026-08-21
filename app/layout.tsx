import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Providers } from "@/components/providers/Providers";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Crease | Find Players, Fill Teams, Play Cricket",
    template: "%s | Crease",
  },
  description:
    "Crease connects nearby cricket players. Find players, discover matches, fill incomplete teams, and get back on the pitch.",
  keywords: [
    "cricket",
    "find cricket players",
    "cricket matchmaking",
    "local cricket matches",
    "cricket team",
    "gully cricket",
  ],
  icons: {
    icon: "/favicon.svg",
  },
  openGraph: {
    title: "Crease | Find Players, Fill Teams, Play Cricket",
    description:
      "Find nearby cricket players, complete your team, discover matches, and get back on the pitch.",
    url: siteUrl,
    siteName: "Crease",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Crease | Find Players, Fill Teams, Play Cricket",
    description:
      "Find nearby cricket players, complete your team, discover matches, and get back on the pitch.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="relative min-h-full flex flex-col bg-transparent text-foreground">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
