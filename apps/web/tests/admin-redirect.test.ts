import { afterEach, expect, test, vi } from "vitest";
import { readEnvironment } from "@/lib/config";
import LegacyAdmin from "@/app/admin/[[...path]]/page";

vi.mock("next/navigation", () => ({
  redirect: (url: string) => { throw new Error("REDIRECT:" + url); },
  notFound: () => { throw new Error("NOT_FOUND"); },
}));
afterEach(() => vi.unstubAllEnvs());

test("los enlaces antiguos conservan la página y no reenvían parámetros privados", async () => {
  vi.stubEnv("APP_ENV", "production");
  vi.stubEnv("ADMIN_ORIGIN", "https://admin.example.test");
  await expect(LegacyAdmin({ params: Promise.resolve({ path: ["ordenes", "demo"] }) })).rejects.toThrow("REDIRECT:https://admin.example.test/admin/ordenes/demo");
  await expect(LegacyAdmin({ params: Promise.resolve({}) })).rejects.toThrow("REDIRECT:https://admin.example.test/admin");
});

test("el sitio público no redirige Auth ni la API administrativa", async () => {
  vi.stubEnv("ADMIN_ORIGIN", "https://admin.example.test");
  for (const path of [["auth", "login"], ["api", "orders"]]) {
    await expect(LegacyAdmin({ params: Promise.resolve({ path }) })).rejects.toThrow("NOT_FOUND");
  }
  vi.stubEnv("ADMIN_ORIGIN", "");
  await expect(LegacyAdmin({ params: Promise.resolve({ path: ["login"] }) })).rejects.toThrow("NOT_FOUND");
});

test("el destino del panel exige un origen exacto HTTPS y evita bucles", () => {
  for (const value of ["http://admin.example.test", "https://admin.example.test/", "https://admin.example.test/admin", "https://user:secret@admin.example.test", "https://admin.example.test?token=secret", "https://public.example.test"]) {
    expect(() => readEnvironment({ APP_ENV: "production", WEB_ORIGIN: "https://public.example.test", ADMIN_ORIGIN: value })).toThrow();
  }
  expect(readEnvironment({ APP_ENV: "development", ADMIN_ORIGIN: "http://127.0.0.1:3002" }).adminOrigin).toBe("http://127.0.0.1:3002");
});
