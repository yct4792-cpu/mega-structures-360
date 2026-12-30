"""python3 -I tools/sheet.py build/*.png  ->  build/sheet.jpg : all scenes in one picture, so you look once."""
import sys, os
from PIL import Image, ImageDraw
names = [n for n in sys.argv[1:] if n.endswith('.png')]
im = [Image.open(n).convert('RGB').resize((260, 520)) for n in names]
cols = min(6, len(im)); rows = (len(im) + cols - 1) // cols
out = Image.new('RGB', (cols * 266, rows * 540), 'white')
for i, (n, m) in enumerate(zip(names, im)):
    x, y = (i % cols) * 266, (i // cols) * 540
    out.paste(m, (x, y + 18)); ImageDraw.Draw(out).text((x + 4, y + 3), os.path.basename(n)[:-4], fill='black')
out.save('build/sheet.jpg', quality=82)
print('build/sheet.jpg', len(im))
