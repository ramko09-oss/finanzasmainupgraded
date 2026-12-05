"""Índice portable y paquete de entrega: solo informes, guías y evidencias."""
from pathlib import Path
import shutil,json,html,re,zipfile,hashlib
ROOT=Path(__file__).resolve().parents[1]
DEST=Path('C:/Users/Shun/Downloads/Entregables_SIDAA_Semanas_09_a_12')
FOLDERS=['mejoras-prioritarias','semana-09','semana-10','semana-11','semana-12','integracion-next','entrega-semanas-09-12']
STYLE='''*{box-sizing:border-box}body{margin:0;background:#f4f7fa;color:#20364a;font:16px/1.55 system-ui,sans-serif}main{max-width:1160px;margin:auto;padding:32px 24px}header{padding:28px;background:#153f55;color:white;border-radius:20px}h1{font-size:32px;margin:0 0 12px}h2{color:#15566a}a{color:#075d77}header a{color:#a6e7ff}nav{display:flex;flex-wrap:wrap;gap:12px;margin:22px 0}nav a,.button{display:inline-block;padding:10px 16px;background:white;border:1px solid #bdcfd7;border-radius:10px;text-decoration:none}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:18px}.card,section{background:white;padding:24px;border:1px solid #d7e2e8;border-radius:16px;margin:20px 0}.card{margin:0}li{margin:8px 0}.muted{color:#516475}.badge{display:inline-block;background:#e1f2ee;padding:4px 9px;border-radius:6px;color:#136f60;font-size:14px}video{width:100%;max-height:450px;background:#102d3e;border-radius:12px}details{margin:18px 0}summary{font-weight:650;cursor:pointer}code{overflow-wrap:anywhere}table{width:100%;border-collapse:collapse}td,th{text-align:left;padding:9px;border-bottom:1px solid #d7e2e8}img{max-width:100%}:focus-visible{outline:3px solid #d46d00;outline-offset:3px}@media(max-width:600px){main{padding:16px}h1{font-size:26px}section{padding:18px}}'''
def link(path,text):return f'<a href="{html.escape(path)}">{html.escape(text)}</a>'
def index(prefix):
    sections=[]
    definitions=[('mejoras-prioritarias','Mejoras prioritarias','Correcciones de importes, contraste, estructura, carga, teclado y recuperación.', [('Informe_Mejoras_Prioritarias.pdf','Informe de correcciones (2 páginas)')],None),('semana-09','Semana 9 · TypeScript y Motion','Tipos y componentes → microinteracciones → modal accesible y pruebas.',[('Informe_Semana_09.pdf','Informe de la semana (2 páginas)')],'demostracion-semana-09.webm'),('semana-10','Semana 10 · Context y WebSocket','Estado compartido → servidor propio → dos clientes y aislamiento.',[('Informe_Semana_10.pdf','Informe de la semana (3 páginas)')],'cliente-1.webm'),('semana-11','Semana 11 · API, caché y Zustand','TanStack Query → paginación y errores → persistencia y sincronización.',[('Informe_Semana_11.pdf','Informe técnico (4 páginas)')],'demostracion-semana-11.webm'),('semana-12','Semana 12 · Next.js y rendimiento','Arquitectura → auditoría repetida → correcciones → React DevTools.',[('Ficha_Arquitectura_Semana_12.pdf','Ficha de arquitectura (1 página)'),('Informe_Laboratorio_Semana_12.pdf','Informe de laboratorio (4 páginas)')],'demostracion-semana-12.webm')]
    nav=''.join(f'<a href="#{d[0]}">{d[1].split(" · ")[0]}</a>' for d in definitions)
    for folder,title,desc,reports,video in definitions:
        base=prefix+folder+'/'
        files=sorted((ROOT/'docs'/folder/'evidencias').rglob('*'))
        groups=[]
        for label,extensions in [('Capturas',['.png']),('Reportes Lighthouse interactivos',['.html']),('Grabaciones funcionales',['.webm']),('Registros y resultados',['.json','.txt'])]:
            listed=[f for f in files if f.is_file() and f.suffix in extensions]
            if listed:groups.append('<details><summary>'+label+f' ({len(listed)})</summary><ul>'+''.join('<li>'+link(base+f.relative_to(ROOT/'docs'/folder).as_posix(),f.relative_to(ROOT/'docs'/folder/'evidencias').as_posix())+'</li>' for f in listed)+'</ul></details>')
        sections.append(f'<section id="{folder}"><span class="badge">Leer → comprobar → explicar</span><h2>{title}</h2><p>{desc}</p><div class="grid">'+''.join(f'<div class="card">{link(base+f,t)}</div>' for f,t in reports)+'</div><p>'+link(base+'README.html','Explicación, comandos y guion')+'</p>'+('' if not video else f'<details><summary>Reproducir toma del producto</summary><p class="muted">Grabación del proyecto en entorno local aislado. No sustituye la presentación personal del equipo.</p><video controls preload="none" src="{base}evidencias/{video}"></video></details>')+''.join(groups)+'</section>')
    return '<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>SIDAA · Entrega semanas 9 a 12</title><style>'+STYLE+'</style><main><header><h1>SIDAA · Entrega semanas 9 a 12</h1><p>Informes, implementación y evidencias ordenados según las guías. Actualizado: 5 de diciembre de 2026.</p><p><a href="https://finanzasmainupgraded.onrender.com/">Abrir plataforma pública</a> · <a href="https://github.com/ramko09-oss/finanzasmainupgraded">Repositorio GitHub</a></p></header><nav>'+nav+'</nav><section><h2>Empieza aquí</h2><ol><li>Abre el informe de cada semana.</li><li>Consulta las capturas y los registros que respaldan sus resultados.</li><li>Usa la explicación y el guion para preparar la exposición.</li></ol><p>'+link(prefix+'entrega-semanas-09-12/README.html','Correspondencia de los 16 documentos con la entrega')+' · '+link(prefix+'entrega-semanas-09-12/INSTALACION.html','Instalación y ejecución')+' · '+link(prefix+'integracion-next/README.html','Validación de la plataforma integrada')+'</p><p><strong>Producción:</strong> main integra Next.js y las funciones de semanas 9 a 12. Inicio, Acerca y Mis finanzas pertenecen a la misma plataforma.</p><p>Las tomas adjuntas son evidencia funcional. Los nuevos videos con identificación y participación de los seis integrantes deben grabarse por el equipo; el video previo corresponde a semana 8.</p></section>'+''.join(sections)+'</main></html>'

