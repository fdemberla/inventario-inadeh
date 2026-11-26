import React from "react";
import { ThemeModeScript } from "flowbite-react";
import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, Roboto_Condensed } from "next/font/google";
import "./globals.css";
import { Toaster } from "react-hot-toast";
import ServiceWorkerRegister from "./components/ServiceWorkerRegister";
import { Providers } from "./components/Providers";
import { withBasePath } from "@/lib/utils";

// INADEH brand typography (Manual de Identidad Corporativa 2022):
// Roboto Condensed = main family (body and interface),
// Barlow Condensed = complementary family (headings).
const robotoCondensed = Roboto_Condensed({
  variable: "--font-roboto-condensed",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  display: "swap",
});

const barlowCondensed = Barlow_Condensed({
  variable: "--font-barlow-condensed",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Inventario INADEH",
  description:
    "Sistema de inventario del Instituto Nacional de Formación Profesional y Capacitación para el Desarrollo Humano (INADEH).",
  generator: "Next.js",
  manifest: withBasePath("/manifest.json"),
  keywords: ["INADEH", "inventario", "almacenes", "depósitos"],
  authors: [
    {
      name: "fdemberla",
      url: "https://www.linkedin.com/in/fdemberla/",
    },
  ],
  icons: [
    { rel: "apple-touch-icon", url: withBasePath("/icons/icons-128.png") },
    { rel: "icon", url: withBasePath("/icons/icons-128.png") },
    { rel: "icon", url: withBasePath("/icons/icons-192.png") },
    { rel: "icon", url: withBasePath("/icons/icons-256.png") },
    { rel: "icon", url: withBasePath("/icons/icons-512.png") },
  ],
};

export const viewport: Viewport = {
  themeColor: "#004A98", // Azul INADEH
  width: "device-width",
  initialScale: 1,
  minimumScale: 1,
  shrinkToFit: "no",
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <head>
        <meta name="mobile-web-app-capable" content="yes" />
      </head>
      <body
        className={`${robotoCondensed.variable} ${barlowCondensed.variable} min-h-screen bg-canvas font-sans text-fg antialiased`}
      >
        <Providers>
          <ThemeModeScript />
          {children}
          <Toaster />
          <ServiceWorkerRegister />
        </Providers>
      </body>
    </html>
  );
}
