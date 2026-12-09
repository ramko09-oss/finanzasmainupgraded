"""Genera informes breves a partir de evidencias reales conservadas en docs/."""
from pathlib import Path
import json, statistics, re, sys
from xml.sax.saxutils import escape
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, Image, PageBreak
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.pagesizes import A4
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from PIL import Image as PILImage
from pypdf import PdfReader

ROOT=Path(__file__).resolve().parents[1]
pdfmetrics.registerFont(TTFont('Arial', 'C:/Windows/Fonts/arial.ttf'))
pdfmetrics.registerFont(TTFont('Arial-Bold', 'C:/Windows/Fonts/arialbd.ttf'))
pdfmetrics.registerFontFamily('Arial',normal='Arial',bold='Arial-Bold',italic='Arial',boldItalic='Arial-Bold')
S=getSampleStyleSheet()
S.add(ParagraphStyle(name='BodyES',fontName='Arial',fontSize=10,leading=14,spaceAfter=8,textColor=colors.HexColor('#23364a')))
S.add(ParagraphStyle(name='TitleES',fontName='Arial-Bold',fontSize=23,leading=28,spaceAfter=15,textColor=colors.HexColor('#164e63')))
S.add(ParagraphStyle(name='HeadingES',fontName='Arial-Bold',fontSize=13,leading=17,spaceBefore=10,spaceAfter=7,textColor=colors.HexColor('#087f8c')))
S.add(ParagraphStyle(name='SmallES',fontName='Arial',fontSize=8,leading=11,spaceAfter=6,textColor=colors.HexColor('#526278')))
W=A4[0]-84
def p(t,style='BodyES'): return Paragraph(t,S[style])
def h(t): return p(t,'HeadingES')
def image(relative,maxh=210,maxw=W):
    path=ROOT/relative
    with PILImage.open(path) as im: w,hh=im.size
    scale=min(maxw/w,maxh/hh)
    return Image(str(path),width=w*scale,height=hh*scale,hAlign='CENTER')
def table(rows,widths=None):
    data=[[p(escape(str(c)),'SmallES') for c in row] for row in rows]
    t=Table(data,colWidths=widths or [W/len(rows[0])]*len(rows[0]),hAlign='LEFT',repeatRows=1)
    t.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,0),colors.HexColor('#e5f2f4')),('ROWBACKGROUNDS',(0,1),(-1,-1),[colors.white,colors.HexColor('#f6f8fa')]),('VALIGN',(0,0),(-1,-1),'TOP'),('LEFTPADDING',(0,0),(-1,-1),7),('RIGHTPADDING',(0,0),(-1,-1),7),('TOPPADDING',(0,0),(-1,-1),5),('BOTTOMPADDING',(0,0),(-1,-1),4),('LINEBELOW',(0,0),(-1,0),.5,colors.HexColor('#8abfc8'))]))
    return t
def build(relative,pages,expected):
    if '--next-only' in sys.argv and 'semana-12/' not in relative:return
    target=ROOT/relative;target.parent.mkdir(parents=True,exist_ok=True)
    story=[]
    for i,items in enumerate(pages):
        if i: story.append(PageBreak())
        story.extend(items)
    def decor(c,d):
        c.setStrokeColor(colors.HexColor('#c8dce2'));c.line(42,38,A4[0]-42,38)
        c.setFont('Arial',8);c.setFillColor(colors.HexColor('#526278'))
        c.drawString(42,25,'SIDAA Finanzas | Entrega organizada al 5 de diciembre de 2026')
        c.drawRightString(A4[0]-42,25,str(d.page))
    SimpleDocTemplate(str(target),pagesize=A4,rightMargin=42,leftMargin=42,topMargin=38,bottomMargin=50,title=target.stem.replace('_',' '),author='Equipo SIDAA').build(story,onFirstPage=decor,onLaterPages=decor)
    n=len(PdfReader(target).pages)
    if n!=expected: raise ValueError(f'{relative}: {n} páginas; se esperaban {expected}')
    print(f'{relative}: {n} páginas')

GITHUB='https://github.com/ramko09-oss/finanzasmainupgraded'
def repo(branch,sha):return p(f'Repositorio: <link href="{GITHUB}/tree/{branch}" color="#087f8c">finanzasmainupgraded / {branch}</link><br/>Commit de implementación: {sha}.','SmallES')
def caption(text):return p(text,'SmallES')

