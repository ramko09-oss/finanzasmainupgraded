# Semana 10 — Context y servidor WebSocket propio

## Continuidad y contrato
Partimos de la semana 9 (25f5aea). Se conserva la misma aplicación y el diseño. `ThemeContext.tsx` y `NotificationContext.tsx` son Providers tipados únicos en main. `useThemeContext()` y `useNotifications()` fallan con un mensaje descriptivo si se consumen fuera del Provider.

Antes: App calculaba el tema y enviaba callbacks por Auth y AppLayout hasta los botones. Ahora: ThemeButton consume directamente ThemeContext; NotificationBell y NotificationPanel consumen directamente NotificationContext. App mantiene solo estado local de búsqueda y navegación; los avisos se comparten sin prop drilling. El contador sin leer se deriva de la lista, no se almacena por separado. Los avisos se deduplican por id y se conservan como máximo 50 en memoria.

```mermaid
flowchart LR
  S[Servidor propio ws] --> V[Validación del evento]
  V --> A[addNotification]
  A --> C[NotificationContext]
  C --> B[Contador y panel]
  V --> T[Anuncio aria-live]
```

## Ejecución
Producción usa el servidor HTTP existente y `wss://finanzasmainupgraded.onrender.com/ws`: autenticación JWT, sala determinada por el servidor y avisos al guardar cambios. El botón **Sincronizar mis sesiones** solicita una actualización real de la cuenta. El cliente no puede publicar avisos arbitrarios ni elegir otra cuenta.

Para la práctica local: `npm --prefix server ci`, `npm --prefix server start` (puerto 3003, porque la API ya usa 3001). En `sidan-frontend/.env.local` colocar `VITE_WS_URL=ws://127.0.0.1:3003/ws` y `VITE_WS_ROOM=finanzas`; iniciar Vite. El servidor de laboratorio escucha solo en 127.0.0.1. El ejemplo de variables no contiene secretos. El modo de salas libres se limita a este servidor local y no se activa en Render.

## Protocolo
Cliente → servidor: `join-room` y `publish-notification` en laboratorio; `authenticate` y `request-sync` en producción. Servidor → cliente: `server:ready`, `room:joined`, `notification:new`, `server:error`.

```json
{"event":"notification:new","payload":{"id":"identificador-unico","title":"Movimientos actualizados","message":"Revisa tu balance.","createdAt":"2026-12-04T12:00:00.000Z","type":"TRANSACTION_UPDATED"}}
```

El contrato `ExperienceNotificationEvent` se adapta al dominio financiero con TRANSACTION_UPDATED y REMINDER. Se valida en ambos extremos. El adaptador añade `read:false`; nunca modifica directamente la lista. El hook se monta una vez por sesión, cierra socket/listeners/timers al salir y reconecta con espera creciente. Heartbeat elimina conexiones perdidas; límites de tamaño y frecuencia contienen errores accidentales. Estas medidas y pruebas no son una certificación de seguridad.

## Pruebas y evidencias
`node --test tests/realtime.test.mjs`: dos receptores de una sala reciben el mismo evento, otra sala no lo recibe; cambio de sala elimina la pertenencia anterior; JSON y payload inválidos no se distribuyen; al cerrar clientes las salas quedan vacías. En modo autenticado se rechazan credenciales incorrectas, selección de otra sala y publicación arbitraria.

`npm run preview:integration` + `node scripts/check-week10.mjs`: dos pestañas con API aislada reciben el aviso sin recargar, aumenta el contador, aparece en el panel y anuncio, se marca leído y se limpia. Capturas y WebM de ambos clientes en evidencias. Para repetir con salas independientes usar dos orígenes/perfiles con VITE_WS_ROOM diferente o ejecutar el test de servidor.

## Reflexión
HTTP responde a peticiones; WebSocket mantiene un canal bidireccional. Context distribuye el estado, no es el transporte. Las funciones addNotification y clearNotifications son estables para que recibir un aviso no reinicie la conexión. La normalización y el id evitan duplicados. Un botón local de envío se reemplaza en producción por sincronización y eventos de movimientos reales.

## Guion para exposición (8–10 minutos)
1. Continuidad de SIDAA y problema del prop drilling (1:20).
2. ThemeContext, Provider y consumo directo (1:20).
3. NotificationContext, contador derivado y lectura (1:30).
4. Servidor propio, contrato y validación (1:40).
5. Demostrar dos clientes, salas separadas y errores (1:40).
6. Limpieza, reconexión, límites y pruebas (1:20).
Las tomas adjuntas apoyan el recorrido; la identificación y explicación de los integrantes deben grabarse por el equipo.

Versión Context conservada: rama `semana-10-context`, commit `68f5aff`.
