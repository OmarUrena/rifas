# Web pública — Bernal Sorteos

Next.js para catálogo, rifas, cantidad/pre-reserva, compra con comprobante,
confirmación protegida y consulta pública limitada. El panel administrativo se
ejecuta desde [apps/admin](../admin/README.md).

Desde la raíz con Node.js 24 y pnpm 10.28.2: instalar con
`pnpm install --frozen-lockfile`, iniciar `pnpm dev:api` y, en otra terminal,
`pnpm dev:web`. Abrir http://127.0.0.1:3000/rifas.

Configurar el archivo privado local a partir de [.env.example](.env.example), sin
sobrescribir uno existente. El launcher permite `-Port`, `-ApiBaseUrl`,
`-AdminOrigin` y `-Demo`, sin modificar archivos de entorno.

## Rutas

| Ruta | Función |
| --- | --- |
| `/`, `/rifas` | Catálogo conectado a la API. |
| `/rifas/[slug]` | Detalle, reglas, premios y disponibilidad. |
| `/rifas/[slug]/participar` | Cantidad, hold sin números y envío único de orden + comprobante. |
| `/rifas/[slug]/bendecidos` | Números configurados, sin beneficiarios privados. |
| `/orden/confirmacion` | Orden/números solo con autorización de la sesión invitada. |
| `/orden/recuperar` | Recuperación idempotente de envío ambiguo. |
| `/consultar-boletos` | Resumen censurado por rifa/teléfono, una fila por orden no cancelada. |
| `/ayuda`, `/privacidad` | Ayuda y tratamiento de datos. |
| `/admin/...` | Compatibilidad GET si existe ADMIN_ORIGIN. No contiene login ni panel. |

Sin archivo válido no se crea orden. La confirmación inicial mantiene pago pendiente;
la revisión manual ocurre en el panel. La API necesita inventario, rifa publicada,
cuentas configuradas y Storage privado para probar la compra. No usar transferencias
ni cuentas reales en pruebas.

## Configuración y pruebas

Variables: API_BASE_URL, API_MODE, APP_ENV, WEB_ORIGIN, ADMIN_ORIGIN,
PUBLIC_PRIZE_IMAGE_BASE_URL, RECEIPT_MAX_BYTES y, con relay activo,
CHECKOUT_PROXY_ENABLED / CHECKOUT_PROXY_SECRET. HTTP_DNS_FAMILY solo configura
HTTP de servidor. La web ya no usa Auth Supabase ni acceso SQL/Storage privilegiado.

En dominios separados de Vercel, conservar el proxy de checkout y el secreto
compartido con la API. Mantener el host público conserva las sesiones invitadas.

[Guía completa de Vercel y variables](../../docs/DESPLIEGUE_VERCEL.md).
[Decisión y compatibilidad](../../docs/decisions/0042-separate-admin-app.md).

Desde la raíz:

```powershell
pnpm --filter @sorteos/web lint
pnpm --filter @sorteos/web typecheck
pnpm --filter @sorteos/web test:core
pnpm --filter @sorteos/web test
pnpm --filter @sorteos/web build
pnpm --filter @sorteos/web test:e2e
```

Pruebas administrativas unitarias: apps/admin/tests. Los harness integrados siguen
en apps/web/tests/integration porque prueban ambos consumidores; ahora inician dos
servidores Next.js y NestJS/PostgreSQL. Usar `pnpm test:m4`, `pnpm test:m5` y
`pnpm test:checkout:proxy` con PostgreSQL temporal y navegadores instalados.
Todas las escrituras y autorizaciones de negocio siguen en NestJS.
