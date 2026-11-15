import { notFound, redirect } from "next/navigation";
import { readEnvironment } from "@/lib/config";

export const dynamic = "force-dynamic";

// Compatibility for saved page links only. No Auth handler or admin API lives here.
export default async function LegacyAdmin({ params }: { params: Promise<{ path?: string[] }> }) {
  const { path = [] } = await params;
  const { adminOrigin } = readEnvironment(process.env);
  if (!adminOrigin || ["api", "auth"].includes(path[0] ?? "")) notFound();
  redirect(`${adminOrigin}/admin${path.length ? "/" + path.map(encodeURIComponent).join("/") : ""}`);
}
