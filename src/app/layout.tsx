import type { Metadata } from "next"
import "./globals.css"
import { Providers } from "@/components/providers"

export const metadata: Metadata = {
  title: "Landlord Watch | Monitoriza la inversión inmobiliaria",
  description: "Visualiza en un mapa las zonas compradas por fondos de inversión y observa cómo afectan a los precios del alquiler en España y Portugal.",
  keywords: ["fondos de inversión", "vivienda", "alquiler", "mapa", "España", "Portugal", "inmobiliario"],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es">
      <body className="antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
