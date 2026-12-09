# SIDAA - Entrega organizada de semanas 9 a 12

Abrir primero el informe de cada semana y después su evidencia. Se preserva la evolución 9 → 10 → 11 → 12; la implementación posterior no borra la versión que debe evaluarse en una semana anterior.

## 1. Accesos y versiones

| Entrega | Rama / commit de implementación | Documento principal |
|---|---|---|
| Mejoras prioritarias | `main`, `3a43b344d7ee8e6fc134edba1f78f35009c1e6c9` | [Informe, 2 páginas](../mejoras-prioritarias/Informe_Mejoras_Prioritarias.pdf) |
| Semana 9 | `semana-09-typescript`, `25f5aeabe597d91623ae5160e28994b60f1c204b` | [Informe, 2 páginas](../semana-09/Informe_Semana_09.pdf) |
| Semana 10 | `semana-10-context`, `68f5aff940e70490aed7dba401148a7993a9d0da` | [Informe, 3 páginas](../semana-10/Informe_Semana_10.pdf) |
| Semana 11 | `feature/week11-tanstack-query` y `semana-11-zustand`, `aab58ab7c915bb66525ed42f92d5a27c352e13cb` | [Informe, 4 páginas](../semana-11/Informe_Semana_11.pdf) |
| Semana 12 | `semana-12-nextjs`; base `3e63cb6`, mejora `ef8cb9f` (también `mejora-performance`) | [Ficha, 1 página](../semana-12/Ficha_Arquitectura_Semana_12.pdf) y [laboratorio, 4 páginas](../semana-12/Informe_Laboratorio_Semana_12.pdf) |

