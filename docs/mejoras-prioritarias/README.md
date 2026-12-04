# Mejoras prioritarias — 4 de diciembre de 2026

## Alcance y método
Versión React/Vite de SIDAA. Pruebas sobre build de producción en `http://127.0.0.1:3002`, con API aislada sin acceso a la base real. Chrome y Lighthouse se identifican en cada JSON adjunto. Mismo perfil Mobile, navegación y throttling simulado en las tres ejecuciones. La intermedia se conserva para mostrar el diagnóstico; no se mezcla con la comparación final.

| Medición | Rendimiento | Accesibilidad | LCP | CLS | TBT |
|---|---:|---:|---:|---:|---:|
| Antes | 66 | 93 | 7,25 s | 0,200 | 0 ms |
| Intermedia | 74 | 100 | 4,54 s | 0,200 | 48 ms |
| Después | 94 | 100 | 2,51 s | 0 | 12 ms |

Una ejecución por versión en esta etapa; es una comparación controlada, no un estudio de campo ni el percentil 75 de usuarios. TBT no es INP. La variación de TBT no permite afirmar mejora de interacción. La semana 12 incorpora el protocolo repetido de su guía.

## Cambios y evidencia
1. Tarjetas con ancho mínimo adaptable y quiebre de importes, gráficos sin ancho mínimo desbordante y cabecera móvil compacta. Ocho escenarios: Dashboard y Resumen a 320, 390, 768 y 1440 px. Datos sintéticos de hasta 9.999.999.999,99, solo en entorno aislado. JSON con dimensiones y PNG de cada escenario.
2. Aviso legal y directorio con color legible según tema. `main`, enlace para saltar al contenido, h1 por vista y h2 en tarjetas, nombres accesibles en selectores, foco y combobox. Axe no detectó infracciones WCAG A/AA en acceso claro/oscuro y las seis vistas internas comprobadas. Esto no prueba accesibilidad completa.
3. Imágenes WebP con variantes móviles, dimensiones reservadas, fuente Inter local con swap y sin CSS externo de Google Fonts. El acceso sin sesión se renderiza inmediatamente. `body: flow-root` evita el colapso del margen del estado de espera que desplazaba toda la página. Se mantiene el diseño existente.
4. Inicio de sesión, navegación, registro y filtros recorridos con Tab/Enter; el test verifica foco visible. Registro y capturas en `evidencias/teclado-importes.json` y `teclado-filtros.png`.
5. Rutas reales con base inyectada en memoria: token ausente, esquema incorrecto, firma alterada, vencimiento, identidad ausente, aislamiento entre usuarios, importes/fechas inválidos y caída/recuperación de base. 26 pruebas Node aprobadas. Estas pruebas funcionales no constituyen certificación de seguridad ni pentest.

## Reproducir
`npm ci` en raíz, `npm --prefix backend ci`, `npm --prefix sidan-frontend ci`, `npm --prefix sidan-frontend run build`. Abrir una terminal con `npm run preview:integration`. En otra: `npm test`, `node scripts/check-priority.mjs`, `node scripts/check-keyboard.mjs`. Lighthouse: `npx lighthouse http://127.0.0.1:3002/ --only-categories=performance,accessibility,best-practices,seo --output=html --output=json --output-path=resultado --chrome-flags="--headless=new"`.

## Abrir resultados
- [Lighthouse antes](evidencias/lighthouse-antes.report.html)
- [Lighthouse después](evidencias/lighthouse-final.report.html)
- [Medición intermedia](evidencias/lighthouse-despues.report.html)
- [Axe por vista](evidencias/axe.json)
- [Autorización](evidencias/autorizacion.txt)
- [Pruebas completas](evidencias/pruebas-node.txt)

Referencias: [WCAG contraste](https://www.w3.org/WAI/WCAG21/Understanding/contrast-minimum), [NVDA](https://www.nvaccess.org/download/).

## Comprobación con lector real
Se ejecutó NVDA 2026.3.2 portable con Chrome: anunció el landmark principal, el salto de contenido y los controles del carrusel. Se corrigió la lectura de diapositivas ocultas. [Extracto y límites](evidencias/nvda-extracto.txt). No es una auditoría exhaustiva con lector.
