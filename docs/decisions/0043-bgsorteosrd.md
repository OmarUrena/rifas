# ADR 0043 — Identidad visual de BGsorteosrd

Aceptada el 22 de diciembre de 2026. Sustituye la identidad de la [ADR 0040](0040-bernal-sorteos-web-brand.md).

El nombre se escribe **BGsorteosrd**, con la capitalización del adjunto del propietario. El [SVG maestro](../../apps/web/public/brand/bgsorteosrd.svg) es un trazado manual para la web. Se conservaron el boleto con estrella, las iniciales, los arcos y el subrayado. Se omitió el halo de las letras y se dio un contorno gris a la G para distinguirla sobre negro.

La web combina rojo `#dc0018` con blanco y grafito. Los enlaces sobre oscuro usan un rojo más luminoso. El panel conserva fondos de trabajo claros y colores de estado independientes. Se mantienen las tipografías locales.

El nombre se comparte desde `@sorteos/ui/brand`. Cada aplicación sirve recursos locales porque se despliegan por separado. Desde la raíz, `node scripts/generate-brand.mjs` genera el logo del panel, las variantes de marca, iconos y la imagen de 1200 × 630 para compartir enlaces públicos. Se reutiliza `sharp` instalado en la API como herramienta local, sin dependencia de red durante el renderizado. La web usa su `WEB_ORIGIN` para las URLs absolutas cuando está configurado. Se mantiene la directiva de no indexación.

El nombre de las nuevas altas TOTP coincide con la ayuda en pantalla. Los factores existentes, identificadores internos, cookies, dominios y datos se conservan. En OpenAPI solo cambia el título. No hay migraciones ni variables nuevas. Para revertir la identidad se puede revertir el commit sin tocar la base de datos ni reiniciar factores.