build('docs/mejoras-prioritarias/Informe_Mejoras_Prioritarias.pdf',[
 [p('Mejoras prioritarias','TitleES'),p('Corrección visual, accesibilidad, rendimiento y recuperación. Versión React + Vite; pruebas del 4 de diciembre de 2026.'),repo('main','3a43b344d7ee8e6fc134edba1f78f35009c1e6c9'),
  h('1. Problemas y correcciones'),table([['Hallazgo','Cambio aplicado','Comprobación'],['Importes largos recortados','Tarjetas adaptables, quiebre del importe y gráficos sin ancho mínimo desbordante','Dashboard y Resumen a 320, 390, 768 y 1440 px'],['Contraste y estructura','Color de texto legal/directorio, main, salto al contenido, h1/h2, nombres de controles y foco','Axe en acceso claro/oscuro y seis vistas internas'],['Carga lenta y saltos','WebP móvil, dimensiones, fuente local, acceso sin espera innecesaria y body flow-root','Lighthouse comparable antes/después']],[105,204,W-309]),
  h('2. Resultados de rendimiento'),table([['Versión','Score','LCP','CLS','TBT'],['Antes','66','7,25 s','0,200','0 ms'],['Después','94','2,51 s','0','12 ms']]),p('Se conservaron los HTML y JSON originales. Una ejecución por versión en esta etapa, mismo perfil Mobile y servidor local aislado. La medición intermedia (74 puntos) se adjunta como diagnóstico, sin mezclarla con el resultado final.'),
  p('LCP y CLS mejoraron en el escenario medido; el incremento de TBT impide afirmar una mejora de interacción. TBT no es INP. Estas mediciones no representan el percentil 75 de usuarios reales.'),
  image('docs/mejoras-prioritarias/evidencias/importes-resumen-1440.png',150),caption('Resumen con importes largos, escritorio. Los ocho escenarios completos están en evidencias/.')],
 [p('Accesibilidad y recuperación','TitleES'),h('3. Teclado y lector de pantalla'),p('Se recorrieron inicio de sesión, registro, navegación y filtros con Tab y Enter, verificando foco visible. Axe no detectó infracciones en los escenarios documentados; el resultado automatizado no equivale a una auditoría completa.'),
  p('Con NVDA 2026.3.2 se comprobaron el landmark principal, el enlace de salto y controles del carrusel. Se corrigió la lectura de diapositivas ocultas. El extracto conserva únicamente anuncios de la aplicación. Esta comprobación con lector fue parcial; no se presenta como revisión exhaustiva de todos los formularios.'),
  image('docs/mejoras-prioritarias/evidencias/teclado-filtros.png',190),caption('Evidencia de navegación y controles. Registro detallado: teclado-importes.json y nvda-extracto.txt.'),
  h('4. Autorización y recuperación aisladas'),p('Se ejecutaron las rutas reales con una base inyectada en memoria, sin tocar cuentas o movimientos de producción. Se probaron token ausente, esquema incorrecto, firma alterada o ajena, vencimiento, identidad inválida, lectura y borrado entre usuarios, importes/fechas inválidos y caída temporal de la base.'),
  p('Las peticiones no autorizadas se rechazaron y una petición posterior se recuperó tras restaurar el servicio. La batería de esta etapa tuvo 26 pruebas aprobadas. Son pruebas funcionales y negativas acotadas: no constituyen certificación de seguridad ni un pentest.'),
  h('5. Cómo reproducir y localizar evidencia'),p('Instalar dependencias, compilar y ejecutar npm run preview:integration. En otra terminal: npm test, node scripts/check-priority.mjs y node scripts/check-keyboard.mjs. Usar el commit de esta etapa para reproducir sus selectores y resultados históricos.'),caption('Archivos: lighthouse-antes.report.html, lighthouse-final.report.html, axe.json, autorizacion.txt, pruebas-node.txt y capturas de importes. Publicación inicial verificada mediante el SHA devuelto por /api/health; no se consultó el estado del panel de Render.')]
],2)

