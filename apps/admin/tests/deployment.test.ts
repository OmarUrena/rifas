import { expect, test } from "vitest";
import { readAdminOrigin, readEnvironment, readPublicSiteOrigin } from "@/lib/config";

test("el panel valida sus dos orígenes sin depender de variables del checkout", () => {
  const env = { APP_ENV: "production", WEB_ORIGIN: "https://admin.example.test", PUBLIC_SITE_ORIGIN: "https://public.example.test", API_BASE_URL: "https://api.example.test/api/v1" };
  expect(readAdminOrigin(env)).toBe(env.WEB_ORIGIN);
  expect(readPublicSiteOrigin(env)).toBe(env.PUBLIC_SITE_ORIGIN);
  expect(readEnvironment({ ...env, CHECKOUT_PROXY_ENABLED: "true", CHECKOUT_PROXY_SECRET: "" }).apiBaseUrl).toBe(env.API_BASE_URL);
  for (const value of ["http://public.example.test", "https://public.example.test/", "https://public.example.test/rifas", "https://user:secret@public.example.test", env.WEB_ORIGIN]) {
    expect(() => readPublicSiteOrigin({ ...env, PUBLIC_SITE_ORIGIN: value })).toThrow();
  }
  for (const value of ["", "http://admin.example.test", "https://admin.example.test/", "https://admin.example.test/admin"]) {
    expect(() => readAdminOrigin({ ...env, WEB_ORIGIN: value })).toThrow();
  }
  expect(() => readPublicSiteOrigin({ APP_ENV: "production" })).toThrow();
});
