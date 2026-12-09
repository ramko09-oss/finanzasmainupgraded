from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import os, shutil, subprocess, tempfile
from PIL import Image, ImageOps, ImageDraw
ROOT=Path(__file__).resolve().parents[1]
OUT = Path(tempfile.mkdtemp(prefix='sidaa-revision-pdf-'))
poppler = os.environ.get('PDFTOPPM') or shutil.which('pdftoppm')
if not poppler:
    raise SystemExit('Instale Poppler y añada pdftoppm al PATH, o defina PDFTOPPM.')
files=[ROOT/'docs/mejoras-prioritarias/Informe_Mejoras_Prioritarias.pdf',*[ROOT/f'docs/semana-{n:02d}/Informe_Semana_{n:02d}.pdf' for n in [9,10,11]],ROOT/'docs/semana-12/Ficha_Arquitectura_Semana_12.pdf',ROOT/'docs/semana-12/Informe_Laboratorio_Semana_12.pdf']
def render(f):
    subprocess.run([poppler,'-r','100','-png',str(f),str(OUT/f.stem)],check=True,capture_output=True)
with ThreadPoolExecutor(max_workers=2) as executor:list(executor.map(render,files))
for f in files:
    pages=sorted(p for p in OUT.glob(f.stem+'-*.png') if p.stem.rsplit('-',1)[-1].isdigit());w=620;h=900
    sheet=Image.new('RGB',(w*min(2,len(pages)),h*((len(pages)+1)//2)),'#dce5e9')
    for i,path in enumerate(pages):
        im=Image.open(path).convert('RGB');im.thumbnail((600,855))
        x=(i%2)*w+(w-im.width)//2;y=(i//2)*h+30
        sheet.paste(im,(x,y));ImageDraw.Draw(sheet).text(((i%2)*w+12,(i//2)*h+8),path.name,fill='black')
    target=OUT/(f.stem+'-revision.png');sheet.save(target);print(target)
