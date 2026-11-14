# ADR 0041 — Plus Jakarta Sans para la web pública

Fecha: 2026-11-14. Estado: aceptada por el propietario.

## Decisión y alcance

La identidad Bernal Sorteos utiliza Plus Jakarta Sans como familia pública única.
Los títulos h1–h3 usan el archivo variable local existente en peso 700. Se retira
la excepción de peso 600 de portada y se muestran sus énfasis sin cursiva,
conservando el color de acento. Textos, botones, menús y formularios mantienen la
misma familia que ya utilizaban y sus pesos funcionales.

Se elimina la importación de Playfair Display normal/cursiva del layout público
y sus referencias CSS. Los archivos originales y licencias se conservan como
recurso histórico; no se envían al navegador. El logotipo conserva sus trazados.
La paleta pública original sigue siendo seleccionable, con la nueva tipografía.
El panel administrativo conserva su familia y presentación independientes.

Ajuste visual solicitado del frontend existente, sin hito funcional nuevo,
variables, contrato, servicios ni migraciones. Sin despliegue ni escrituras
remotas. Recuperación mediante reversión del commit de tipografía.

## Verificación

Verificación local actual del 2026-11-14:

- `npm run lint --workspace @sorteos/web`: aprobado, sin advertencias de lint.
- `npm run typecheck --workspace @sorteos/web`: aprobado.
- `npm run build --workspace @sorteos/web`: compilación de producción aprobada.
- `npm run test:e2e --workspace @sorteos/web -- tests/e2e/foundation.spec.ts --project=mobile --project=tablet --project=desktop`:
  21 pruebas aprobadas en Chromium móvil, tablet y escritorio, con navegación,
  teclado, axe WCAG AA y ausencia de desbordamiento en inicio, catálogo,
  detalle, ayuda y acceso administrativo.
- Comprobación adicional de portada en Chromium a 320, 360, 768, 1024 y
  1280 px: títulos y texto comparten familia, todos los h1–h3 usan peso 700,
  los énfasis mantienen peso 700 y estilo normal, se carga un solo archivo de
  fuente y no hay desbordamiento horizontal.
- Capturas de 360 y 1280 px revisadas visualmente, disponibles en
  `.tmp/jakarta-home-360.png` y `.tmp/jakarta-home-1280.png`. Las capturas
  de navegación se guardan en `apps/web/test-results/`; ambos son artefactos
  locales ignorados por Git.

Los navegadores usan un servidor DEMO aislado; no se ha desplegado ni validado
en remoto. No se añadieron tests unitarios para este cambio visual reversible,
ni se repitió regresión de backend porque no cambian servicios ni datos. Next.js
emitió avisos de LCP de fotos DEMO existentes, ajenos a la tipografía.
