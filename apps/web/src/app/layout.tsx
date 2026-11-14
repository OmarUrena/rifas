import type { Metadata } from "next";
import { ToastProvider } from "@/components/ui/toast";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Bernal Sorteos · República Dominicana", template: "%s | Bernal Sorteos" },
  applicationName: "Bernal Sorteos",
  description: "Conoce Bernal Sorteos. Cantidad a tu elección, números asignados por el servidor y verificación manual del pago.",
  robots: { index: false, follow: false },
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="es-DO"><body><ToastProvider>{children}</ToastProvider></body></html>;
}
