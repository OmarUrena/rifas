# UI compartida

Componentes React usados por `apps/web` y `apps/admin`. Se distribuye código fuente
TypeScript/TSX dentro del workspace; ambos Next.js declaran `@sorteos/ui` en
`transpilePackages`. No importar archivos de una aplicación desde este paquete.

Exportaciones: componentes base, iconos, notificaciones, marca, formatos monetarios
y de fecha y presentación de números bendecidos con tipos del cliente generado.
No contiene sesiones, Auth ni acceso directo a datos o almacenamiento.

La marca usa `@sorteos/ui/brand` y `@sorteos/ui/brand-logo`. Para sincronizar las dos aplicaciones tras cambiar el SVG maestro, ejecuta `node scripts/generate-brand.mjs` desde la raíz. Reconstruye ambas aplicaciones.

Desde la raíz: `pnpm --filter @sorteos/ui lint` y
`pnpm --filter @sorteos/ui typecheck`. Las pruebas de componentes se ejecutan en
sus consumidores para verificar su contexto real.