reflection=(ROOT/'docs/semana-09/README.md').read_text(encoding='utf8').split('## Comentario sobre TypeScript (150–250 palabras)')[1].split('## Reproducir')[0].strip()
build('docs/semana-09/Informe_Semana_09.pdf',[
 [p('Semana 9 · TypeScript','TitleES'),repo('semana-09-typescript','25f5aeabe597d91623ae5160e28994b60f1c204b'),
  h('1. Propósito y desarrollo'),p('Se incorporó la vista Herramientas a la aplicación existente con tres funciones financieras: registro, balance mensual e historial. Se mantuvo el diseño original y se adaptó el modelo Experience al dominio de SIDAA, como permite la guía.'),
  table([['Elemento solicitado','Implementación'],['Modelo y propiedades','Experience: id, título, descripción y categoría; imagen y valoración opcionales. ExperienceCardProps y callbacks tipados.'],['Estado y hook','useFavorites maneja identificadores tipados. La selección y el botón favorito actualizan la interfaz.'],['Migración progresiva','Card y Timer existentes se migraron a TSX. allowJs permite la convivencia con módulos anteriores; no se afirma una migración total.']],[115,W-115]),
  h('2. Comentario sobre TypeScript (150-250 palabras)'),*[p(escape(t)) for t in reflection.split('\n\n')],
  caption('Compilación: npm --prefix sidan-frontend run typecheck. El build también comprueba tipos. No se utilizaron any para ocultar errores ni valoraciones inventadas.')],
 [p('Semana 9 · Interacción accesible','TitleES'),h('3. Laboratorio: Motion'),p('ExperienceCard comparte variants de entrada al viewport, hover de 3 px y tap de escala 0,97. La entrada se realiza una vez. Con prefers-reduced-motion se eliminan desplazamiento y escala. El arrastre opcional se omitió porque no aporta al flujo financiero y puede interferir con el desplazamiento táctil.'),
  h('4. Práctica 09: modal y axe'),p('DetailDialog utiliza React Aria useDialog/useModalOverlay y FocusScope. El foco entra al diálogo, Tab permanece dentro, Escape cierra y el foco vuelve al botón que lo abrió. La funcionalidad no depende del hover y se conserva en móvil.'),
  image('docs/semana-09/evidencias/modal-teclado.png',220),caption('Modal real del proyecto. Ver también tarjetas-escritorio.png, movil-movimiento-reducido.png y demostracion-semana-09.webm.'),
  h('5. Resultados y reflexión'),p('El registro pruebas.json confirma favoritos, confinamiento de foco, Escape, retorno al disparador, móvil y movimiento reducido. Axe registró cero infracciones en la vista comprobada. Los tipos previenen incompatibilidades, mientras las pruebas de interacción verifican comportamiento que el compilador no puede garantizar.'),
  h('6. Reproducción y exposición'),p('En esta rama: compilar, iniciar npm run preview:integration y ejecutar node scripts/check-week09.mjs. La cuenta y los movimientos de prueba son locales. El guion del README distribuye una exposición de 8-10 minutos entre seis participantes; la toma funcional adjunta es apoyo y no sustituye la grabación personal del equipo.'),caption('Fuentes: guía de trabajo 123253661, laboratorio 123555584 y prácticas DOCX 132201007/132426847 de semana 9. Los dos DOCX contienen la misma práctica.')]
],2)