# Markdown se transforma en HTML para que no sea necesario un editor especializado.
try:import markdown
except ImportError:markdown=None
def readable(md):
    text=md.read_text(encoding='utf8')
    if markdown:body=markdown.markdown(text,extensions=['tables','fenced_code'])
    else:body='<pre style="white-space:pre-wrap">'+html.escape(text)+'</pre>'
    body=re.sub(r'href="([^"#]+)\.md([#"][^"]*)',r'href="\1.html\2',body)
    return '<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>'+STYLE+'</style><main>'+body+'</main></html>'

for folder in FOLDERS:
    target=DEST/'docs'/folder;target.mkdir(parents=True,exist_ok=True)
    shutil.copytree(ROOT/'docs'/folder,target,dirs_exist_ok=True)
    for md in target.glob('*.md'):md.with_suffix('.html').write_text(readable(md),encoding='utf8')
(DEST/'docs/examen').mkdir(parents=True,exist_ok=True)
shutil.copy2(ROOT/'docs/examen/INSTALACION.md',DEST/'docs/examen/INSTALACION.md')
(DEST/'docs/examen/INSTALACION.html').write_text(readable(DEST/'docs/examen/INSTALACION.md'),encoding='utf8')
(DEST/'00_EMPEZAR_AQUI.html').write_text(index('docs/'),encoding='utf8')
(DEST/'LEEME.txt').write_text('SIDAA - Semanas 9 a 12\n\nAbre 00_EMPEZAR_AQUI.html en Chrome o Edge.\nLos PDF, capturas y grabaciones se pueden abrir sin conexión.\nLos enlaces a GitHub, Render y APIs necesitan Internet.\nNo se incluyen credenciales, dependencias ni bases de datos.\nNext está integrado en main; las ramas semanales conservan los hitos anteriores.\n',encoding='utf8')
manifest=[]
for path in sorted(DEST.rglob('*')):
    if path.is_file() and path.name!='MANIFIESTO_SHA256.json':manifest.append({'archivo':path.relative_to(DEST).as_posix(),'bytes':path.stat().st_size,'sha256':hashlib.sha256(path.read_bytes()).hexdigest()})
(DEST/'MANIFIESTO_SHA256.json').write_text(json.dumps(manifest,indent=2,ensure_ascii=False),encoding='utf8')
zip_path=DEST.with_suffix('.zip')
with zipfile.ZipFile(zip_path,'w',zipfile.ZIP_DEFLATED) as archive:
    for path in sorted(DEST.rglob('*')):
        if path.is_file():archive.write(path,DEST.name+'/'+path.relative_to(DEST).as_posix())
print(DEST/'00_EMPEZAR_AQUI.html');print(zip_path);print(f'{len(manifest)} archivos, {zip_path.stat().st_size/1024/1024:.1f} MB')
