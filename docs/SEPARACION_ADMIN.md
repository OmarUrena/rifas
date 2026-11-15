# Separación del panel administrativo

Fecha: 2026-11-15. Trabajo local en `main`, por solicitud del propietario.

## Implementación

- `apps/web`: catálogo, compra con comprobante, consulta y recuperación públicas.
- `apps/admin`: aplicación Next.js independiente con login, MFA, revisión, rifas,
  premios, reportes y BFF administrativo bajo `/admin/...`.
- `packages/ui`: componentes, marca, números bendecidos y formatos reutilizados.
- Una sola API NestJS, cliente generado y base de datos; sin cambios de contrato,
  SQL, migraciones, usuarios, factores MFA o archivos remotos.
- Build y variables propios, configuración Vercel en ambos proyectos Next.js,
  launcher `pnpm dev:admin`, CI y comprobación de bundles para ambas aplicaciones.
- Redirección opcional de páginas antiguas con `ADMIN_ORIGIN`; Auth y API antiguos
  ya no se procesan ni se redirigen desde la web pública.

Las variables y el orden de transición están en la
[guía de despliegue](DESPLIEGUE_VERCEL.md). Decisión y recuperación:
[ADR 0042](decisions/0042-separate-admin-app.md).

## Verificación de esta entrega

Resultados locales actuales (Node.js 24.13.0, pnpm 10.28.2 y PostgreSQL 18):

| Comando | Resultado |
| --- | --- |
| `pnpm install --offline --frozen-lockfile --ignore-scripts` | Correcto; se reutilizan versiones existentes del lockfile. |
| `pnpm lint` | Correcto para API y cliente. |
| `pnpm --filter @sorteos/web lint` | Correcto. |
| `pnpm --filter @sorteos/admin lint` | Correcto. |
| `pnpm --filter @sorteos/ui lint` | Correcto. |
| `pnpm typecheck` | Correcto en las cinco unidades con TypeScript. |
| `pnpm --filter @sorteos/web test:core` | 6 pruebas correctas. |
| `pnpm --filter @sorteos/web test` | 58 pruebas correctas. |
| `pnpm --filter @sorteos/admin test` | 20 pruebas correctas. |
| Build web con variables de producción de prueba | Correcto; rutas públicas y compatibilidad `/admin/[[...path]]`, sin handlers administrativos. |
| Build panel con variables de producción de prueba | Correcto; rutas administrativas, sin catálogo ni checkout. |
| `pnpm generate:api` + diff de OpenAPI/cliente | Correcto, sin diferencias. |
| `pnpm test:m4` con PostgreSQL temporal | 19 pruebas correctas; compra, revisión, MFA, revocación, idempotencia, límites de despliegue y Chromium/Firefox/WebKit. |
| `pnpm test:m5` con PostgreSQL temporal | 5 pruebas correctas; alta con imagen, publicación, compra, pausa/cierre, conciliación, indicadores y CSV privado entre ambas aplicaciones. |
| `pnpm test:stage4` con PostgreSQL temporal | Correcto: resultado manual, adjudicación y entrega desde el panel, en escritorio/móvil. |
| `pnpm test:checkout:proxy` con PostgreSQL temporal | Correcto: compra con comprobante, recuperación idempotente y confirmación móvil/escritorio usando el relay web/API previsto para Vercel. |
| Login administrativo móvil/escritorio con axe | Correcto en ambos tamaños; sin violaciones WCAG 2 A/AA y 2.1 AA ni desbordamiento. |
| `pnpm --filter @sorteos/web test:e2e --project=mobile --project=desktop` | 34 pruebas correctas; accesibilidad, teclado, imágenes y navegación responsive. |
| `pnpm verify:delivery` | PASS: ambos builds presentes; 38 archivos de bundle inspeccionados, sin secretos detectados; enlaces y migraciones locales válidos. |

Los builds utilizan URLs reservadas de prueba; no certifican Auth/Storage reales.
Los recorridos integrados usan NestJS/PostgreSQL reales en loopback y adaptadores
locales de protocolo Auth/Storage, igual que las pruebas existentes.
Se ejecutaron con el wrapper siguiente, sustituyendo `<comando>` por `test:m4`,
`test:m5`, `test:stage4` o `test:checkout:proxy`. Crea y detiene un clúster local
independiente por ejecución; no usa la conexión de producción.

```powershell
powershell -NoProfile -File scripts/test-backend-local.ps1 -PgBin 'C:/Program Files/PostgreSQL/18/bin' -Port 54349 -PasswordAuthentication -TestScript <comando>
```

La primera integración detectó referencias de pruebas al servidor unificado y una
espera insuficiente durante compilación fría de un servidor nuevo; se corrigieron.
También se actualizó la expectativa de rechazo del antiguo POST administrativo a
404, sin redirección. La ejecución pública iniciada con las expectativas anteriores
de login se detuvo expresamente para adaptar esas comprobaciones al nuevo límite;
el acceso administrativo y su accesibilidad se comprueban en la integración del panel.
No se introdujeron skips.

La instalación inicial contra npm encontró un problema de CA local. Se preservó
TLS, sin desactivar verificación; el lockfile y las dependencias ya instaladas
permitieron continuar con instalación congelada offline, sin actualizar versiones.

## Límites y siguiente paso

No se modificaron `.env.local` existentes, variables Vercel ni datos Supabase.
No se ejecutó push ni despliegue. No se declara M7 completado ni preparación
para ventas reales por estas comprobaciones locales.

Crear/configurar el proyecto Vercel de `apps/admin`, publicar primero el panel y
verificar Auth/Storage reales en el entorno autorizado. Después configurar
`ADMIN_ORIGIN` y publicar la web pública conservando su dominio, API y secreto de
checkout. Coordinar el primer push para evitar que la web se promueva antes del
panel. No hace falta una migración o seed nuevo: se conservan los existentes.
