import type { Metadata } from "next";
import {
  Instrument_Sans,
  JetBrains_Mono,
  Newsreader,
} from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-instrument-sans",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-newsreader",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains-mono",
});

export const metadata: Metadata = {
  title: "Galleric — Client and collaborative photo galleries",
  description:
    "Curated photography galleries at shareable @slug links with contributor uploads, cover selection, likes, and frame-level comments",
  icons: {
    icon: "./favicon.svg",
  },
  openGraph: {
    title: "Galleric — Client and collaborative photo galleries",
    description:
      "Curated photography galleries at shareable @slug links with contributor uploads, cover selection, likes, and frame-level comments",
    siteName: "galleric.com",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Galleric — Client and collaborative photo galleries",
    description:
      "Curated photography galleries at shareable @slug links with contributor uploads, cover selection, likes, and frame-level comments",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${instrumentSans.variable} ${newsreader.variable} ${jetbrainsMono.variable}`}
    >
      <body className="font-sans antialiased">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
