# Despliegue separado de web, panel y API en Vercel

Actualizado: 2026-11-15. Esta guía corresponde al código separado; no publica
automáticamente ni modifica variables o datos remotos.

## 1. Estructura y proyectos

Se mantiene el mismo repositorio y la rama `main`. Usar tres proyectos Vercel:

| Proyecto | Root Directory | Framework | Build Command | Output Directory |
| --- | --- | --- | --- | --- |
| Web pública existente | `apps/web` | Next.js | `pnpm run build` | Automático de Next.js |
| Panel nuevo | `apps/admin` | Next.js | `pnpm run build` | Automático de Next.js |
| API existente | `apps/api` | NestJS | `pnpm run build` | `dist`, ya versionado |

En ambos proyectos Next.js, el `vercel.json` versionado fija la instalación:
`pnpm install --frozen-lockfile --prod=false`. Conservar Node.js 24 en los tres
proyectos y pnpm 10.28.2, declarado en el `package.json` raíz. No ejecutar el build
de todo el monorepo como Build Command de cada proyecto.

En Build and Deployment, permitir archivos fuera de Root Directory en el paso de
compilación para resolver `packages/ui`, `packages/api-client` y el lockfile raíz.
Conectar el mismo repositorio al nuevo proyecto del panel y seleccionar `main` como
rama de producción. No hace falta otro repositorio, API ni proyecto Supabase.
Vercel admite varios proyectos sobre un monorepo con raíces distintas; ver su
[documentación de monorepos](https://vercel.com/docs/monorepos).

Para los ejemplos siguientes, sustituir estos orígenes reservados:

```text
WEB   = https://rifas.example.test
ADMIN = https://admin.example.test
API   = https://api.example.test
```

También pueden ser tres dominios estables `*.vercel.app`. Un origen es solo
protocolo + host: sin barra final, ruta, parámetros ni credenciales. Únicamente
`API_BASE_URL` lleva la ruta `/api/v1`.

## 2. Variables del proyecto web público

Configurar en Settings → Environment Variables del proyecto con raíz `apps/web`.

| Variable | Valor / función |
| --- | --- |
| `APP_ENV` | `production` en producción; `staging` en un entorno de ensayo aislado. |
| `API_MODE` | `live`. El build de producción rechaza `mock`. |
| `API_BASE_URL` | `https://api.example.test/api/v1`. Se conserva la API actual. |
| `WEB_ORIGIN` | `https://rifas.example.test`: origen exacto de la web pública. Obligatorio con proxy activo. |
| `ADMIN_ORIGIN` | **Nueva**: `https://admin.example.test`. Redirige páginas antiguas `/admin/...` al panel. Opcional; sin ella esas páginas devuelven 404. |
| `CHECKOUT_PROXY_ENABLED` | `true` para los dominios separados `*.vercel.app`. Conserva las peticiones de compra/consulta bajo el dominio web. |
| `CHECKOUT_PROXY_SECRET` | El mismo secreto privado hexadecimal de 64 caracteres que ya usa la API. No rotarlo por separar el panel. |
| `PUBLIC_PRIZE_IMAGE_BASE_URL` | Directorio HTTPS exacto del bucket **público de fotos de premios**, incluido el bucket. Conservar el actual. Vacío muestra placeholders. Nunca usar comprobantes o una URL firmada. |
| `RECEIPT_MAX_BYTES` | Conservar el límite de la API; por ejemplo `5242880`. En Vercel con proxy la interfaz aplica un máximo efectivo de **4194304 bytes (4 MiB)**. |
| `HTTP_DNS_FAMILY` | Opcional: `auto`, `4` o `6`; normalmente `auto`. Solo transporte HTTP del servidor. |
| `NEXT_TELEMETRY_DISABLED` | Opcional: `1`. |

La web ya no necesita `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` ni
`ADMIN_LOGIN_WITHOUT_TOTP_UNTIL`. Tras verificar el panel, retirarlas del proyecto
web. Nunca poner claves de Storage o conexión SQL en este proyecto.

Si web y API tienen dominios propios bajo el mismo sitio, se puede conservar el
transporte directo con `CHECKOUT_PROXY_ENABLED=false`; mantener la configuración
actual hasta verificar cookies y compra. No usar `SameSite=None` para resolver
la separación. [Contexto y operación del proxy](../README.md#compra-desde-dos-dominios-gratuitos-de-vercel).

## 3. Variables del proyecto administrativo

Configurar por separado en el nuevo proyecto con raíz `apps/admin`.

| Variable | Valor / función |
| --- | --- |
| `APP_ENV` | `production`. |
| `API_MODE` | `live`. |
| `API_BASE_URL` | La misma API: `https://api.example.test/api/v1`. |
| `WEB_ORIGIN` | **Aquí significa el panel**: `https://admin.example.test`. Valida el origen de las acciones de login, MFA y negocio. No copiar el dominio de la web pública. |
| `PUBLIC_SITE_ORIGIN` | **Nueva**: `https://rifas.example.test`. Destino de «Ver sitio público» y «Volver al sitio público». Sin `/rifas` ni barra final. |
| `SUPABASE_URL` | URL HTTPS del mismo proyecto Supabase de la API. Copiar la configuración Auth que tenía la web. |
| `SUPABASE_PUBLISHABLE_KEY` | Clave `sb_publishable_...` del mismo proyecto. Se usa únicamente en el servidor del panel. No admite `service_role`, `sb_secret_...` ni JWT anon legado. |
| `HTTP_DNS_FAMILY` | Opcional: `auto`, `4` o `6`; normalmente `auto`. |
| `NEXT_TELEMETRY_DISABLED` | Opcional: `1`. |

Dejar `ADMIN_LOGIN_WITHOUT_TOTP_UNTIL` sin configurar en Vercel. No habilita
excepciones en producción. El panel no necesita `CHECKOUT_PROXY_ENABLED`,
`CHECKOUT_PROXY_SECRET`, `RECEIPT_MAX_BYTES`, `PUBLIC_PRIZE_IMAGE_BASE_URL`,
`DATABASE_URL` ni `SUPABASE_STORAGE_KEY`.

No crear manualmente `NEXT_PUBLIC_PUBLIC_SITE_ORIGIN`: Next.js deriva esa URL
pública desde `PUBLIC_SITE_ORIGIN`. Cambiarla exige reconstruir el panel. Las
claves Auth y los tokens no se incorporan a esa variable pública.

El login conserva contraseña y TOTP, sin redirección OAuth: esta entrega no requiere
cambiar Site URL/Redirect URLs en Supabase. No borra ni reinscribe factores ni crea
usuarios. La sesión y la autorización real siguen verificándose en el mismo
backend. Referencia del flujo actual: [signInWithPassword](https://supabase.com/docs/reference/javascript/auth-signinwithpassword).

## 4. Variables de la API compartida

Conservar las actuales del proyecto `apps/api`; no copiar todas al panel.
La separación no cambia endpoints ni exige SQL/migraciones. Revisar:

| Variable | Valor / función |
| --- | --- |
| `NODE_ENV` | `production` en Vercel. La API determina su entorno con esta variable, no con `APP_ENV`. |
| `CORS_ORIGINS` | Debe seguir incluyendo el origen público exacto. Lista separada por comas, sin comodines ni barras finales. El panel usa su propio BFF servidor → API, por lo que no necesita añadirse para su funcionamiento actual. |
| `CHECKOUT_PROXY_SECRET` | Conservar exactamente el mismo secreto compartido con la web cuando el proxy esté activo. No se comparte con el panel. |
| `DATABASE_URL` | Conexión PostgreSQL actual. Solo API. No incluir parámetros `ssl*`; TLS se configura con las variables siguientes. |
| `DATABASE_SSL` | `true`. |
| `DATABASE_CA` | Conservar la CA si la conexión actual la requiere; no desactivar validación TLS. |
| `SUPABASE_URL` | Mismo proyecto de Auth/Storage actual. |
| `SUPABASE_PUBLISHABLE_KEY` | Clave publicable del mismo proyecto; conservar. |
| `SUPABASE_STORAGE_KEY` | Secreto de Storage exclusivamente en API. Accede a comprobantes privados y medios según los servicios existentes. |
| `PRIVATE_RECEIPT_BUCKET` | Bucket privado actual; predeterminado `receipts`. Debe existir con `public=false`. |
| `PUBLIC_RAFFLE_BUCKET` | Bucket público actual de fotos; predeterminado `raffle-media`. Debe corresponder a `PUBLIC_PRIZE_IMAGE_BASE_URL` de la web. |
| `CHECKOUT_ABUSE_HASH_KEY` | Conservar secreto estable de al menos 32 caracteres; protege límites persistentes. No regenerar por despliegue. |
| `HTTP_RATE_STORE` | `postgres`, obligatorio en producción. |
| `SWAGGER_ENABLED` | `false` en producción. |
| `RECEIPT_MAX_BYTES` | Conservar límite actual, máximo 10485760. El proxy web puede aplicar uno menor. |
| `LOG_LEVEL` | Habitualmente `info`. |
| `HTTP_DNS_FAMILY` | Opcional; conservar valor actual o `auto`. |

Los límites `RATE_LIMIT`, `RATE_TTL_MS`, `HOLD_TTL_MINUTES`, `HOLD_MAX_QUANTITY`,
`HOLD_MAX_ACTIVE_SESSION`, `HOLD_MAX_ACTIVE_IP`, `HOLD_HOURLY_IP`,
`CHECKOUT_SESSION_HOURLY_IP` y `HOLD_SWEEP_MS` mantienen sus valores actuales o los
predeterminados de [apps/api/.env.example](../apps/api/.env.example).
Esta separación no cambia las reglas de expiración, inventario ni idempotencia.

Mantener desactivados o ausentes `SEED_DEMO`, `PROVISION_LOCAL_ADMIN`,
`DEVELOPMENT_SETUP_ENABLED`, `DEVELOPMENT_LOCAL_RECEIPTS`, `DEVELOPMENT_LOCAL_MEDIA`,
`ADMIN_DEVELOPMENT_MFA_TOKEN` y `ADMIN_DEVELOPMENT_MFA_UNTIL` en Vercel.
`HOST`, `PORT` y `VERCEL` no requieren cambios: el handler existente opera sin abrir
un puerto en Vercel; `VERCEL` la suministra la plataforma.

## 5. Orden de publicación

1. Registrar/configurar el nuevo proyecto del panel con dominio estable y las
   variables anteriores. No apuntar `WEB_ORIGIN` a una URL efímera de Preview.
2. Publicar primero el panel desde el commit de separación. Comprobar `/admin/login`,
   MFA, listado, visor privado y enlaces de vuelta a la web pública existente.
   Durante la transición, la web antigua puede seguir sirviendo el panel anterior.
3. Configurar `ADMIN_ORIGIN` en la web pública. Mantener su dominio, `WEB_ORIGIN`,
   API y secreto de checkout actuales. Publicar la web separada.
4. Comprobar que `WEB/admin/ordenes` redirige a `ADMIN/admin/ordenes`; que la web
   pública ya no procesa login ni API administrativa; y que `/rifas` solo vive
   en la web pública. El panel puede devolver 307 desde `/` hacia `/admin`.
5. Probar compra DEMO con comprobante y revisar la orden desde el panel. Verificar
   estados, reserva, acceso privado y posterior aprobación manual con datos de prueba.
6. Retirar las variables Auth sobrantes de la web y reconstruir si se cambió alguna
   variable usada durante el build. No modificar la API si su configuración ya sirve.

**Coordinar el primer push:** los proyectos existentes conectados a `main` pueden
desplegarse al mismo tiempo al recibirlo. Para mantener el orden anterior, pausar
temporalmente el despliegue automático del proyecto público antes del push, o
preparar el nuevo panel y sus variables antes de promover la web separada a
producción. No dejar la web nueva en producción esperando un panel aún sin configurar.
Este trabajo queda en commits locales; no incluye push ni publicación.

Cambiar variables en Vercel no modifica un despliegue ya creado: generar uno nuevo.
Seleccionar expresamente los entornos Production/Preview pertinentes. Vercel
documenta el alcance y aplicación en [variables de entorno](https://vercel.com/docs/environment-variables).

## 6. Cambios que debes conocer

- La URL administrativa será `ADMIN/admin/...`. Se conserva `/admin` por compatibilidad
  de rutas, cookies y seguridad. El dominio público mantiene catálogo y compradores.
- Habrá que iniciar sesión otra vez en el nuevo dominio. Las cookies administrativas
  son del host y no se transfieren; no añadir `Domain` ni compartir tokens.
- Mantener el dominio público conserva las cookies invitadas y la recuperación de
  órdenes. Si se cambia ese dominio, las sesiones de compradores no migran con DNS.
- Las páginas antiguas redirigen con 307 y no conservan querystrings. Los POST de
  login o negocio en la web pública no se redirigen. Pestañas administrativas
  antiguas deben abrir el nuevo panel e iniciar sesión, sin reenviar formularios.
- La API sigue autorizando cada operación. Separar dominios no sustituye allowlist,
  roles, MFA ni auditoría. Las órdenes y comprobantes permanecen en el mismo sistema.
- Desplegar un cambio del panel no exige compilar la web. Los cambios de contratos o
  componentes compartidos pueden afectar a ambos. Los cambios incompatibles de API
  requieren coordinar consumidores; compartir API implica disponibilidad común.
- En Vercel Functions, las cargas siguen sujetas al límite de cuerpo de la plataforma.
  La web conserva su máximo efectivo de 4 MiB con proxy. El panel también carga fotos
  a través de su BFF: separar aplicaciones no elimina ese límite. Si una foto supera
  el límite de la plataforma, reducirla antes de cargarla. Ver
  [límites de Functions](https://vercel.com/docs/functions/limitations#request-body-size).

## 7. Ensayo, diagnóstico y vuelta atrás

Usar entornos de ensayo con API/datos aislados para probar decisiones financieras.
Una Preview contra la API de producción opera sobre datos reales; no es una sandbox.
Para checkout de Preview se requiere `WEB_ORIGIN` exacto de esa Preview y autorización
en CORS de su API de ensayo. No agregar `*.vercel.app` ni abrir CORS indiscriminadamente.
Si Deployment Protection bloquea servidor → API, configurar el acceso entre proyectos
en Vercel; esta entrega no añade un token que omita esa protección.

| Síntoma | Comprobación |
| --- | --- |
| Build del panel falla por origen | `WEB_ORIGIN` y `PUBLIC_SITE_ORIGIN` deben ser dos orígenes exactos HTTPS distintos, sin `/` al final. |
| Login no disponible | `SUPABASE_URL`, clave publicable, API y conectividad; usuario ya activo en la allowlist. |
| 403 al iniciar sesión o guardar | El Origin del navegador debe coincidir con `WEB_ORIGIN` del **panel**. Abrir el dominio configurado y redesplegar después de corregir variables. |
| Regreso al sitio abre el host incorrecto | Corregir `PUBLIC_SITE_ORIGIN` y reconstruir el panel. |
| `/admin` antiguo devuelve 404 | Configurar `ADMIN_ORIGIN` en la web. Auth/API antiguos siempre se rechazan. |
| Compras fallan por sesión/CORS | Conservar proxy y secreto web/API, `WEB_ORIGIN` público y CORS exacto de API. |
| Comprobante no carga | Verificar Storage privado y logs de API; no hacer público el bucket. |
| 413 al cargar archivo | Revisar tamaño y límite de Functions; no implica que el pago esté confirmado. |

Si falla solo el nuevo panel, revertir su deployment y mantener web/API. Si fuera
necesario volver a la aplicación unificada, usar el commit anterior en el proyecto
web y restaurar sus variables Auth; conservar la API y los datos. Ajustar o retirar
`ADMIN_ORIGIN` para no mantener una redirección hacia un panel retirado. No requiere
rollback SQL ni eliminar órdenes, boletos, archivos o usuarios.

Validación local y límites: [entrega de separación](SEPARACION_ADMIN.md).
Decisión: [ADR 0042](decisions/0042-separate-admin-app.md).
