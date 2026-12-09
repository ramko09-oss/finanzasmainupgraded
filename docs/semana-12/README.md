# Semana 12 - Next.js y auditoría de rendimiento

## Qué abrir
- [Ficha de arquitectura (1 página)](Ficha_Arquitectura_Semana_12.pdf).
- [Informe de laboratorio (4 páginas)](Informe_Laboratorio_Semana_12.pdf).
- [Aceptación de rutas, teclado, API y responsive](evidencias/aceptacion.json).
- [Lighthouse antes](evidencias/antes-inicio-1.report.html) y [después](evidencias/despues-inicio-1.report.html). Las doce ejecuciones completas se conservan en `evidencias/`.
- [Components](evidencias/devtools-components.png), [Profiler](evidencias/devtools-profiler.png) y [registro observado](evidencias/profiler-observado.txt).
- [Toma funcional](evidencias/demostracion-semana-12.webm). La explicación e identificación personal corresponde al equipo; esta toma no es un video grupal terminado.

## Guía de trabajo: arquitectura
La rama `semana-12-nextjs` reutiliza `sidan-frontend`, sus estilos, componentes y API. Next.js 15 ofrece Inicio `/`, Acerca `/about` y el flujo financiero existente en `/finanzas`. No se crea otro repositorio ni un segundo frontend paralelo. El hito se conserva en la rama específica y ahora se integra también en `main` y la misma URL de Render. [Validación de la integración](../integracion-next/README.md).

`src/app/layout.tsx` conserva html/body y comparte header, navegación y footer mediante children. Las páginas y el layout son Server Components; FavoriteButton usa `use client`, estado y eventos. Providers contiene QueryClient y sincronización de tema; FinanceApplication carga el flujo interactivo preexistente. La hidratación del tema se ejecuta en el navegador para evitar diferencias entre servidor y cliente.

En el hito original, About es asíncrona y llama a `getReferencePost`: consulta real a `https://jsonplaceholder.typicode.com/posts/1`, valida HTTP y estructura, limita la espera a 8 segundos y declara `next: { revalidate: 3600 }`. Un fallo muestra un mensaje comprensible sin bloquear las finanzas. Pruebas con errores HTTP, JSON y red en `prueba-api.txt`. La API de Metadata define título y descripción por ruta y permite que Next gestione las etiquetas sin duplicar head.

En la web financiera actual, Acerca y Herramientas consultan tipos de cambio de Frankfurter. JSONPlaceholder se puede revisar en la rama de la práctica.

## Instalación y reproducción del hito
Node usado: 24.19.0; npm: 11.17.0. Usar una carpeta de trabajo sin cambios pendientes.

```powershell
git clone --branch semana-12-nextjs https://github.com/ramko09-oss/finanzasmainupgraded.git sidaa-semana-12
cd sidaa-semana-12
npm ci
npm run build
```

Para desarrollar la versión integrada actual: `npm run dev` y abrir `http://localhost:3001`; Next, API y WS comparten el proceso. Para integrar movimientos reales se necesita la configuración PostgreSQL de [instalación](../examen/INSTALACION.md), adaptando el checkout a esta rama; `npm start` sirve Next y API en `http://localhost:3001`. La base debe ser de pruebas y su `.env` no se publica. No ejecutar la inicialización contra una base existente de producción.

Para reproducir la auditoría sin acceder a cuentas o base reales:

```powershell
$env:SIDAA_PREVIEW_FRAMEWORK='next'
$env:PREVIEW_PORT='3000'
node scripts/preview-integration.mjs
```

Este servidor usa datos financieros sintéticos en memoria y loopback. About mantiene la consulta real a la API pública. En otra terminal: `node scripts/check-week12.mjs`; `node scripts/measure-week12.mjs despues`. Las pruebas y el servidor de demostración no forman parte de la interfaz publicada.

## Laboratorio: protocolo y cambios
Se midió build de producción, Chrome 157.0.0.0 y Lighthouse 13.7.0, Mobile, ralentización CPU x4 y red simulada. Tres navegaciones independientes por ruta y versión, sin mezclar escritorio. JSON originales registran hora UTC y configuración exacta; fecha local de medición: 5 de diciembre de 2026 (America/Bogota). Un intento anterior con ruta de imagen inválida fue descartado y no se usa en las tablas.

