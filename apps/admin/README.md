# Panel administrativo — Bernal Sorteos

Aplicación Next.js independiente. Comparte API y datos con `apps/web`; no sirve
catálogo, checkout ni consulta pública. Las rutas continúan bajo `/admin`.

Desde la raíz del repositorio:

```powershell
pnpm install --frozen-lockfile
if (-not (Test-Path apps/admin/.env.local)) {
    Copy-Item apps/admin/.env.example apps/admin/.env.local
}
pnpm dev:admin
```

Configurar Auth del mismo proyecto Supabase de la API en el archivo local privado.
No sobrescribir un `.env.local` existente. Abrir `http://127.0.0.1:3002/admin`;
API en 3001 y web pública en 3000. `scripts/start-admin.ps1` permite `-Port`,
`-ApiBaseUrl` y `-PublicSiteOrigin`, sin modificar archivos de entorno.

Variables y publicación: [guía de Vercel](../../docs/DESPLIEGUE_VERCEL.md).
Ejemplo sin secretos: [.env.example](.env.example).

```powershell
pnpm --filter @sorteos/admin lint
pnpm --filter @sorteos/admin typecheck
pnpm --filter @sorteos/admin test
pnpm --filter @sorteos/admin build
```

El build de producción requiere `API_BASE_URL`, `WEB_ORIGIN` y
`PUBLIC_SITE_ORIGIN` válidos. Las credenciales Auth son necesarias para usar el
login. No contiene `DATABASE_URL`, `SUPABASE_STORAGE_KEY` ni secretos de checkout.
`PUBLIC_SITE_ORIGIN` se incorpora al build para los enlaces; reconstruir al cambiarla.

Login, renovación y logout usan Route Handlers del panel. Las cookies son HttpOnly,
SameSite Strict, Secure bajo HTTPS, sin Domain y limitadas a `/admin`. Cada petición
de negocio se autoriza de nuevo en NestJS. Login no crea administradores y conserva
TOTP reciente, allowlist y roles. Los comprobantes continúan por proxy privado
autenticado; un comprobante adjunto nunca confirma pago automáticamente.

Pruebas de integración con ambas aplicaciones: `pnpm test:m4`, `pnpm test:m5` y
`pnpm test:checkout:proxy` desde la raíz, con PostgreSQL local temporal y navegadores
Playwright instalados. En Windows puede usarse `scripts/test-backend-local.ps1`.
Los adaptadores de pruebas no certifican los servicios remotos.
