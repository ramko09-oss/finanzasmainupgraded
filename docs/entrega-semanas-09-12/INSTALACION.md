# Instalar y abrir las entregas actuales

## Aplicación integrada de producción (main)
Requisitos usados: Node 24.19.0, npm 11.17.0 y Git. PostgreSQL de pruebas para guardar datos reales. Los comandos se ejecutan en la raíz.

```powershell
git clone https://github.com/ramko09-oss/finanzasmainupgraded.git
cd finanzasmainupgraded
npm ci
npm run build
```

Crear `.env` en la raíz con PORT=3001, DB_TYPE=postgres, DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME, DB_SSL=true y JWT_SECRET aleatorio propio. No versionar ese archivo ni copiar credenciales de producción. Solo en una base nueva y vacía de pruebas, preparar tablas con `node backend/init_postgres_db.js`. Luego:

```powershell
npm start
```

Abrir `http://localhost:3001`. El proceso sirve la aplicación, API y WebSocket. Comprobar `/api/health` y crear una cuenta propia de pruebas. Health confirma el proceso, no por sí solo la base de datos. Para desarrollo, mantener el backend y abrir otra terminal con `npm run dev:react` (Vite indica su puerto).

## Pruebas sin base ni cuentas reales
Después de instalar/compilar:

```powershell
npm run preview:integration
```

Abrir `http://127.0.0.1:3002`. Este servidor usa datos sintéticos en memoria. Para los tests, `npm test`; para semana 11, `node scripts/check-week11.mjs`. Las cuentas introducidas en este modo no existen en Render.

## Revisar una semana histórica
Usar otra copia del repositorio o guardar primero los cambios propios. Seleccionar la rama indicada en el índice, ejecutar `npm run build` y seguir el README de esa semana. No asumir que Context sigue en main: se conserva en codex/semana-10 y después se migra a Zustand.

## Semana 12 (rama Next)
Clonar con `git clone --branch semana-12-nextjs https://github.com/ramko09-oss/finanzasmainupgraded.git sidaa-semana-12`. Dentro de esa carpeta ejecutar `npm ci` y `npm run build`.

Para Inicio/Acerca en desarrollo: `npm --prefix sidan-frontend run dev`, puerto 3000. Para toda la aplicación integrada, configurar base de pruebas y ejecutar `npm start`, puerto 3001. Para el entorno aislado de auditoría, seguir [README de semana 12](../semana-12/README.md), que indica las dos variables del servidor local en puerto 3000.

## Abrir los archivos de evidencia
PDF: cualquier visor PDF. HTML Lighthouse: Chrome o Edge. PNG: cualquier visor de imágenes. WebM: navegador o reproductor compatible. JSON/TXT: registro detallado para reproducir las pruebas. Ninguna captura o toma requiere iniciar sesión en producción.
