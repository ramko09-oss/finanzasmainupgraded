# Semana 9 — TypeScript y microinteracciones

## Producto integrado
En la versión integrada, cada tarjeta permite elegir y borrar una valoración personal del 1 al 5. Se conserva al recargar la pestaña y cada cuenta tiene sus propias puntuaciones. [Prueba de teclado, recarga y cambio de cuenta](../integracion-next/evidencias/revision-producto.json).

En el hito original, la vista **Herramientas** muestra tres funciones reales: registro diario, balance mensual y consulta de movimientos. Se conserva la aplicación única y su estilo. La guía permite adaptar el modelo al proyecto: `Experience` usa categorías financieras, rutas de las herramientas e imagen/valoración opcionales. En ese hito las tarjetas solo mostraban la puntuación cuando estaba disponible.

`ExperienceCard.tsx` define props, callback opcional y favoritos; `useFavorites.ts` tipa la colección de identificadores. `Card.jsx` y `Timer.jsx`, ya usados por la aplicación, se migraron a TSX. La migración es progresiva: los módulos anteriores en JS siguen operando, sin afirmar que toda la aplicación está tipada. `npm --prefix sidan-frontend run typecheck` ejecuta el control real; el build también lo exige.

La misma tarjeta incorpora Motion: entrada al viewport una vez, variants, hover de 3 px y tap de 0,97. Con movimiento reducido no hay desplazamiento ni escala. Se descartó arrastre en producción porque no aporta a consultar movimientos y puede interferir con el scroll táctil.

La práctica DOCX 09, además de animaciones, pide axe y un modal React Aria. Se implementó `DetailDialog.tsx` con `useDialog`, `useModalOverlay`, confinamiento y retorno de foco. Tab permanece dentro, Escape cierra y devuelve el foco al disparador. Se incluye en esta semana aunque no figure en el reto resumido del PDF.

## Comentario sobre TypeScript (150–250 palabras)
TypeScript ayuda a detectar errores antes de abrir la aplicación. En SIDAA, la interfaz Experience establece que cada herramienta tiene un identificador, un título, una descripción y una categoría válida. Si un componente recibe una categoría como “pago”, que no pertenece a la unión definida, el compilador señala el problema. Esto permite corregir una discrepancia entre quien prepara los datos y quien construye la tarjeta antes de publicar el cambio.

Un segundo error aparece en los eventos. La función onSelect recibe un identificador de tipo string. Pasarle un objeto completo o un número incumple el contrato y produce un error de compilación. El mismo principio se aplica al callback del temporizador: quien lo consume sabe que recibirá segundos expresados como número. Los campos opcionales obligan además a prever tarjetas sin imagen o sin valoración, sin introducir información inventada.

Sin embargo, los tipos desaparecen al ejecutar JavaScript. Una respuesta remota puede tener una estructura inesperada y necesita validación en tiempo de ejecución. Tampoco TypeScript comprueba que un botón sea fácil de alcanzar con teclado, que el foco regrese al cerrar un modal o que una animación respete las preferencias de movimiento. Por eso se complementó el compilador con pruebas de interacción, auditoría axe, capturas móviles y comprobaciones del comportamiento del modal.

## Reproducir y explicar
`npm --prefix sidan-frontend ci`, `npm --prefix sidan-frontend run build`, `npm run preview:integration` y `node scripts/check-week09.mjs`. La cuenta y los datos de esta prueba existen solo en memoria local. Abrir `/#catalogo` tras iniciar sesión. Las capturas, resultado JSON y toma WebM se encuentran en `evidencias/`.

## Reflexión
La entrada permite reconocer las opciones disponibles; el tap confirma la pulsación sin retrasarla. Hover se complementa con botones, foco y texto, porque en móvil no hay puntero. Variants evita duraciones inconsistentes. `interface` expresa la forma del dato y `type` las alternativas de categoría; no se utiliza `any` para silenciar errores.

## Exposición del equipo (8–10 minutos)
Se entrega una toma funcional para apoyar la exposición. No sustituye la grabación personal del equipo: 1) contexto y vista, 2) modelo y errores detectables, 3) props/favoritos, 4) Motion y reducido, 5) modal/teclado, 6) pruebas y límites. Cada integrante puede explicar aproximadamente 1:20–1:30 y mostrar la evidencia correspondiente.

Versión verificable: rama `semana-09-typescript`, commit `25f5aea`. Integrada en main.
