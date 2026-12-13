import type { Metadata, Viewport } from "next";
import { Inter, Roboto_Condensed } from "next/font/google";
import { Providers } from "@/app/providers";
import "./globals.css";

/**
 * Tipografía centralizada (los tokens viven en globals.css):
 * - Inter: textos, navegación, botones, formularios y etiquetas (también la del logotipo).
 * - Roboto Condensed: títulos, encabezados y cifras grandes.
 */
const body = Inter({ subsets: ["latin"], variable: "--font-body", display: "swap", weight: ["400", "500", "600", "700"] });
const heading = Roboto_Condensed({
  subsets: ["latin"],
  variable: "--font-heading",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: { default: "GameVault UCN", template: "%s · GameVault UCN" },
  description: "Tienda digital de videojuegos GameVault UCN: explora, compra y arma tu biblioteca.",
};

export const viewport: Viewport = {
  themeColor: "#070b14",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${body.variable} ${heading.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-brand-600 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        >
          Saltar al contenido principal
        </a>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
