"""يرسم كل صور المقالات من figs-*.js إلى image/blog/*.webp. يحتاج Node وMicrosoft Edge وPillow. لرسم بعضها فقط: render.py اسم1 اسم2"""
import subprocess, sys, os, json, tempfile, pathlib
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
here = pathlib.Path(__file__).resolve().parent; out = here.parent.parent / 'image' / 'blog'; out.mkdir(parents=True, exist_ok=True)
edge = next(p for p in (r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe', r'C:\Program Files\Microsoft\Edge\Application\msedge.exe') if os.path.exists(p))
js = "const fs=require('fs'),d=process.argv[1];let o={};fs.readdirSync(d).filter(f=>/^figs-.*\\.js$/.test(f)).sort().forEach(f=>Object.assign(o,require(d+'/'+f)));process.stdout.write(JSON.stringify(o))"
figs = json.loads(subprocess.run(['node', '-e', js, here.as_posix()], capture_output=True, check=True).stdout.decode('utf-8'))
if sys.argv[1:]: figs = {k: v for k, v in figs.items() if k in sys.argv[1:]}
css = (here / 'style.css').read_text('utf-8'); W, H, N = 1200, 675, 12
font = '<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700&family=Tajawal:wght@400;700&family=Almarai:wght@400;700&family=Amiri:wght@400;700&family=IBM+Plex+Sans+Arabic:wght@400;700&family=Noto+Kufi+Arabic:wght@400;700&family=Changa:wght@400;700&display=block" rel="stylesheet">'
check = '<script>onload=()=>document.fonts.ready.then(()=>{document.title=[...document.querySelectorAll(".fig")].filter(f=>[...f.querySelectorAll("*")].some(e=>{const a=e.getBoundingClientRect(),b=f.getBoundingClientRect();return a.width&&(a.left<b.left-1||a.right>b.right+1||(!e.closest(".sig")&&a.bottom>b.bottom-44))})).map(f=>f.dataset.n).join()})</script>'
def job(chunk):
    t = tempfile.mkdtemp(); p = pathlib.Path(t)
    body = ''.join(v.replace('<div class="fig', f'<div data-n="{k}" class="fig', 1) for k, v in chunk)
    (p / 'a.html').write_text(f'<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8">{font}<style>{css}</style><body>{body}{check}</body></html>', 'utf-8')
    base = [edge, '--headless=new', '--disable-gpu', '--hide-scrollbars', f'--user-data-dir={t}/u', '--virtual-time-budget=8000', f'--window-size={W},{H*len(chunk)}']
    subprocess.run(base + [f'--screenshot={t}/a.png', (p / 'a.html').as_uri()], capture_output=True, timeout=60)
    dom = subprocess.run(base + ['--dump-dom', (p / 'a.html').as_uri()], capture_output=True, timeout=60).stdout.decode('utf-8', 'replace')
    im = Image.open(p / 'a.png').convert('RGB')
    for i, (k, _) in enumerate(chunk): im.crop((0, i * H, W, (i + 1) * H)).save(out / f'{k}.webp', quality=82, method=5)
    return dom.split('<title>')[1].split('</title>')[0] if '<title>' in dom else ''
it = list(figs.items()); chunks = [it[i:i + N] for i in range(0, len(it), N)]
with ThreadPoolExecutor(3) as ex: over = [x for x in ex.map(job, chunks) if x]
print(len(it), 'figures; overflow:', ', '.join(over) or 'none')
