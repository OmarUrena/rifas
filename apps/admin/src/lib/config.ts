type EnvironmentInput = Record<string, string | undefined>;

export function localLoginTest(env: EnvironmentInput, now = Date.now()) {
  const expiry = env.ADMIN_LOGIN_WITHOUT_TOTP_UNTIL;
  if (!expiry || !["development", "test"].includes(env.NODE_ENV ?? "")
    || (env.APP_ENV && !["development", "test"].includes(env.APP_ENV))) return undefined;
  const { appEnv, mode, apiBaseUrl } = readEnvironment(env);
  if (!["development", "test"].includes(appEnv) || mode !== "live" || !apiBaseUrl || !env.WEB_ORIGIN) return undefined;
  const expiresAt = Date.parse(expiry);
  if (!Number.isFinite(expiresAt) || expiresAt <= now) return undefined;
  try {
    const web = new URL(env.WEB_ORIGIN), api = new URL(apiBaseUrl);
    const loopback = (url: URL) => url.protocol === "http:" && ["127.0.0.1", "localhost", "[::1]"].includes(url.hostname);
    if (!loopback(web) || !loopback(api) || web.origin !== env.WEB_ORIGIN) return undefined;
  } catch { return undefined; }
  return { expiresAt };
}

export function adminLoginDestination(mfaRequired: boolean, env: EnvironmentInput, now = Date.now()) {
  return !mfaRequired ? "/admin/ordenes" : localLoginTest(env, now) ? "/admin/prueba-acceso" : "/admin/mfa";
}

export function readAdminEnvironment(env: EnvironmentInput) {
  const { mode, appEnv } = readEnvironment(env);
  if (mode !== "live" || !env.SUPABASE_URL || !env.SUPABASE_PUBLISHABLE_KEY) return undefined;
  const url = new URL(env.SUPABASE_URL);
  if (url.username || url.password || url.search || url.hash || url.pathname !== "/" || (url.protocol !== "https:" && !(appEnv === "test" && url.protocol === "http:" && ["localhost", "127.0.0.1"].includes(url.hostname)))) throw new Error("SUPABASE_URL administrativo debe ser un origen HTTPS sin credenciales.");
  if (!/^sb_publishable_[A-Za-z0-9_-]+$/.test(env.SUPABASE_PUBLISHABLE_KEY)) throw new Error("La web administrativa requiere una clave publicable de Supabase, nunca una clave secreta o service_role.");
  return { url: url.origin, publishableKey: env.SUPABASE_PUBLISHABLE_KEY };
}

export function readEnvironment(env: EnvironmentInput) {
  const mode = env.API_MODE ?? "live";
  const appEnv = env.APP_ENV ?? (env.NODE_ENV === "development" ? "development" : "production");
  if (!["development", "test", "staging", "production"].includes(appEnv)) throw new Error("APP_ENV no válido.");
  if (!["live", "mock"].includes(mode) || (mode === "mock" && (env.NODE_ENV === "production" || !["development", "test"].includes(appEnv)))) throw new Error("API_MODE no válido.");
  let apiBaseUrl: string | undefined;
  if (env.API_BASE_URL) {
    const url = new URL(env.API_BASE_URL);
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password || url.search || url.hash || url.pathname.replace(/\/$/, "") !== "/api/v1" || (["staging", "production"].includes(appEnv) && url.protocol !== "https:")) throw new Error("API_BASE_URL debe ser una URL segura con /api/v1.");
    apiBaseUrl = url.toString().replace(/\/$/, "");
  }
  return { mode, appEnv, apiBaseUrl };
}

export function readPublicSiteOrigin(env: EnvironmentInput) {
  const { appEnv } = readEnvironment(env);
  const local = ["development", "test"].includes(appEnv);
  const raw = env.PUBLIC_SITE_ORIGIN ?? (local ? "http://127.0.0.1:3000" : "");
  if (!raw) throw new Error("PUBLIC_SITE_ORIGIN es obligatoria en el panel desplegado.");
  const url = new URL(raw);
  if (url.origin !== raw || url.username || url.password || (url.protocol !== "https:" && !(local && url.protocol === "http:" && ["127.0.0.1", "localhost", "[::1]"].includes(url.hostname)))) throw new Error("PUBLIC_SITE_ORIGIN debe ser un origen HTTPS exacto, sin barra final.");
  if (raw === env.WEB_ORIGIN) throw new Error("PUBLIC_SITE_ORIGIN debe ser distinto del origen administrativo.");
  return raw;
}

export function readAdminOrigin(env: EnvironmentInput) {
  const { appEnv } = readEnvironment(env);
  const local = ["development", "test"].includes(appEnv);
  const raw = env.WEB_ORIGIN ?? (local ? "http://127.0.0.1:3002" : "");
  if (!raw) throw new Error("WEB_ORIGIN es obligatoria en el panel desplegado.");
  const url = new URL(raw);
  if (url.origin !== raw || url.username || url.password || (url.protocol !== "https:" && !(local && url.protocol === "http:" && ["127.0.0.1", "localhost", "[::1]"].includes(url.hostname)))) throw new Error("WEB_ORIGIN debe ser el origen administrativo HTTPS exacto, sin barra final.");
  return raw;
}
