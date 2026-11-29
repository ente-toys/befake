import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

const instrumentSerif = localFont({
  src: "./fonts/instrument-serif-latin-400.woff2",
  display: "swap",
  weight: "400",
  variable: "--font-instrument-serif",
});

const inter = localFont({
  src: "./fonts/inter-latin-variable.woff2",
  display: "swap",
  weight: "100 900",
  variable: "--font-inter",
});

const title = "BeFake";
const description = "A parody of the stuff we scroll through every day.";

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#000000', viewportFit: 'cover', interactiveWidget: 'resizes-content' };

export const metadata: Metadata = {
  title,
  description,
  metadataBase: new URL("https://befa.ke"),
  icons: {
    icon: [
      { url: '/favicon.ico?v=11', sizes: '16x16 32x32 48x48', type: 'image/x-icon' },
      { url: '/brand/favicon-16.png?v=11', sizes: '16x16', type: 'image/png' },
      { url: '/favicon.png?v=11', sizes: '32x32', type: 'image/png' },
      { url: '/brand/favicon-48.png?v=11', sizes: '48x48', type: 'image/png' },
      { url: '/icon.png?v=11', sizes: '512x512', type: 'image/png' },
    ],
    shortcut: '/favicon.ico?v=11',
    apple: { url: '/brand/apple-touch-icon.png?v=11', sizes: '180x180', type: 'image/png' },
  },
  openGraph: {
    title,
    description,
    siteName: "BeFake",
    url: "https://befa.ke",
    images: [{ url: "/meta.png?v=2", width: 1200, height: 630, alt: "BeFake smile and wordmark inside four white photo corners on black." }],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/meta.png?v=2"],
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
