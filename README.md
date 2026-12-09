# SIDAA Finanzas

Aplicación para registrar ingresos y gastos, consultar el historial y analizar las finanzas personales.

## Entrega de semanas 9 a 12

[Abrir la entrega por semana, guía y evidencia](docs/entrega-semanas-09-12/README.md). Incluye las mejoras prioritarias, informes PDF, capturas, tomas funcionales, pruebas y comparación Lighthouse. Cada semana conserva su rama y commit.

La aplicación integra las semanas 9 a 12 con React + Next.js 15 en `main`: Inicio `/`, Acerca `/about` y las finanzas en `/finanzas`. [Validación conjunta y compatibilidad](docs/integracion-next/README.md). Las ramas semanales conservan los hitos evaluables.

## Entrega histórica del examen de semana 8

- **Aplicación desplegada:** https://finanzasmainupgraded.onrender.com/
- **Rama:** `main`. **Commit de la aplicación evaluada:** `f736e2eaf5acad9194d0135eb8b2261534ee3139`.
- **[Informe técnico y evidencias organizadas](docs/examen/README.md)**: informe grupal, capturas, accesibilidad manual, pruebas y reporte Lighthouse completo.
- **[Video grupal de exposición](https://youtu.be/FHAjr41D-Qc)**.
- **[Instrucciones de instalación y ejecución local](docs/examen/INSTALACION.md)**.

## Tecnologías y estructura

La interfaz utiliza React, Next.js App Router y Chart.js. Express mantiene la API PostgreSQL, JWT y WebSocket en el mismo proceso y origen. El desarrollo semanal evolucionó de Context a Zustand, conservando TanStack Query y los componentes accesibles.

```text
finanzasmainupgraded/
├── backend/               API, autenticación y acceso a la base de datos
├── sidan-frontend/        Aplicación React + Next y recursos visuales
├── tests/                 Pruebas de regresión
├── scripts/               Publicación, configuración y comprobación local
├── tools/react-inspector/ Inspector local de componentes
├── docs/                  Documentación y evidencias técnicas
├── .github/workflows/     Despliegue automático en Render
├── package.json           Comandos de la aplicación integrada
├── render.yaml            Configuración de referencia para Render
└── DEPLOYMENT.md           Procedimiento de publicación
```

- `sidan-frontend/src/views/`: acceso, navegación, dashboard, registro, historial, analítica, resumen mensual y gráficas.
- `sidan-frontend/src/components/`: elementos reutilizables, como `Card`.
- `sidan-frontend/src/api.js`: sesión, cliente API, conversión de moneda y cálculos financieros.
- `sidan-frontend/src/styles.css`: diseño original, tarjetas, navegación responsive y temas.
- `sidan-frontend/public/img/`: identidad visual y carrusel de acceso.
- `backend/`: API y acceso a la base de datos.
- `tests/`: comprobaciones de sesión, fechas, cálculos y filtros.

## Ejecutar localmente

Sigue la [guía de instalación actual](docs/entrega-semanas-09-12/INSTALACION.md). Requiere Git, Node.js 22.12+ de la rama 22 o Node.js 24, npm y una base PostgreSQL de pruebas accesible con SSL. El archivo `.env` se configura en la **raíz** del repositorio. `backend/.env.example` sirve de plantilla para PostgreSQL.

```powershell
npm run build
node backend/init_postgres_db.js
npm start
```

La inicialización se necesita para preparar las tablas de una base nueva; no se ejecuta como parte de cada despliegue. Abre `http://localhost:3001`. Para desarrollar la aplicación integrada, usa `npm run dev` en lugar de `npm start`.

## Funciones

- Registro de cuenta, acceso, sesión temporal o recordada y cierre de sesión.
- Registro de ingresos y gastos con fecha, descripción y categoría.
- Historial con búsqueda por concepto, fecha o importe en la moneda elegida, edición de un movimiento y eliminación confirmada.
- Dashboard con saldo acumulado, comparación mensual, gráficos y salud financiera.
- Analítica por categorías con periodo, búsqueda, tipo e intervalos de importe.
- Resumen mensual y gráficas de evolución, ingresos, gastos y balance.
- Monedas USD, EUR, PEN y MXN; tema claro u oscuro y navegación móvil.
- [Directorio de referencia](https://finanzasmainupgraded.onrender.com/#directorio) con instituciones, países y enlaces a sus publicaciones. Se puede buscar y actualizar sin iniciar sesión.

Hay una sola aplicación Next desde `/`, con el área financiera en `/finanzas`. Los enlaces antiguos `/react/` y los marcadores `/#historial`, `/#resumen` y otros apartados financieros llevan a `/finanzas`. No se carga ninguna interfaz paralela ni se necesita un script externo de Chart.js.

En Herramientas puedes valorar cada opción de 1 a 5 o quitar la puntuación. La valoración se conserva para tu cuenta al recargar esa pestaña. Las herramientas favoritas se comparten entre Inicio y el catálogo y se conservan en la pestaña al recargar. El catálogo y Acerca consultan cotizaciones fechadas de Frankfurter. La rama histórica de semana 11 conserva la práctica con JSONPlaceholder.

Los movimientos se actualizan manualmente y cada 30 segundos mientras la página está visible. Los errores de conexión conservan los últimos datos cargados y permiten reintentar. Una sesión inválida oculta los datos y vuelve al acceso. El registro usa las tasas fijas indicadas en el formulario y guarda el equivalente en centavos de USD. Las cotizaciones externas se consultan por separado.

## Comprobación y publicación

```powershell
npm test
npm run preview:integration
```

El servidor de comprobación abre `http://127.0.0.1:3000` con datos locales de prueba y sin acceso a la base de datos. Permite probar acceso, registro de cuenta, alta y borrado de movimientos y estados vacíos o de error.

El flujo de commit, push a GitHub y despliegue único en Render está descrito en `DEPLOYMENT.md`.

El componente reutilizable `Card` y las capturas reales de React DevTools se
documentan en [Componentes y estado de la interfaz](docs/REACT-VERIFICATION.md).
La gestión de temporizadores, eventos, título y solicitudes asíncronas se explica
en [Efectos y ciclo de vida](docs/EFFECTS.md), con dependencias, limpieza y evidencias.
El inspector y el servidor con datos ficticios son herramientas de desarrollo;
no forman parte de la interfaz ni de los servicios publicados en producción.
El repositorio conserva código fuente, pruebas, documentación y configuración.
Dependencias instaladas, builds, archivos privados y paquetes ZIP quedan fuera de Git.

## Licencia

MIT.
