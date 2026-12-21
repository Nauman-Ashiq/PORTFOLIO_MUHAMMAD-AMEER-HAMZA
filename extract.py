import fitz, pathlib, shutil, glob
base=pathlib.Path('..')
out=pathlib.Path('public/media')
for f in base.glob('*.pdf'):
 d=fitz.open(f)
 print(f.name, len(d))
 if 'CV' in f.name:
  print(' '.join(p.get_text() for p in d)[:12000])
  shutil.copy(f,out/'cv.pdf')
 else:
  shutil.copy(f,out/'portfolio.pdf')
  for i,p in enumerate(d):
   print(i+1, p.get_text()[:400].replace('\n',' | '))
   pix=p.get_pixmap(matrix=fitz.Matrix(1.35,1.35),alpha=False)
   pix.pil_save(str(out/f'city-{i+1}.jpg'),quality=85)
for i,f in enumerate(sorted(glob.glob('C:/Users/MUHAMM~1/AppData/Local/Temp/codex-clipboard-*.jpg'))):
 from PIL import Image
 im=Image.open(f); im.thumbnail((1600,1600)); im.convert('RGB').save(out/f'award-{i+1}.jpg',quality=85)