build('docs/semana-10/Informe_Semana_10.pdf',[
 [p('Semana 10 · Context API','TitleES'),repo('semana-10-context','68f5aff940e70490aed7dba401148a7993a9d0da'),h('1. Objetivo y continuidad'),p('La semana 10 parte del commit 25f5aea y conserva las tarjetas tipadas y sus interacciones. El objetivo es compartir tema y avisos sin transmitir propiedades por componentes que no las necesitan.'),
  h('2. Antes y después del prop drilling'),table([['Antes (semana 9)','Después (semana 10)'],['App calcula el tema y pasa valores/callbacks por Auth y AppLayout hasta los botones.','ThemeProvider envuelve una vez el árbol. ThemeButton consume useThemeContext directamente.'],['El transporte y las vistas no tienen una lista compartida de avisos.','NotificationProvider centraliza lista y acciones. Bell y Panel consumen useNotifications sin intermediarios.']]),
  h('3. Contratos y acciones'),p('ThemeContext expone tema y toggleTheme. NotificationContext contiene notificaciones, addNotification, markAsRead y clearNotifications. unreadCount se deriva de read:false; no se guarda otra copia del contador. Los hooks producen un error descriptivo fuera de sus Providers, comprobado en pruebas-context.txt.'),
  p('Cada aviso tiene id, title, message, createdAt, type y read. El evento de transporte se valida y el adaptador agrega read:false. Los ids repetidos se ignoran y la lista se limita a 50 entradas en memoria. useCallback mantiene estables las acciones para no reiniciar la conexión con cada render.'),
  h('4. Puente entre los cursos'),p('Servidor WebSocket → evento notification:new → validación del payload → addNotification → NotificationContext → contador, panel y anuncio aria-live.'),
  p('El botón temporal del ejercicio se sustituye en la integración por “Sincronizar mis sesiones” y por avisos de movimientos reales. La interfaz publicada no incorpora un generador de datos de demostración.'),caption('Los Providers y consumidores de Context permanecen revisables en esta rama, aunque la semana 11 migre a Zustand.')],
 [p('Semana 10 · WebSocket propio','TitleES'),h('5. Servidor y protocolo'),p('server/realtime.js utiliza ws estándar sobre el servidor HTTP existente. No se usa Socket.IO ni un servicio externo de mensajes. En Render, HTTPS/WSS comparten el proceso y el origen.'),
  table([['Modo','Mensajes y aislamiento'],['Laboratorio local','join-room y publish-notification. Salas separadas; solo escucha 127.0.0.1:3003.'],['Producto autenticado','authenticate envía JWT en el primer mensaje; el servidor determina user:id. request-sync solicita actualización de la misma cuenta. No permite publicar avisos arbitrarios.'],['Respuesta','server:ready, room:joined, notification:new o server:error. El cliente normaliza antes de modificar el estado.']],[112,W-112]),
  h('6. Flujo funcional'),image('docs/semana-10/evidencias/cliente-1.png',225),caption('Un cliente muestra el aviso y el contador sin recargar. cliente-2.png y ambas tomas WebM documentan el segundo receptor.'),
  p('El hook se monta una vez por sesión. Cierra socket, listeners y temporizadores al salir; reconecta con espera creciente. El servidor mantiene heartbeat, elimina conexiones perdidas y limpia salas vacías. Tamaño y frecuencia de mensajes se limitan para contener entradas inválidas.')],
 [p('Semana 10 · Pruebas y explicación','TitleES'),h('7. Pruebas de aceptación'),table([['Prueba','Resultado registrado'],['Context','Consumo dentro de Provider; error descriptivo fuera; contratos compilados.'],['Dos clientes','Ambos reciben el mismo aviso en su sala, actualizan contador y panel; marcar leído reduce pendientes y limpiar elimina entradas.'],['Salas distintas','El evento no llega a otra sala. Cambiar de sala elimina la pertenencia anterior.'],['Mensajes inválidos','JSON y payload incorrectos no se distribuyen.'],['Autorización','Se rechazan credenciales incorrectas, elección de otra cuenta y publicación arbitraria.'],['Limpieza','Cerrar clientes elimina sus salas y recursos asociados.']],[110,W-110]),
  h('8. Instalación y pruebas'),p('Servidor local: npm --prefix server ci y npm --prefix server start. Configurar VITE_WS_URL=ws://127.0.0.1:3003/ws y VITE_WS_ROOM=finanzas únicamente para el laboratorio. Iniciar Vite. Para el flujo autenticado aislado: npm run preview:integration y node scripts/check-week10.mjs. Pruebas de servidor: node --test tests/realtime.test.mjs.'),
  h('9. Reflexión y límites'),p('HTTP responde a solicitudes; WebSocket sostiene un canal bidireccional. Context distribuye el estado, pero no transporta mensajes. Por eso el listener valida y llama a una acción, en lugar de modificar la lista directamente. La identidad de producción decide la sala para impedir que el cliente seleccione otra cuenta.'),
  p('Las pruebas son funcionales y acotadas. No constituyen certificación de seguridad. Los modos de salas libres y cuentas sintéticas se limitan al entorno local; no se habilitan en Render.'),
  h('10. Exposición'),p('Guion de 8-10 minutos: contexto y prop drilling; tema; avisos y contador derivado; protocolo; dos clientes y aislamiento; limpieza y conclusiones. Las seis personas deben identificarse y explicar su tramo. Los archivos de demostración no contienen una participación personal que no se haya grabado.'),caption('Guías fuente: Desarrollo Web 125221808 y Laboratorio 125610087. El README conserva el contrato completo, decisiones y comandos.')]
],3)

