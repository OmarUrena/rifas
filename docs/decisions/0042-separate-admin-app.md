# ADR 0042 — Web pública y panel con despliegues independientes

Fecha: 2026-11-15. Decisión solicitada por el propietario. Implementación local;
la publicación y la configuración de los proyectos Vercel corresponden al procedimiento
de [despliegue](../DESPLIEGUE_VERCEL.md).

## Decisión

Conservar `main`, el monorepo y una sola API NestJS. `apps/web` contiene el catálogo,
checkout, consulta y recuperación de órdenes. `apps/admin` es otra aplicación Next.js
con login, MFA, revisión financiera y operación. Cada una se instala desde el workspace
y tiene su propio proyecto Vercel, raíz, variables y compilación.

`packages/ui` conserva componentes, marca, formato monetario/fecha y presentación de
números bendecidos compartidos. No contiene Auth, cookies ni acceso a negocio. Los
contratos continúan en `packages/api-client`; las escrituras siguen exclusivamente
en NestJS. No se modifica OpenAPI ni se crean migraciones, seeds o proyectos Supabase.

El panel mantiene `/admin/...`: conservar ese prefijo permite mantener las cookies
HttpOnly/Strict, sin Domain, con Path `/admin`, y las rutas limitadas del BFF. El
nuevo origen exige iniciar sesión nuevamente. No se transfieren cookies desde la
web pública ni se modifica la allowlist de administradores o el requisito de MFA.

`WEB_ORIGIN` en el panel representa su propio origen exacto; `PUBLIC_SITE_ORIGIN`
representa la web pública y se publica únicamente como URL en los enlaces de retorno
durante el build. No usa las variables del proxy de checkout. Auth sigue únicamente
en servidor con la versión de Supabase JS existente, sin service_role en Next.js.

La web admite `ADMIN_ORIGIN` opcional para redirecciones temporales de páginas GET
antiguas. Sin configuración devuelve 404. No recibe ni reenvía login, cookies o
mutaciones administrativas: `/admin/auth/*` y `/admin/api/*` carecen de controladores
y no se redirigen. No se conservan parámetros de consulta en la redirección.

El proxy público de checkout permanece en la web y conserva su secreto compartido
exclusivamente con la API. La API y los datos continúan siendo una dependencia común:
la independencia de despliegue de las interfaces no implica aislamiento del backend.

## Verificación y recuperación

Se trasladan las pruebas administrativas a `apps/admin/tests`. Los recorridos de
integración conservan NestJS/PostgreSQL reales con adaptadores locales Auth/Storage,
y ahora lanzan ambas aplicaciones en orígenes/puertos distintos. La comprobación
de entrega inspecciona los bundles de ambas aplicaciones y los enlaces documentales.
Los resultados actuales se registran en [la entrega](../SEPARACION_ADMIN.md).

No requiere recuperación SQL. Si falla el panel publicado, revertir solo su despliegue.
Para volver a la aplicación unificada, recuperar el commit anterior de código y las
variables Auth del proyecto web; no es una migración de datos. Mantener el dominio
público para conservar sesiones invitadas y acceso a órdenes ya existentes.