La línea base válida corresponde al commit `3e63cb6`: PNG original, dimensiones no reservadas y fuente local descubierta desde CSS. La versión optimizada usa WebP, `next/image` con tamaño intrínseco, `sizes` y prioridad para la imagen inicialmente visible; `next/font/local` precarga Inter con ajuste de fuente de respaldo. No se aplica carga diferida al recurso principal visible porque retrasaría su aparición. Se mantienen estilos y contenidos comparables. Los promedios exactos están en `comparacion.json`.

La práctica DOCX complementaria se atiende con debounce de 180 ms en la búsqueda del historial y cálculo memoizado de la lista: el campo responde inmediatamente y agrupa el filtrado. Durante la espera no permite borrar una selección antigua. Se comprobó la entrada, el mensaje de actualización y el resultado final. No se afirma haber medido una mejora de INP: Lighthouse entrega TBT y estas métricas no son equivalentes. Se registran mejoras de LCP y CLS; la estabilidad inicial ya era buena y su cambio absoluto es pequeño.

## Tiempo de respuesta del historial

En la versión integrada se midió el tiempo hasta la siguiente actualización visual al hacer clic en el filtro, escribir «Movimiento» y salir con Tab. Se usó Chrome con CPU ×4 y una base aislada con un movimiento. El INP de las tres visitas fue **32, 32 y 40 ms**. Estas sesiones de laboratorio describen el recorrido probado. Para comparar la mejora de INP haría falta repetir el mismo recorrido en la versión anterior. [Mediciones por visita](evidencias/inp-historial.json). El recorrido se ejecuta con el servidor de prueba de la versión integrada y `npm run check:integration`.

## React DevTools
Se usó React DevTools Inline 8, la herramienta real de React, para inspeccionar la aplicación Next en desarrollo en el puerto 3004. Components muestra FavoriteButton con props vacías y un estado booleano. Profiler registra dos commits al activar y desactivar el favorito, señalando FavoriteButton como causa. La captura y el texto conservan la duración observada; no se equipara a INP ni a tiempos de producción. No se añadió memoización al botón: no se observó una repetición que la justificara. El memo del historial evita recalcular una lista mientras el texto aún no se ha estabilizado.

Reproducción: `npm --prefix tools/react-inspector ci`; iniciar Next con `npm --prefix sidan-frontend run dev -- --hostname 127.0.0.1 --port 3004`, iniciar `npm --prefix tools/react-inspector run dev` y ejecutar `node scripts/profile-week12.mjs`. La instrumentación se inyecta solo en el navegador de prueba, antes de React; no se añade al bundle del producto. El inspector muestra las pestañas Components y Profiler.

## Reflexión para explicar
- `/about` existe por la convención `app/about/page.tsx`. El layout comparte identidad y navegación; children es la página activa.
- Estado, eventos y APIs del navegador requieren cliente. Contenido estático y consulta pública pueden permanecer en servidor; hay que controlar errores, caché y tiempos de espera.
- Next cambia la organización de rutas y el reparto servidor/cliente; no garantiza automáticamente buen rendimiento.
- Un score alto no garantiza rapidez en todos los equipos. Repetir revela variación de CPU, caché y red.
- LCP es aparición del contenido principal; CLS son desplazamientos inesperados; INP mide respuesta a interacciones. TBT diagnostica bloqueo durante la carga.

## Guion de laboratorio (4 minutos)
Integrante 1, 40 s: presentar Inicio/Acerca y el objetivo. Integrante 2, 40 s: mostrar protocolo Mobile y las tres repeticiones. Integrante 3, 40 s: explicar PNG, WebP y dimensiones. Integrante 4, 40 s: comparar promedios y reconocer variación. Integrante 5, 40 s: mostrar Components, Profiler y favorito. Integrante 6, 40 s: distinguir INP/TBT, límites y siguiente mejora. El equipo debe identificarse y explicar sobre el producto; no atribuir a un integrante tareas personales que no hayan sido confirmadas.

Referencias oficiales: [Next 15](https://nextjs.org/docs/15/app/getting-started/layouts-and-pages), [Image](https://nextjs.org/docs/15/app/api-reference/components/image), [fuentes](https://nextjs.org/docs/15/app/getting-started/fonts), [React DevTools](https://react.dev/learn/react-developer-tools), [Web Vitals](https://web.dev/articles/vitals).
