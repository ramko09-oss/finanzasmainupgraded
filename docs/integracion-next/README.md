# Integración de semanas 9 a 12 en una sola plataforma

La versión integrada utiliza React + Next.js 15 con el mismo diseño y los mismos servicios financieros. `main` es la rama de producción; el despliegue utiliza el servicio Render existente. Los commits y las evidencias semanales anteriores se conservan para evaluar la evolución.

## Cómo se unen las guías

| Semana | Implementación conservada en la versión integrada |
|---|---|
| 9 | Modelos y componentes TypeScript, favoritos, Motion con movimiento reducido y diálogo React Aria con teclado. |
| 10 | Mismo servidor WebSocket y protocolo validado. Context queda en la rama del hito 10: la guía siguiente lo sustituye por Zustand. |
| 11 | QueryClient único, API real, paginación y caché; Zustand, preferencias entre pestañas y avisos de movimientos. |
| 12 | App Router, Inicio y Acerca con layout compartido, Server/Client Components, consulta de servidor, metadata, imagen/fuente optimizadas y debounce. |

Inicio `/`, Acerca `/about` y Mis finanzas `/finanzas` son rutas de la misma aplicación. Express registra primero la API; Next atiende las páginas. `/ws` usa el mismo servidor HTTP y WSS en Render. La base y los contratos financieros no cambian. Vite no sirve otra aplicación: permanece como dependencia de pruebas e inspector local.

## Funciones actuales

El producto consulta Frankfurter para mostrar cotizaciones con fecha en Acerca y en el catálogo paginado, y enlaza las publicaciones de las instituciones del directorio. La práctica literal con JSONPlaceholder sigue disponible en el [hito de semana 11](../semana-11/README.md). El historial permite corregir movimientos y comunica los cambios a las demás sesiones de la cuenta. Los favoritos de herramientas se conservan durante la pestaña y pueden filtrarse en Herramientas. Ejecutar `npm run check:integration` con el servidor de integración iniciado para probar esta versión. La [prueba de navegador del producto](producto-navegador.json) y la [comprobación con PostgreSQL local](producto-postgresql.json) registran la revisión posterior. Las capturas y mediciones enlazadas más abajo pertenecen a sus fechas y commits originales.

## Ajustes necesarios al integrar

- Encabezado compartido y posiciones adaptables de la navegación; el acceso no tapa la navegación global. Se eliminan selectores de tema duplicados en móvil y acceso.
- Los marcadores antiguos `/#historial`, `/#resumen` y demás vistas financieras se conservan. `/react` redirige a `/finanzas`. Se vuelve a leer el fragmento al montar el componente para cubrir los cambios durante su carga y se atiende Atrás/Adelante.
- La preferencia se hidrata después del montaje; una preferencia anterior válida se migra. El canal entre pestañas mantiene el tema sin persistir usuarios ni avisos en Zustand.
- Los avisos permanecen al visitar Acerca y volver. Cambiar de cuenta o cerrar sesión los limpia; cada conexión se cierra al desmontar.
- Los importes verdes conservan contraste también sobre una fila resaltada. La prueba detectó 4,44:1 y el token se oscureció para superar 4,5:1.
- El título dinámico de las finanzas ya no sobrescribe la metadata de Acerca al salir; se comprobó la navegación cliente además de las cargas directas.
- El modo de desarrollo comparte API, Next y WebSocket; su canal HMR se deriva al manejador de Next.

## Revisión de la web integrada

La revisión de diciembre comprobó registro, movimientos, dos sesiones, filtros, recuperación de cotizaciones y navegación con teclado. Las tarjetas permiten valorar una herramienta y borrar su puntuación. La prueba cubre la recarga y el cambio de cuenta en la misma pestaña. [Resultados del recorrido completo](evidencias/revision-producto.json) y [tiempos de interacción del historial](../semana-12/evidencias/inp-historial.json).

## Evidencias de la versión integrada

- [Prueba conjunta de navegador](evidencias/aceptacion.json): registro, acceso, movimiento, filtros, borrado, dos sesiones, tema, modal, API, recuperación, ocho tamaños/vistas y salida.
- [Pruebas de lógica y API](evidencias/pruebas-node.txt): rutas reales, autorización negativa, recuperación, cálculos, efectos, store y consulta de servidor.
- [Inicio](evidencias/inicio.png), [Acerca](evidencias/about.png), [modal por teclado](evidencias/modal-teclado.png), [historial](evidencias/historial.png), [resumen a 320 px](evidencias/resumen-320.png) y [dashboard a 1440 px](evidencias/dashboard-1440.png).
- [Toma funcional](evidencias/integracion.webm), con cuentas efímeras de prueba. No es la exposición personal del equipo.
- Registros axe de Inicio, Acerca, acceso, formulario, historial y catálogo en `evidencias/axe-*.json`.
- [Desarrollo y HMR](evidencias/desarrollo.json): solo página pública y canal de recarga; la base local no estaba disponible para este escenario.

La comprobación conjunta usa el build de producción en localhost:3000, las rutas Express/JWT/WebSocket reales y un adaptador de almacenamiento en memoria. La API pública JSONPlaceholder es real; únicamente se inyecta un 503 para probar recuperación. No se escriben datos en la base de Render. Los tests funcionales y axe no constituyen certificación de seguridad ni auditoría exhaustiva de accesibilidad. La comprobación previa con NVDA se conserva con su alcance parcial en mejoras-prioritarias; no se atribuye una nueva sesión de lector a esta ejecución.

## Rendimiento y reproducción

Las doce mediciones comparables antes/después exigidas por la guía siguen en [semana 12](../semana-12/README.md), con sus commits. La integración final añade seis mediciones, tres por ruta, en `evidencias/lighthouse/`: mismo puerto, build de producción, Mobile, Chrome y Lighthouse; se identifican como una comprobación posterior, sin sustituir los datos anteriores. TBT no se interpreta como INP.

Seguir la [instalación actual](../entrega-semanas-09-12/INSTALACION.md). Para repetir la aceptación: `npm run preview:integration` y, en otra terminal, `npm run check:integration`. Para Lighthouse: fijar `EVIDENCE_DIR=docs/integracion-next/evidencias/lighthouse` y ejecutar `node scripts/measure-week12.mjs despues` con el servidor aislado activo.

La entrega por guía, las ramas y los documentos fuente están en el [índice principal](../entrega-semanas-09-12/README.md). Los nuevos videos de exposición e identificación deben grabarlos los integrantes usando los guiones y tomas adjuntos.

## Resultados finales de Lighthouse Mobile

Tres repeticiones por ruta, sin descartar corridas:

| Ruta | Rendimiento medio | Accesibilidad automática | LCP medio | CLS | TBT medio |
|---|---|---|---|---|---|
| inicio | 99.00/100 | 100/100 | 1.600 s | 0.000 | 74.17 ms |
| about | 98.67/100 | 100/100 | 1.074 s | 0.000 | 138.33 ms |

[Mediciones íntegras](evidencias/lighthouse/mediciones-despues.json), [promedios](evidencias/lighthouse/resumen.json), [reporte Inicio](evidencias/lighthouse/despues-inicio-1.report.html) y [reporte Acerca](evidencias/lighthouse/despues-about-1.report.html). Son resultados de laboratorio local, no percentiles de usuarios de Render.

La batería final de Node aprobó **31 pruebas**; la aceptación conjunta terminó sin errores JavaScript y los seis escenarios axe no reportaron infracciones de los criterios evaluados.