build('docs/semana-11/Informe_Semana_11.pdf',[
 [p('Semana 11 · API y caché','TitleES'),repo('feature/week11-tanstack-query','aab58ab7c915bb66525ed42f92d5a27c352e13cb'),h('1. Objetivo y arquitectura'),p('Sobre la versión integrada de semana 10 (68f5aff), el catálogo consulta una API pública con TanStack Query; Zustand administra tema, usuario en memoria y avisos. Se reutilizan la misma aplicación, tarjetas, estilos y servidor WebSocket.'),
  p('API REST → getExperiences(page) → useExperiences(page) → RemoteCatalog → ExperienceCard. Providers crea un único QueryClient para todo el árbol, evitando cachés independientes por componente.'),
  h('2. Endpoint, tipos y consulta'),p('Fuente exigida: https://jsonplaceholder.typicode.com/posts?_page={page}&amp;_limit=6. CatalogPost define userId, id, title y body. El nombre separa el dato remoto del modelo financiero Experience de semana 9; un adaptador reutiliza la tarjeta.'),
  table([['Concepto','Decisión'],['queryKey',"['experiences', page]: cada página conserva su entrada de caché."],['queryFn','getExperiences(page), con AbortSignal, response.ok y validación del JSON.'],['staleTime','60.000 ms: datos frescos durante un minuto.'],['gcTime','300.000 ms: una entrada inactiva puede eliminarse tras cinco minutos.'],['Paginación','page local; seis tarjetas; Anterior deshabilitado en página 1; keepPreviousData conserva contenido al cambiar.']],[105,W-105]),
  h('3. Estados de interfaz'),p('Carga con role=status; error con role=alert y botón Reintentar; contenido al resolver. Los registros provienen de la API real, no de un arreglo fijo. La interfaz identifica la fuente externa y evita confundirla con movimientos privados o asesoramiento financiero.')],
 [p('Pruebas del catálogo','TitleES'),h('4. Protocolo y resultados'),p('check-week11.mjs registra las URL solicitadas: página 1, página 2 y retorno a 1. Mientras la primera respuesta seguía fresca, el retorno no produjo otra solicitud. Se adjuntan las respuestas reales de ambas páginas. El retraso de 700 ms permite capturar carga; el escenario 503 se inyecta solo en el test y después se restaura la API.'),
  image('docs/semana-11/evidencias/catalogo-pagina-2.png',205),caption('Página 2 con seis publicaciones diferentes. La toma WebM muestra el recorrido 1 → 2 → 1.'),
  image('docs/semana-11/evidencias/error-api.png',170),caption('Error HTTP controlado. Tras Reintentar, vuelve el contenido real.'),
  table([['Criterio','Evidencia'],['Carga, tarjetas y páginas','carga.png, catalogo-pagina-1.png y catalogo-pagina-2.png'],['Caché y recuperación','pruebas-query-store.json: contador de solicitudes y recovery:true'],['Responsive','catalogo-movil.png; vista de escritorio conservada']],[140,W-140])],
 [p('Laboratorio · Estado global','TitleES'),h('5. Migración Context → Zustand'),p('Se migraron los consumidores antes de retirar los Providers anteriores: App, ThemeButton, NotificationBell, NotificationPanel y el hook de conexión. La versión Context se conserva en semana-10-context. Cada consumidor utiliza un selector del dato que necesita.'),
  table([['Dato','Responsable','Persistencia'],['Publicaciones remotas','TanStack Query','Caché en memoria'],['Tema','Zustand + BroadcastChannel','Solo theme en sidaa-app-store'],['Usuario y avisos','Zustand','Memoria; avisos limitados a 50'],['Página y favoritos','Estado local de la vista','No se presentan como datos permanentes']]),
  h('6. Integración y sincronización'),p('Servidor ws de semana 10 → notification:new → validación → acción addNotification de Zustand → contador, panel y anuncio. No se abre un socket por render ni se crea otro servidor. Se repitió el flujo de dos clientes después de la migración.'),
  p('BroadcastChannel transmite el cambio de tema entre pestañas del mismo origen. Se cierra al desmontar y no reenvía un mensaje recibido. Persistir un valor no sincroniza por sí solo las pestañas; el canal resuelve ese paso. No sincroniza equipos diferentes.'),
  image('docs/semana-11/evidencias/tema-persistente.png',175),caption('Tema tras recarga. El test verifica además otra pestaña y que persisted.state contiene únicamente theme.'),
  p('Se verificaron deduplicación, lectura, limpieza, persistencia y migración sin cambiar el protocolo WebSocket. La batería integrada de la semana contiene 29 pruebas aprobadas.')],
 [p('Decisiones y reflexión','TitleES'),h('7. Dificultades resueltas'),p('Se separó el modelo remoto del financiero para reutilizar tarjetas sin mezclar significados. Se mantuvo el servidor al migrar el estado, evitando cambiar dos responsabilidades a la vez. La sincronización entre pestañas necesitó evitar el eco de mensajes y liberar el canal al desmontar.'),
  h('8. Respuestas para la exposición'),table([['Pregunta','Explicación breve'],['¿Consulta remota o estado local?','La API es la fuente del catálogo; Query gestiona espera, errores y frescura. Un botón, página o preferencia pertenece a la interacción del navegador.'],['¿Por qué page en queryKey?','Sin la página, respuestas distintas ocuparían la misma clave y se perdería su separación.'],['¿Por qué no fetch en cada tarjeta?','Se multiplicarían solicitudes y estados duplicados. Un hook compartido centraliza el flujo.'],['¿Por qué mostrar el error?','El usuario necesita distinguir una lista vacía de una falla y disponer de una recuperación.'],['¿La caché es una base de datos?','No. Tiene vida limitada y puede eliminarse o quedar desactualizada.'],['¿Qué se guarda en Zustand?','Tema y avisos de interfaz; el catálogo continúa en Query. Solo theme se serializa.']],[145,W-145]),
  h('9. Reproducción y límites'),p('Instalar dependencias y compilar desde la rama identificada. Iniciar npm run preview:integration y ejecutar node scripts/check-week11.mjs. El guion de Desarrollo Web dura 3-5 minutos y el de Laboratorio 4-6 minutos; ambos están en el README.'),
  p('Los usuarios y avisos no se persisten en el store. La autenticación preexistente usa un almacenamiento separado: la verificación de partialize no certifica toda la seguridad del sitio. El audit de producción quedó sin vulnerabilidades conocidas al comprobarlo; permanecían dos advertencias moderadas de herramientas de desarrollo del backend.'),
  caption('Fuentes: guías 122310053 (Frontend), 124002633 (Laboratorio) y práctica DOCX 132752939. Evidencias completas en docs/semana-11/evidencias; migracion/ conserva la repetición del flujo de notificaciones.')]
],4)

