import type { Metadata } from "next";
import { Instrument_Serif, Inter } from "next/font/google";
import "./globals.css";

const instrumentSerif = Instrument_Serif({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-instrument-serif",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const description =
  "Upload a photo and get a satirical fake score out of 5.00 based on how curated, performative, and socially optimized it feels.";

export const metadata: Metadata = {
  title: "BeFake",
  description,
  metadataBase: new URL("https://befa.ke"),
  icons: {
    icon: "/icon.png",
  },
  openGraph: {
    title: "BeFake",
    description,
    images: ["/meta.png"],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "BeFake",
    description,
    images: ["/meta.png"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${instrumentSerif.variable} ${inter.variable}`}>
      <body>{children}</body>
    </html>
  );
}
