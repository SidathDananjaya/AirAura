import type { Metadata, Viewport } from "next";
import { Inter, Outfit } from "next/font/google";
import { Providers } from "./providers";
import { Footer } from "@/components/Footer";
import { THEME_STORAGE_KEY } from "@/lib/themeStore";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const outfit = Outfit({ subsets: ["latin"], variable: "--font-display", display: "swap", weight: ["300", "400", "500", "600", "700"] });

export const metadata: Metadata = {
  title: "AirAura · Know your air. Breathe easy.",
  description:
    "AirAura tells you in seconds whether the air outside is safe to breathe today: live AQI, pollutants, pollen, UV and the best hour to go outside.",
  applicationName: "AirAura",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#050a14" },
    { media: "(prefers-color-scheme: light)", color: "#edf2f6" },
  ],
};

/**
 * Runs before first paint:
 * 1. Adds the `dark` class only if the visitor saved "dark" (light is the default; no theme flash).
 * 2. Removes comment and whitespace-only text nodes from <head>, which Netlify injects on
 *    *.netlify.app URLs and which otherwise break hydration (React error #418).
 */
const bootScript = `(function(){try{if(localStorage.getItem(${JSON.stringify(
  THEME_STORAGE_KEY,
)})==="dark")document.documentElement.classList.add("dark")}catch(e){}try{for(var n=document.head.firstChild;n;){var x=n.nextSibling;if(n.nodeType===8||(n.nodeType===3&&!n.nodeValue.trim()))n.remove();n=x}}catch(e){}})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${outfit.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      {/* Extensions such as Grammarly add attributes to <body> before React hydrates. */}
      <body suppressHydrationWarning>
        <Providers>
          <div className="relative flex min-h-dvh flex-col">
            {children}
            <Footer />
          </div>
        </Providers>
      </body>
    </html>
  );
}
