import type { Metadata, Viewport } from "next";
import { Schibsted_Grotesk } from "next/font/google";
import "./globals.css";
import { PortalProvider } from "@/components/portal/PortalProvider";
import { Shell } from "@/components/portal/Shell";
import { getPortalData } from "@/lib/notion";

const schibsted = Schibsted_Grotesk({
  subsets: ["latin"],
  variable: "--font-schibsted",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "Winter 2026 class portal, IPE", template: "%s, Winter 2026 class portal" },
  description: "What is due next for the IPE section, where it is, and what to study.",
};

export const viewport: Viewport = {
  themeColor: "#a9e6bd",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const revalidate = 300;

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const data = await getPortalData();
  return (
    <html lang="en" className={schibsted.variable}>
      <body>
        <PortalProvider data={data}>
          <Shell>{children}</Shell>
        </PortalProvider>
      </body>
    </html>
  );
}
