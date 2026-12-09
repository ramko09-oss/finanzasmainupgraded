# Instalar y ejecutar SIDAA (versión integrada)

## Requisitos
Git, Node.js 22.12+ de la rama 22 o Node.js 24, npm y PostgreSQL de pruebas. Ejecutar los comandos desde la raíz del repositorio. La aplicación usa Next.js 15; Vite queda únicamente como herramienta de pruebas e inspección del historial.

```powershell
git clone https://github.com/ramko09-oss/finanzasmainupgraded.git
cd finanzasmainupgraded
npm ci
npm run build
```

## Con una base de pruebas
Crear `.env` en la raíz con `PORT=3001`, `DB_TYPE=postgres`, `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `DB_SSL=true` y un `JWT_SECRET` aleatorio propio. No publicar credenciales. Solo si la base está nueva y vacía, preparar las tablas con `node backend/init_postgres_db.js`; nunca hacerlo sobre la base de producción.

```powershell
npm start
```

Abrir `http://localhost:3001`. Inicio `/`, Acerca `/about` y Mis finanzas `/finanzas` comparten Next, API y WebSocket. `/api/health` confirma el proceso; no demuestra por sí solo que la base sea accesible. Para desarrollo con recarga automática usar `npm run dev` en lugar de `npm start`, en el mismo puerto.

## Comprobar sin base ni cuentas reales
Después de instalar y compilar:

```powershell
npm run preview:integration
```

Abrir `http://127.0.0.1:3000`. Este servidor usa las rutas de autenticación y movimientos reales, con almacenamiento temporal en memoria. Permite registrar una cuenta, probar movimientos y usar dos pestañas; los datos se pierden al cerrarlo. No conecta con Render. Para usar un PostgreSQL local sin TLS, configure `DB_SSL=false` con host y puerto locales. En otra terminal:

```powershell
npm test
npm run check:integration
npm --prefix sidan-frontend run typecheck
npm --prefix sidan-frontend run lint
```

Las pruebas de navegador requieren Chrome y los binarios de grabación de Playwright (`npx playwright install`). La auditoría usa una API pública real; hace falta Internet. Las pruebas negativas con errores controlados se distinguen de la producción.

## Revisar una semana histórica
Usar otra copia del repositorio, seleccionar la rama y el commit del índice y seguir su README. Context se conserva en `semana-10-context`: la guía 11 lo migra a Zustand. Las mediciones antes/después de semana 12 identifican sus dos commits; no deben sobrescribirse con cifras de otro entorno. Los scripts históricos pueden requerir el frontend Vite de su rama. Para la integración actual utilizar los comandos de esta página.

## Evidencias
Las verificaciones nuevas se escriben por defecto en `tmp/verificacion-producto` o en la carpeta indicada mediante `INTEGRATION_EVIDENCE_DIR`.

PDF: visor PDF. Reportes Lighthouse HTML: Chrome/Edge. Capturas PNG: visor de imágenes. Tomas WebM: navegador o reproductor. JSON/TXT: resultados detallados. Las tomas de prueba no sustituyen la exposición e identificación personal del equipo.