- [Aplicación pública](https://finanzasmainupgraded.onrender.com/): React + Next.js 15 en `/`, `/about` y `/finanzas`, rama `main`.
- [Repositorio](https://github.com/ramko09-oss/finanzasmainupgraded).
- [Rama Next.js](https://github.com/ramko09-oss/finanzasmainupgraded/tree/semana-12-nextjs): misma carpeta del frontend, rutas `/`, `/about` y `/finanzas`. El trabajo de esta rama se integró en `main` para usar una sola aplicación pública.
- [Instalación actual y pruebas aisladas](INSTALACION.md). La guía histórica de semana 8 conserva su commit propio y no debe confundirse con estas versiones.

Los hashes anteriores identifican las implementaciones. Los commits posteriores de informes y organización se consultan en el historial; no cambian retroactivamente los resultados de las pruebas anteriores.

Registro previo a la integración Next: la mejora del filtro con espera de 180 ms también se incorporó a `main`. [Regresión final](verificacion-entrega.json): entrada inmediata, resultado filtrado, bloqueo del borrado durante la espera, 120 enlaces locales comprobados, reproducción WebM e índice móvil sin desbordamiento. [Batería de producción](pruebas-main.txt): 29 pruebas aprobadas. La rama Next incluye además la prueba de su consulta de servidor (30 en total).

[Integración final de las cuatro semanas](../integracion-next/README.md): pruebas de Next, API real con base aislada, avisos entre sesiones, accesibilidad y compatibilidad. Los registros anteriores se conservan como evidencias históricas; no se presentan como pruebas del nuevo despliegue.

## 2. Mejoras prioritarias solicitadas

| Solicitud | Corrección y evidencia |
|---|---|
| Importe recortado y valores largos | Tarjetas adaptables y quiebre de importes. Ocho capturas de Dashboard/Resumen, 320 a 1440 px: [evidencias](../mejoras-prioritarias/evidencias). |
| Contraste, main y encabezados | Tokens corregidos, main, salto al contenido, h1/h2 y etiquetas; [axe por escenario](../mejoras-prioritarias/evidencias/axe.json). |
| Imágenes, fuentes y CSS | WebP, fuente local y dimensiones; [Lighthouse antes](../mejoras-prioritarias/evidencias/lighthouse-antes.report.html) y [después](../mejoras-prioritarias/evidencias/lighthouse-final.report.html). |
| Teclado y lector | [Recorrido teclado](../mejoras-prioritarias/evidencias/teclado-importes.json) y [NVDA real, alcance parcial](../mejoras-prioritarias/evidencias/nvda-extracto.txt). |
| Autorización y recuperación | [Pruebas negativas con base aislada](../mejoras-prioritarias/evidencias/autorizacion.txt). No son certificación de seguridad. |

## 3. Semana 9 - orden de las guías

1. **Desarrollo Web:** modelo/props/eventos/estado tipados, hook de favoritos y migración de Card/Timer. Reflexión de 150-250 palabras en [README](../semana-09/README.md) e informe.
2. **Laboratorio Motion:** entrada, variants, hover/tap, viewport y movimiento reducido; arrastre opcional descartado con justificación.
3. **Práctica DOCX 09:** modal React Aria, foco confinado, Escape y retorno al disparador; axe y teclado.
4. **Evidencia:** [tarjetas](../semana-09/evidencias/tarjetas-escritorio.png), [modal](../semana-09/evidencias/modal-teclado.png), [móvil](../semana-09/evidencias/movil-movimiento-reducido.png), [resultados](../semana-09/evidencias/pruebas.json) y [toma funcional](../semana-09/evidencias/demostracion-semana-09.webm).

## 4. Semana 10 - orden de las guías

1. **Desarrollo Web:** ThemeContext y NotificationContext, Providers únicos, hooks con error fuera del Provider, consumidores directos, acciones y contador derivado. Antes/después del prop drilling en el informe.
2. **Laboratorio:** servidor propio `ws`, contrato validado, dos clientes, salas aisladas y limpieza. El laboratorio libre escucha solo loopback; producción identifica la cuenta desde JWT.
3. **Evidencia:** [Context](../semana-10/evidencias/pruebas-context.txt), [servidor](../semana-10/evidencias/pruebas-servidor.txt), [interfaz](../semana-10/evidencias/pruebas-ui.json), [cliente 1](../semana-10/evidencias/cliente-1.webm) y [cliente 2](../semana-10/evidencias/cliente-2.webm).
4. **Instalación y protocolo:** [README de la semana](../semana-10/README.md).

## 5. Semana 11 - orden de las guías

1. **Desarrollo Web:** API JSONPlaceholder real, QueryClient único, contrato, queryKey con página, carga/error, seis tarjetas por página, caché y recuperación. Informe dentro del límite de 2-4 páginas.
2. **Laboratorio y práctica DOCX 11:** migración a Zustand, selectores, persistir solo tema, mismo WebSocket, contador/panel y BroadcastChannel sin eco. Diagrama y decisiones en informe/README.
3. **Evidencia:** [carga](../semana-11/evidencias/carga.png), [página 1](../semana-11/evidencias/catalogo-pagina-1.png), [página 2](../semana-11/evidencias/catalogo-pagina-2.png), [error](../semana-11/evidencias/error-api.png), [solicitudes/caché/tema](../semana-11/evidencias/pruebas-query-store.json), [pruebas del store](../semana-11/evidencias/pruebas-store.txt), [regresión WebSocket](../semana-11/evidencias/migracion), [toma](../semana-11/evidencias/demostracion-semana-11.webm).
4. **Reflexiones y guiones separados:** [README](../semana-11/README.md), 3-5 min Frontend y 4-6 min Laboratorio.

## 6. Semana 12 - orden de las guías

1. **Desarrollo Web:** Next 15, TypeScript/ESLint, App Router, Inicio/Acerca, layout compartido, Server/Client, favorito interactivo, fetch asíncrono con error/revalidación y metadata. Ficha de una página y [aceptación](../semana-12/evidencias/aceptacion.json).
2. **Laboratorio:** tres Lighthouse Mobile por ruta antes y después (12 reportes), entorno, todas las mediciones, promedios, dos hallazgos, mejora aplicada y Components/Profiler reales.
3. **Práctica DOCX 12:** imagen/fuentes optimizadas, espacio reservado y debounce de búsqueda. LCP/CLS mejoran en el escenario medido; no se presenta TBT como INP.
4. **Evidencia:** [Inicio](../semana-12/evidencias/inicio-escritorio.png), [Acerca](../semana-12/evidencias/about-escritorio.png), [móvil](../semana-12/evidencias/inicio-movil.png), [comparación](../semana-12/evidencias/comparacion.json), [Components](../semana-12/evidencias/devtools-components.png), [Profiler](../semana-12/evidencias/devtools-profiler.png), [toma](../semana-12/evidencias/demostracion-semana-12.webm).
5. **Reproducir y explicar:** [README](../semana-12/README.md). No mezclar Lighthouse de producción con tiempos de Profiler en desarrollo.

**Comprobación posterior en la web integrada.** [Valoraciones por cuenta y recorrido financiero](../integracion-next/evidencias/revision-producto.json) y [tres mediciones de INP en el historial](../semana-12/evidencias/inp-historial.json).

## 7. Correspondencia con los 16 archivos recibidos

| Semana | Documento original | Aplicación en la entrega |
|---|---|---|
| 9 | 10-31-2026_123154408_248DOCUMENTO.pdf | Conceptos de TypeScript y Motion; informe 9. |
| 9 | 10-31-2026_123253661_596DOCUMENTO.pdf | Guía de trabajo: tipos, migración, comentario y exposición. |
| 9 | 10-31-2026_123555584_330DOCUMENTO.pdf | Laboratorio de Motion y microinteracciones accesibles. |
| 9 | 04-03-2026_132201007_265DOCUMENTO.docx | Práctica 09: React Aria, teclado y axe. |
| 9 | 04-03-2026_132426847_48DOCUMENTO.docx | Duplicado de la práctica 09; mismo cumplimiento. |
| 10 | 11-07-2026_125138973_53DOCUMENTO.pdf | Material de Context/WebSocket; se clasifica por contenido, aunque la portada conserva otra numeración. |
| 10 | 11-07-2026_125221808_712DOCUMENTO.pdf | Context, Providers, acciones, hooks y contrato. |
| 10 | 11-07-2026_125610087_999DOCUMENTO.pdf | Servidor ws propio, salas y clientes. |
| 11 | 11-14-2026_122210525_812DOCUMENTO.pdf | Conceptos de API, caché y estado global. |
| 11 | 11-14-2026_122310053_852DOCUMENTO.pdf | TanStack Query, paginación, caché y reporte 2-4 páginas. |
| 11 | 11-14-2026_124002633_595DOCUMENTO.pdf | Zustand, persistencia y BroadcastChannel. |
| 11 | 04-03-2026_132752939_271DOCUMENTO.docx | Práctica 11: estado global y sincronización. |
| 12 | 11-21-2026_111021078_689DOCUMENTO.pdf | Conceptos de páginas/layout y servidor/cliente. |
| 12 | 11-21-2026_111214071_227DOCUMENTO.pdf | Next, rutas, fetch, metadata y ficha máxima de 1 página. |
| 12 | 11-21-2026_111524940_653DOCUMENTO.pdf | Lighthouse repetido, diagnóstico, Profiler y reporte 2-4 páginas. |
| 12 | 04-03-2026_132927532_110DOCUMENTO.docx | Optimización LCP/CLS, debounce y límites de INP. |

## 8. Grabación del equipo y alcance

Las tomas WebM son grabaciones funcionales reales del proyecto, con datos aislados de prueba y API pública donde corresponde. Los guiones están distribuidos entre seis integrantes. El video de semana 8 ya recibido se conserva en la entrega histórica; no se presenta como evidencia de estas nuevas implementaciones. Los nuevos videos personales que exigen las guías deben ser grabados por el equipo con su identificación. No se inventan nombres, participaciones ni autoría individual.

Los informes distinguen capturas de laboratorio, comprobaciones públicas de despliegue y alcance parcial de accesibilidad/seguridad. No se declara una certificación ni una auditoría exhaustiva que las pruebas no demuestren.
