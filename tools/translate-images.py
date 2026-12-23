"""Create Spanish versions of product images that contain English marketing text.

Run from the project root:  python3 tools/translate-images.py
Output: images/productos/es/<name>.webp. The site build uses these automatically on Spanish pages.

How it works: for each line of English text, the script finds the ink inside a search box, works out the
Inter font size that reproduces the English line's width, paints over the text block with the background
color, and draws the Spanish line at the same baseline and size (smaller if it would not fit).
Small interface text inside phone and laptop screenshots is left as it is.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

FONT = 'assets/inter.woff2'
SRC = Path('images/productos')
OUT = SRC / 'es'

def font(size, weight):
    f = ImageFont.truetype(FONT, max(8, round(size)))
    f.set_variation_by_axes([weight])
    return f

def ink_box(img, box, threshold=150):
    """Bounding box of dark pixels inside box."""
    x0, y0, x1, y1 = box
    crop = img.crop(box).convert('L').point(lambda v: 255 if v < threshold else 0)
    b = crop.getbbox()
    if not b:
        raise ValueError(f'No text found in {box}')
    return (x0 + b[0], y0 + b[1], x0 + b[2], y0 + b[3])

def ink_color(img, box):
    px = [p for p in img.crop(box).getdata() if sum(p) < 200]
    if not px:
        return (17, 17, 17)
    return tuple(sorted(c[i] for c in px)[len(px) // 2] for i in range(3))

def bg_color(img, box):
    """Most common light color along the edges of the erase box."""
    x0, y0, x1, y1 = box
    edge = [img.getpixel((x, y0)) for x in range(x0, x1, 3)] + [img.getpixel((x, y1 - 1)) for x in range(x0, x1, 3)]
    edge = [p for p in edge if sum(p) > 600]
    counts = {}
    for p in edge:
        counts[p] = counts.get(p, 0) + 1
    return max(counts, key=counts.get) if counts else (255, 255, 255)

def size_for(text, width, weight):
    """Font size at which text renders at the given ink width."""
    lo, hi = 6, 400
    for _ in range(30):
        mid = (lo + hi) / 2
        b = font(mid, weight).getbbox(text, anchor='ls')
        if b[2] - b[0] < width:
            lo = mid
        else:
            hi = mid
    return lo

def translate(name, blocks):
    img = Image.open(SRC / f'{name}.webp').convert('RGB')
    plans = []
    for block in blocks:
        weight = block['weight']
        lines = []
        for search, english, spanish in block['lines']:
            lines.append((ink_box(img, search, block.get('threshold', 150)), english, spanish))
        # One size per block, measured from the widest English line so every line matches.
        ref = max(lines, key=lambda l: l[0][2] - l[0][0])
        size = size_for(ref[1], ref[0][2] - ref[0][0], weight) * block.get('scale', 1)
        color = ink_color(img, ref[0])
        plans.append((block, lines, size, color, bg_color(img, block['erase'])))
    draw = ImageDraw.Draw(img)
    for block, lines, size, color, bg in plans:
        draw.rectangle(block['erase'], fill=bg)
    for block, lines, size, color, bg in plans:
        weight = block['weight']
        max_w = block['max']
        # Shrink the whole block if any Spanish line is wider than the space available.
        s = size
        while max(font(s, weight).getlength(sp) for _, _, sp in lines) > max_w:
            s -= 0.5
        for (box, english, spanish) in lines:
            f_en = font(size, weight)
            baseline = box[1] - f_en.getbbox(english, anchor='ls')[1]
            f = font(s, weight)
            align = block.get('align', 'left')
            if align == 'left':
                draw.text((box[0], baseline), spanish, font=f, fill=color, anchor='ls')
            elif align == 'center':
                draw.text(((box[0] + box[2]) / 2, baseline), spanish, font=f, fill=color, anchor='ms')
            else:
                draw.text((box[2], baseline), spanish, font=f, fill=color, anchor='rs')
    OUT.mkdir(exist_ok=True)
    img.save(OUT / f'{name}.webp', 'WEBP', quality=88, method=6)
    print('wrote', OUT / f'{name}.webp')

profile = [
    {'weight': 700, 'scale': 1.12, 'erase': (60, 250, 742, 640), 'max': 670, 'lines': [
        ((60, 255, 740, 360), 'Your', 'Tu perfil'),
        ((60, 390, 740, 500), 'professional', 'profesional,'),
        ((60, 535, 740, 640), 'profile, instantly.', 'al instante.')]},
    {'weight': 400, 'erase': (60, 660, 742, 800), 'max': 670, 'lines': [
        ((60, 665, 740, 725), 'Share your contact details,', 'Comparte tus datos de contacto,'),
        ((60, 735, 740, 795), 'socials and links.', 'redes sociales y enlaces.')]},
]
leads = [
    {'weight': 700, 'scale': 1.12, 'erase': (60, 345, 742, 525), 'max': 660, 'lines': [
        ((60, 350, 740, 430), 'Turn visits into', 'Convierte visitas'),
        ((60, 440, 740, 525), 'opportunities.', 'en oportunidades.')]},
    {'weight': 400, 'erase': (60, 540, 742, 670), 'max': 660, 'lines': [
        ((60, 545, 740, 605), 'Schedule meetings', 'Agenda reuniones y'),
        ((60, 607, 740, 668), 'and capture leads instantly.', 'captura prospectos al instante.')]},
]
platform = [
    {'weight': 700, 'erase': (55, 40, 960, 112), 'max': 880, 'lines': [
        ((55, 45, 900, 112), 'Tap Noir Platform', 'Plataforma Tap Noir')]},
    {'weight': 400, 'erase': (55, 118, 960, 268), 'max': 880, 'lines': [
        ((55, 122, 900, 185), 'Edit your digital profile, track analytics,', 'Edita tu perfil digital, mide analíticas,'),
        ((55, 195, 900, 258), 'interactions and clicks', 'interacciones y clics')]},
]
review_large = [
    {'weight': 400, 'align': 'center', 'erase': (560, 190, 1240, 282), 'max': 640, 'lines': [
        ((700, 190, 1100, 282), 'Rate us', 'Califícanos')]},
    {'weight': 400, 'align': 'right', 'erase': (520, 300, 760, 400), 'max': 230, 'lines': [
        ((560, 300, 760, 400), 'on', 'en')]},
    {'weight': 700, 'align': 'center', 'erase': (470, 1010, 1330, 1105), 'max': 840, 'lines': [
        ((600, 1010, 1200, 1105), 'Tap or scan', 'Toca o escanea')]},
    {'weight': 400, 'align': 'center', 'erase': (470, 1112, 1330, 1190), 'max': 840, 'lines': [
        ((600, 1112, 1200, 1190), 'To leave a review', 'Para dejar una reseña')]},
    {'weight': 400, 'align': 'right', 'erase': (470, 1565, 880, 1625), 'max': 400, 'lines': [
        ((600, 1565, 880, 1625), 'Powered by', 'Desarrollado por')]},
]
review_small = [
    {'weight': 400, 'align': 'center', 'erase': (375, 128, 825, 188), 'max': 430, 'lines': [
        ((470, 128, 730, 188), 'Rate us', 'Califícanos')]},
    {'weight': 400, 'align': 'right', 'erase': (345, 200, 500, 268), 'max': 150, 'lines': [
        ((370, 200, 500, 268), 'on', 'en')]},
    {'weight': 700, 'align': 'center', 'erase': (315, 675, 885, 738), 'max': 560, 'lines': [
        ((420, 675, 780, 738), 'Tap or scan', 'Toca o escanea')]},
    {'weight': 400, 'align': 'center', 'erase': (315, 742, 885, 795), 'max': 560, 'lines': [
        ((420, 742, 780, 795), 'To leave a review', 'Para dejar una reseña')]},
    {'weight': 400, 'align': 'right', 'erase': (315, 1042, 580, 1088), 'max': 260, 'lines': [
        ((420, 1042, 580, 1088), 'Powered by', 'Desarrollado por')]},
]
team = [
    {'weight': 700, 'scale': 1.12, 'erase': (40, 150, 640, 312), 'max': 590, 'lines': [
        ((40, 150, 640, 232), 'Your brand,', 'Tu marca,'),
        ((40, 236, 640, 312), 'on every card.', 'en cada tarjeta.')]},
    {'weight': 400, 'erase': (40, 372, 338, 480), 'max': 292, 'lines': [
        ((40, 372, 338, 408), 'Logo, visual identity, and', 'Logo, identidad visual y'),
        ((40, 408, 338, 442), 'personalized data for every', 'datos personalizados para'),
        ((40, 442, 338, 480), 'member of your team.', 'cada miembro de tu equipo.')]},
    {'weight': 650, 'erase': (106, 540, 338, 712), 'max': 230, 'lines': [
        ((106, 540, 338, 578), 'Personalized profiles', 'Perfiles personalizados'),
        ((106, 606, 338, 646), 'Your visual identity', 'Tu identidad visual'),
        ((106, 676, 338, 712), 'Metrics and interactions', 'Métricas e interacciones')]},
]

jobs = {'product3pvc': profile, 'product3metal': profile, 'product4pvc': leads, 'product4metal': leads,
        'product5pvc': platform, 'product5metal': platform, 'product7metal': team,
        'google-nfc2': review_large, 'google-nfc': review_small}

if __name__ == '__main__':
    for name, blocks in jobs.items():
        translate(name, blocks)
