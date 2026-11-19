import type { Metadata, Viewport } from "next";
import { Syne, DM_Sans } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/store/store";
import { Toaster } from "sonner";

const syne = Syne({
  subsets: ["latin"],
  variable: "--font-syne",
  weight: ["400", "500", "600", "700", "800"],
});
const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm",
  weight: ["300", "400", "500", "600"],
});

export const metadata: Metadata = {
  title: "Spendly — Spends & Credits Tracker",
  description:
    "Track what you spend, log the credits you get back, and see your real net balance.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Spendly",
    statusBarStyle: "black-translucent",
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#0a0a0d",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  // Lets the dark chrome bleed into the notch / home-indicator areas.
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${syne.variable} ${dmSans.variable} font-dm antialiased`}
      >
        <StoreProvider>
          {children}
          <Toaster richColors position="top-center" offset={16} />
        </StoreProvider>
      </body>
    </html>
  );
}
