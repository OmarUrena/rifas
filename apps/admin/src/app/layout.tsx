import { brandName } from "@sorteos/ui/brand";
import type { Metadata } from "next";
import { ToastProvider } from "@sorteos/ui/toast";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: `Administración | ${brandName}`, template: `%s | ${brandName}` },
  applicationName: `${brandName} · Administración`,
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="es-DO"><body className="admin-app"><ToastProvider>{children}</ToastProvider></body></html>;
}
