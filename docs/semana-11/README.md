# Semana 11 — TanStack Query y Zustand

## Desarrollo Web: API y caché
Una sola instancia de QueryClient vive en Providers.tsx. `features/catalog/api.ts` consulta la fuente exigida por la guía: `https://jsonplaceholder.typicode.com/posts?_page={page}&_limit=6`. La interfaz identifica claramente su origen externo y no confunde esas publicaciones con los movimientos financieros reales de la cuenta.

`CatalogPost` tipa userId, id, title y body; el adaptador reutiliza ExperienceCard de la semana 9 sin duplicar el modelo financiero. Se comprueba HTTP y la estructura JSON en ejecución. `useExperiences(page)` usa queryKey `['experiences', page]`, queryFn con AbortSignal, staleTime 60.000 ms y gcTime 300.000 ms. La página forma parte de la clave para que cada conjunto conserve su caché. `keepPreviousData` evita vaciar la pantalla al paginar. El estado local page gobierna Anterior/Siguiente; los límites y la carga impiden avanzar incorrectamente.

La carga usa role=status, el error role=alert y Reintentar restaura la consulta. La caché vive en memoria: no sustituye una base de datos permanente. La respuesta de página 1 y 2 se adjunta tal como la devolvió la API.

## Laboratorio: migración del estado global
Tema, usuario actual en memoria y notificaciones residen en `store/appStore.ts`. Los consumidores usan selectores pequeños. Se migraron App, ThemeButton, NotificationBell, NotificationPanel y el hook WebSocket antes de retirar los Providers anteriores. La versión Context sigue disponible en `semana-10-context`.

`persist` y `partialize` guardan exclusivamente theme en `sidaa-app-store`; usuario y avisos no se serializan. La preferencia anterior se conserva como valor inicial. BroadcastChannel sincroniza el tema entre pestañas del mismo origen y se cierra al desmontar. Una bandera evita reenviar mensajes recibidos y crear bucles. No equivale a sincronización entre dispositivos; de eso se ocupa el WebSocket autenticado existente.

```mermaid
flowchart LR
  REST[API REST] --> Q[TanStack Query]
  Q --> C[Catálogo paginado]
  WS[Servidor WebSocket] --> V[Validación]
  V --> Z[Acción Zustand]
  Z --> UI[Contador y panel]
  Z --> P[Persistir solo tema]
  P --> B[BroadcastChannel entre pestañas]
```

## Resultados reproducibles
`node scripts/check-week11.mjs` usa la API real y registra solicitudes. Se observó carga, seis tarjetas por página, cambio 1→2→1 sin nueva solicitud al volver, error HTTP 503 inyectado y recuperación al restaurar la red. La inyección se limita al test, no altera producción. Además, se comprobaron tema persistente, propagación a otra pestaña y ausencia de usuario/avisos en el JSON persistido.

`tests/store.test.mjs` comprueba deduplicación, lectura, limpieza y selección de campos persistidos. Se repitió el flujo de dos clientes de la semana 10 después de migrar: el protocolo y servidor no se reemplazaron. Capturas, registros y toma WebM se encuentran en evidencias.

## Decisiones y límites
Query administra datos remotos y Zustand preferencias/avisos. Los favoritos de las tarjetas siguen siendo locales a su vista. Se limitan los avisos a 50 y se limpian al salir. El almacenamiento de autenticación preexistente es independiente del store de preferencias; no se afirma que estas pruebas certifiquen la seguridad completa del sistema. La fuente JSONPlaceholder contiene datos de referencia, no datos privados ni asesoramiento financiero.

## Instalar y ejecutar
`npm ci`, `npm --prefix backend ci`, `npm --prefix server ci`, `npm --prefix sidan-frontend ci`. `npm run build` y `npm start` para servidor integrado; para pruebas sin base real, `npm run preview:integration`. Ver documentación de semana 10 para el laboratorio de salas local. `npm --prefix sidan-frontend run typecheck` y `npm test` verifican contratos y regresión.

## Guiones de exposición
Frontend, 3–5 min: 40 s contexto y fuente; 60 s API/tipos/queryKey; 70 s carga, páginas y regreso desde caché; 50 s error y recuperación; 40 s límites y pruebas.
Laboratorio, 4–6 min: 45 s Context previo; 60 s store/selectores; 60 s persistencia y JSON guardado; 60 s dos pestañas; 60 s WebSocket, contador/lectura y limpieza; 30 s conclusiones. Distribuir estas partes entre los integrantes y grabar su identificación; la toma funcional adjunta no sustituye su exposición personal.

También se actualizaron dependencias compatibles del servidor: audit de producción sin vulnerabilidades conocidas al verificar. Persisten dos advertencias moderadas en herramientas de desarrollo (nodemon/minimatch), registradas sin forzar cambios de versión mayor.
