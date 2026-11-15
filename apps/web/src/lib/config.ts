type EnvironmentInput = Record<string, string | undefined>;

export function readEnvironment(env: EnvironmentInput) {
  const checkoutProxyEnabled = env.CHECKOUT_PROXY_ENABLED ?? "false";
  if (!["true", "false"].includes(checkoutProxyEnabled)) throw new Error("CHECKOUT_PROXY_ENABLED debe ser true o false.");
  const mode = env.API_MODE ?? "live";
  const appEnv = env.APP_ENV ?? (env.NODE_ENV === "development" ? "development" : "production");
  if (!["development", "test", "staging", "production"].includes(appEnv)) throw new Error("APP_ENV no válido.");
  if (mode !== "live" && mode !== "mock") throw new Error("API_MODE debe ser live o mock.");
  if (mode === "mock" && (env.NODE_ENV === "production" || !["development", "test"].includes(appEnv))) {
    throw new Error("El modo mock está prohibido en builds de producción y staging.");
  }
  const raw = env.API_BASE_URL;
  // F0 can build an offline shell without API configuration. No client is initialized here.
  let apiBaseUrl: string | undefined;
  if (raw) {
    const url = new URL(raw);
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password || url.search || url.hash || url.pathname.replace(/\/$/, "") !== "/api/v1") {
      throw new Error("API_BASE_URL debe ser un origen HTTP(S) con ruta /api/v1, sin credenciales.");
    }
    if (["staging", "production"].includes(appEnv) && url.protocol !== "https:") throw new Error("La API requiere HTTPS en staging/producción.");
    apiBaseUrl = url.toString().replace(/\/$/, "");
  }
  let receiptMaxBytes = Number(env.RECEIPT_MAX_BYTES ?? 5242880);
  if (!Number.isSafeInteger(receiptMaxBytes) || receiptMaxBytes < 1 || receiptMaxBytes > 10485760) throw new Error("RECEIPT_MAX_BYTES debe ser un entero entre 1 y 10485760, coherente con la API.");
  if (checkoutProxyEnabled === "true") {
    // Leave room for multipart fields under Vercel Functions' 4.5 MB body limit.
    if (env.VERCEL === "1") receiptMaxBytes = Math.min(receiptMaxBytes, 4194304);
    if (!apiBaseUrl || !/^[a-f0-9]{64}$/.test(env.CHECKOUT_PROXY_SECRET ?? "")) throw new Error("El proxy requiere API_BASE_URL y CHECKOUT_PROXY_SECRET de 64 caracteres hexadecimales.");
    const web = new URL(env.WEB_ORIGIN ?? "");
    if (web.origin !== env.WEB_ORIGIN || !["http:", "https:"].includes(web.protocol) || web.origin === new URL(apiBaseUrl).origin
      || (["staging", "production"].includes(appEnv) && web.protocol !== "https:")) throw new Error("WEB_ORIGIN debe ser el origen web exacto, distinto de la API y HTTPS en producción.");
  }
  let adminOrigin: string | undefined;
  if (env.ADMIN_ORIGIN) {
    const url = new URL(env.ADMIN_ORIGIN);
    const local = ["development", "test"].includes(appEnv) && url.protocol === "http:" && ["127.0.0.1", "localhost", "[::1]"].includes(url.hostname);
    if (url.origin !== env.ADMIN_ORIGIN || url.username || url.password || (url.protocol !== "https:" && !local) || url.origin === env.WEB_ORIGIN) throw new Error("ADMIN_ORIGIN debe ser un origen HTTPS exacto, distinto de la web, sin barra final.");
    adminOrigin = url.origin;
  }
  return { mode, appEnv, apiBaseUrl, receiptMaxBytes, adminOrigin, checkoutProxyEnabled: checkoutProxyEnabled === "true" } as const;
}