before=json.loads((ROOT/'docs/semana-12/evidencias/mediciones-antes.json').read_text())
after=json.loads((ROOT/'docs/semana-12/evidencias/mediciones-despues.json').read_text())
assert len(before)==len(after)==6
summary=[]
for phase,records in [('antes',before),('despues',after)]:
    for route in ['inicio','about']:
        rs=[r for r in records if r['route']==route]
        summary.append({'phase':phase,'route':route,**{k:statistics.mean(r[k] for r in rs) for k in ['score','lcp','cls','tbt']}})
(ROOT/'docs/semana-12/evidencias/comparacion.json').write_text(json.dumps({'baselineCommit':'3e63cb6','optimizedCommit':'ef8cb9f','method':'Tres ejecuciones Mobile por ruta y versión, build de producción local','averages':summary},indent=2),encoding='utf8')
build('docs/semana-12/Ficha_Arquitectura_Semana_12.pdf',[[
 p('Semana 12 · Ficha de arquitectura','TitleES'),repo('semana-12-nextjs','ef8cb9f (mejora) / 3e63cb6 (base)'),
 p('Next.js 15.5.29, TypeScript y App Router, sobre el frontend existente. El hito de semana-12-nextjs se integra en main: Inicio /, Acerca /about y finanzas /finanzas en una sola aplicación. Se conserva el diseño, la API y el WebSocket; véase la validación conjunta en docs/integracion-next.'),
 table([['Archivo / ruta','Responsabilidad y ejecución'],['src/app/layout.tsx','Servidor: html/body, header, navegación y footer compartidos; children contiene la página activa.'],['src/app/page.tsx → /','Servidor: bienvenida y funciones financieras; imagen optimizada y botón cliente.'],['src/app/about/page.tsx → /about','Servidor asíncrono: propósito y publicación de API pública.'],['FavoriteButton.tsx','Cliente: useState booleano, onClick y aria-pressed. La interactividad justifica use client.'],['Providers / PreferenceSync','Cliente: QueryClient único, tema y canal entre pestañas. Hidratación solo en navegador.'],['/finanzas / FinanceApplication','Carga cliente del flujo existente de sesión, movimientos, gráficas y notificaciones.'],['src/lib/reference.ts','Fetch con HTTP/JSON validados, espera máxima 8 s y revalidación explícita de 3.600 s.']],[170,W-170]),
 h('Datos, errores y metadata'),p('Fuente: https://jsonplaceholder.typicode.com/posts/1. La consulta ocurre en el servidor y presenta un mensaje si falla; las finanzas siguen disponibles. La Metadata API define título y descripción por página sin duplicar etiquetas head.'),
 h('Decisiones de arquitectura'),p('Se deja en servidor el contenido que no necesita estado del navegador. El botón y las preferencias se aíslan como componentes cliente; pasar children por Providers no convierte las páginas servidor en componentes cliente. El layout evita repetir navegación y pie. Rutas, favorito, API, metadata y responsive se comprobaron en aceptacion.json.'),
 caption('Ejecución: npm ci, npm run build y npm start con base de pruebas; para páginas en desarrollo, npm --prefix sidan-frontend run dev. Instrucciones completas en README.md. Node 24.19.0 y npm 11.17.0.')
]],1)

