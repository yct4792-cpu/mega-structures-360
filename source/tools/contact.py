"""python3 -I tools/contact.py mus|walk  -> build/contact-<mode>-N.jpg, 32 pictures per sheet, in catalogue order"""
import sys, os, glob, re
from PIL import Image, ImageDraw
mode = sys.argv[1]
ids = []
for f in ['towers', 'spans', 'infra', 'heritage']:
    ids += re.findall(r"^\{id: '(\w+)'", open(f'src/catalog/data-{f}.js').read(), re.M)
names = [(i, f'build/all/{mode}-{i}.png') for i in ids if os.path.exists(f'build/all/{mode}-{i}.png')]
if len(sys.argv) > 2: names = [n for n in names if n[0] in sys.argv[2:]]
for s in range(0, len(names), 32):
    out = Image.new('RGB', (8 * 196, 4 * (260 if mode == 'mus' else 390)), 'white')
    for k, (i, n) in enumerate(names[s:s + 32]):
        im = Image.open(n).convert('RGB')
        if mode == 'mus': im = im.crop((0, 56, im.width, 505)); h = 260
        else: h = 390
        x, y = (k % 8) * 196, (k // 8) * h
        out.paste(im.resize((194, h - 16)), (x, y + 15)); ImageDraw.Draw(out).text((x + 3, y + 2), i, fill='black')
    p = f'build/contact-{mode}-{s // 32}.jpg'; out.save(p, quality=84); print(p)
