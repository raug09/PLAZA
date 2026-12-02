import type { Metadata, Viewport } from "next";
import { Chewy, Montserrat } from "next/font/google";
import "./globals.css";

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
});

const chewy = Chewy({
  variable: "--font-chewy",
  weight: "400",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  themeColor: "#0c0a12",
};

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "PLAZA · Esencia artesanal",
    template: "%s · PLAZA",
  },
  description:
    "Joyería, bisutería y tufting hechos a mano en Guarne, Antioquia. Envíos a toda Colombia.",
  openGraph: {
    title: "PLAZA · Esencia artesanal",
    description: "Joyería, bisutería y tufting hechos a mano en Guarne, Antioquia.",
    images: [{ url: "/brand/share.png", width: 1200, height: 630, alt: "PLAZA · Esencia artesanal" }],
    locale: "es_CO",
    siteName: "PLAZA",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "PLAZA · Esencia artesanal",
    description: "Joyería, bisutería y tufting hechos a mano en Guarne, Antioquia.",
    images: ["/brand/share.png"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${montserrat.variable} ${chewy.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
