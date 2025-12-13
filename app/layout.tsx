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

const description = "Everyone knows Instagram captions are fake. They just keep pretending. Post unhinged captions about your most mundane photos. Destroy Instagram.";

export const metadata: Metadata = {
  title: "BeFake",
  description,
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
    <html lang="en" className={`${instrumentSerif.variable} ${inter.variable}`} style={{ background: "#000" }}>
      <body style={{ background: "#000" }}>{children}</body>
    </html>
  );
}
