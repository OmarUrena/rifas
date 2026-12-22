import { brandName } from "@sorteos/ui/brand";
import type { Metadata } from "next";
import { ToastProvider } from "@/components/ui/toast";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: process.env.WEB_ORIGIN ? new URL(process.env.WEB_ORIGIN) : undefined,
  title: { default: `${brandName} · República Dominicana`, template: `%s | ${brandName}` },
  applicationName: brandName,
  description: `Explora las rifas de ${brandName} en República Dominicana. Elige la cantidad de boletos, recibe números al azar y consulta el estado de tu orden.`,
  robots: { index: false, follow: false },
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="es-DO"><body><ToastProvider>{children}</ToastProvider></body></html>;
}
