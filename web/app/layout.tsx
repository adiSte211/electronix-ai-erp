import type { Metadata, Viewport } from "next";
import { Heebo } from "next/font/google";
import "./globals.css";
import { A11Y_BOOTSTRAP_SCRIPT } from "@/lib/a11y-prefs";
import { Preloader } from "@/components/site/Preloader";
import { A11yToolbar } from "@/components/site/A11yToolbar";
import { CookieBar } from "@/components/site/CookieBar";
import { ToastProvider } from "@/components/ui/Toast";

// Self-hosted at build time by next/font (no request to Google at runtime).
const heebo = Heebo({
  subsets: ["hebrew", "latin"],
  display: "swap",
  variable: "--font-heebo",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3300";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "אלקטרוניקס | חנות אביזרי אלקטרוניקה אונליין",
    template: "%s | אלקטרוניקס",
  },
  description:
    "אוזניות אלחוטיות, רמקולי בלוטות', שעונים חכמים, מטענים מהירים וסוללות ניידות. השאירו פרטים ונחזור אליכם עם כל המידע על המוצר.",
  applicationName: "אלקטרוניקס",
  openGraph: {
    type: "website",
    locale: "he_IL",
    siteName: "אלקטרוניקס",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "אלקטרוניקס, חנות אביזרי אלקטרוניקה אונליין" }],
  },
  twitter: { card: "summary_large_image", images: ["/og.png"] },
};

export const viewport: Viewport = {
  themeColor: "#F5F7FA",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="he" dir="rtl" className={heebo.variable} suppressHydrationWarning>
      <head>
        {/* Applies saved accessibility preferences before first paint (no flash). */}
        <script dangerouslySetInnerHTML={{ __html: A11Y_BOOTSTRAP_SCRIPT }} />
      </head>
      <body className="min-h-dvh font-sans">
        <a href="#main" className="skip-link">
          דלג לתוכן הראשי
        </a>
        <Preloader />
        <ToastProvider>{children}</ToastProvider>
        <A11yToolbar />
        <CookieBar />
      </body>
    </html>
  );
}
