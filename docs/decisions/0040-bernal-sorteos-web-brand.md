# ADR 0040 — Identidad web Bernal Sorteos

Fecha: 2026-11-14. Estado: aceptada, implementación solicitada por el propietario.

## Contexto y decisión

El propietario entrega `Bernal_Sorteos_Kit_Logo_Web.zip` y autoriza integrar sus
elementos. Se utiliza el redibujo vectorial del kit, sin alterar sus trazados ni
inferir instrucciones del archivo LEEME. El logo horizontal para fondo oscuro
reemplaza la marca provisional en encabezado y pie. El isotipo B sustituye las
iniciales AS en el acceso y panel administrativo. El nombre visible en inicio,
administración y metadatos pasa a Bernal Sorteos.

Los SVG se sirven localmente sin rasterizar, con proporción original, dimensiones
explícitas y alternativa textual. El encabezado carga el logo sin demora; el pie
usa carga diferida. La variante para fondo claro queda disponible como recurso,
pero los espacios actuales de marca tienen fondo oscuro. Se conservan las fuentes
del sitio, el tema público reversible y la paleta de controles existentes.

Next.js registra automáticamente `src/app/favicon.ico`, `icon.svg` (símbolo
simplificado) y `apple-icon.png` (PNG de 256 px del kit). No se añaden manifiestos
ni se presenta el sitio como una aplicación instalable. Las vistas previas del
encabezado y los PNG redundantes no se publican. No se cambian identificadores
internos del proyecto ni nombres de factores TOTP previamente registrados.

## Alcance y recuperación

Cambio visual del frontend existente, sin hito funcional nuevo, contrato,
migraciones, datos o variables de entorno. No implica despliegue ni escrituras
remotas. Recuperación mediante reversión del commit de identidad.

## Verificación

Verificación local actual del 2026-11-14:

- `npm run lint --workspace @sorteos/web`: aprobado, sin advertencias de lint.
- `npm run typecheck --workspace @sorteos/web`: aprobado.
- `npm run test --workspace @sorteos/web`: 74 pruebas aprobadas en 12 archivos.
- `npm run build --workspace @sorteos/web`: compilación de producción aprobada.
- `npm run test:e2e --workspace @sorteos/web -- tests/e2e/foundation.spec.ts --project=mobile --project=tablet --project=desktop`:
  21 pruebas aprobadas; navegación, teclado, accesibilidad y ausencia de
  desbordamiento en inicio, catálogo, detalle, ayuda y acceso administrativo.
- Comprobación adicional en Chromium a 320, 360, 768, 1024 y 1280 px: sin
  desbordamiento ni superposición del logo con la navegación; título Bernal
  Sorteos, logo en pie e iconos ICO/SVG/Apple presentes y HTTP 200. Isotipo del
  acceso administrativo cargado y enlace con nombre accesible.

Capturas locales revisadas en `.tmp/bernal-home-360.png` y
`.tmp/bernal-home-1280.png`; las pruebas conservan capturas por ruta en
`apps/web/test-results/` (artefactos ignorados por Git). Se observaron avisos
de Next.js sobre LCP de una foto DEMO del catálogo, ajena a los recursos de marca.
La comprobación de navegador utiliza un servidor DEMO aislado; no valida un
despliegue remoto ni transacciones reales. No se ejecutó regresión de backend
porque no cambian servicios, contrato ni datos.