rows=[['Ruta / fase','N.º','Score','LCP (ms)','CLS','TBT (ms)']]
for r in before+after:rows.append([f"{r['route']} / {r['phase']}",r['run'],int(r['score']),f"{r['lcp']:.2f}",f"{r['cls']:.6f}",f"{r['tbt']:.2f}"])
av=[['Promedio de 3','Score','LCP (ms)','CLS','TBT (ms)']]+[[f"{r['route']} / {r['phase']}",f"{r['score']:.2f}",f"{r['lcp']:.2f}",f"{r['cls']:.6f}",f"{r['tbt']:.2f}"] for r in summary]
prof=(ROOT/'docs/semana-12/evidencias/profiler-observado.txt').read_text(encoding='utf8')
duration=re.search(r'Render duration: ([^\n]+)',prof).group(1)
build('docs/semana-12/Informe_Laboratorio_Semana_12.pdf',[
 [p('Semana 12 · Rendimiento','TitleES'),repo('semana-12-nextjs','3e63cb6 antes / ef8cb9f después'),h('1. Objetivo y entorno'),p('Auditar las páginas Inicio y Acerca de la aplicación Next de la guía de trabajo. Comparar carga y estabilidad antes/después, observar una interacción con React DevTools y justificar cambios sin confundir laboratorio con datos de usuarios.'),
  table([['Condición','Valor mantenido'],['Fecha / modo','5 de diciembre de 2026, America/Bogota; build de producción. JSON conserva fecha/hora UTC.'],['URLs','http://127.0.0.1:3000/ y http://127.0.0.1:3000/about'],['Navegador / auditor','Chrome 157.0.0.0; Lighthouse 13.7.0; Windows.'],['Perfil','Mobile; CPU x4; latencia 150 ms y throughput 1638,4 Kbps de simulación. Configuración completa en JSON.'],['Repeticiones','3 por ruta y fase: 12 navegaciones independientes. Mismo puerto, contenido y perfil.'],['Aplicación / herramientas','Next 15.5.29; Node 24.19.0; npm 11.17.0. API financiera aislada; About consulta fuente pública real.']],[125,W-125]),
  h('2. Procedimiento reproducible'),p('Instalar y compilar la versión base 3e63cb6. Iniciar preview-integration con SIDAA_PREVIEW_FRAMEWORK=next y PREVIEW_PORT=3000. Ejecutar scripts/measure-week12.mjs antes. Compilar ef8cb9f, reiniciar el servidor y ejecutar el mismo script con despues. El script de medición se conserva en la versión final y puede copiarse al checkout base.'),
  p('Cada corrida guarda HTML y JSON. Se calculan promedios sin descartar valores por ser desfavorables. Se separa Profiler en desarrollo (:3004) de Lighthouse en producción (:3000). El primer intento con imagen inexistente fue invalidado; las doce mediciones presentadas usan recursos correctos.'),
  h('3. Intervención'),p('PNG de portada reemplazado por WebP con next/image, tamaños y prioridad; espacio reservado mediante dimensiones intrínsecas. Inter local se carga con next/font/local, precarga y ajuste de respaldo. Se conserva el contenido y el diseño.')],
 [p('Mediciones completas','TitleES'),table(rows,[130,33,50,95,93,W-401]),Spacer(1,13),table(av,[130,60,100,105,W-395]),
  h('4. Interpretación'),p(f"Inicio reduce el LCP promedio de {summary[0]['lcp']/1000:.2f} a {summary[2]['lcp']/1000:.2f} s. CLS llega a cero en ambas rutas, aunque el valor inicial ya era bajo. En Acerca, LCP se mantiene alrededor de 1,07 s: no se atribuye una mejora relevante de carga a esa ruta."),
  p('Score y TBT varían entre corridas. El rendimiento se describe a partir de todas las mediciones, no solo de la más favorable. TBT es diagnóstico de bloqueo durante carga; no se reporta como INP ni como percentil 75 de usuarios.'),
  caption('Datos íntegros: mediciones-antes.json, mediciones-despues.json y comparacion.json. Los valores se redondean solo para mostrar la tabla.')],
 [p('Diagnóstico y evidencia','TitleES'),table([['Hallazgo','Evidencia y causa','Corrección'],['Imagen principal','PNG de 182.289 bytes; LCP inicial de Inicio alrededor de 2,65 s.','WebP fuente de 32.534 bytes; next/image elige tamaño, reserva espacio y prioriza carga.'],['Estabilidad y fuente','CLS inicial repetido en Acerca: 0,006933. Fuente descubierta desde CSS y sin ajuste de respaldo.','next/font/local con precarga; dimensiones intrínsecas. CLS final 0 en las seis corridas.'],['Trabajo durante escritura','El historial filtraba al cambiar cada carácter.','Debounce de 180 ms; entrada inmediata, lista conservada y borrado deshabilitado durante espera. Sin afirmar mejora de INP medida.']],[95,205,W-300]),
  Spacer(1,10),
  image('docs/semana-12/evidencias/lighthouse-antes-inicio.png',190),caption('Inicio: resumen Lighthouse antes, corrida 1.'),
  image('docs/semana-12/evidencias/lighthouse-despues-inicio.png',190),caption('Inicio: resumen después, corrida 1. Capturas de Acerca y reportes completos en evidencias/.')],
 [p('React DevTools y conclusiones','TitleES'),image('docs/semana-12/evidencias/devtools-profiler.png',245),caption(f'Registro real con React DevTools Inline 8: dos commits al activar/desactivar FavoriteButton. Primer commit mostrado: {duration} de render en desarrollo.'),
  h('5. Hallazgo de componentes e interacción'),p('Components muestra FavoriteButton con props vacías y estado booleano. Profiler identifica el botón como causa de las actualizaciones. No se observó una repetición que justifique memoizar este componente. La captura corresponde a la aplicación real de esta rama, no a un diagrama simulado.'),
  h('6. Verificación y límites'),p('Aceptación aprobada: acceso directo a rutas, layout compartido, API visible, metadata, favorito por teclado, tema tras recarga, móvil sin desbordamiento y filtro financiero. Cero infracciones axe en Inicio/Acerca y cero errores JavaScript observados. La batería integrada contiene 30 pruebas aprobadas; los fallos HTTP, JSON y red de About están cubiertos.'),
  p('La práctica complementaria pide dos métricas Core Web Vitals: se adjuntan mejoras observadas de LCP y CLS, con su magnitud y variación. No se inventa INP. Una siguiente etapa debe recopilar interacciones de usuarios con consentimiento y diversidad de dispositivos; un score alto no garantiza idéntica rapidez para todos.'),
  h('7. Reflexión y exposición'),p('LCP describe aparición del contenido principal, CLS su estabilidad e INP la respuesta a interacciones. Repetir permite observar variación. Next organiza servidor/cliente, pero no reemplaza la medición. El guion de 4 minutos reparte producto, protocolo, cambios, comparación, Profiler y límites entre seis integrantes.'),
  caption('Referencias: nextjs.org/docs/15/app; react.dev/learn/react-developer-tools; web.dev/articles/vitals. Guías de trabajo 111214071, laboratorio 111524940 y práctica DOCX 132927532.')]
],4)
