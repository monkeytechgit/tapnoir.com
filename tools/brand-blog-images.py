"""Hero images built from TapNoir's own product photos, for posts where no fitting
openly licensed photo exists. Writes images/blog/<id>.webp (and images/blog/es/<id>.webp
when the source has a Spanish version) and drops the post from credits.json."""
import json, os
from PIL import Image

W, H = 1200, 675
MAP = {  # id: (source, mode)   cover = crop to fill, contain = fit on the photo's own background
    'metal-nfc': ('images/productos/product2metal.webp', 'contain'),
    'share-without-app': ('images/tap.png', 'cover'),
    'elevator-pitch': ('images/productos/product6pvc.webp', 'cover'),
    'onboarding-cards': ('images/team.png', 'contain'),
    'trade-show-leads': ('images/productos/product6metal.webp', 'cover'),
    'corporate-gifts': ('images/paso1.png', 'contain'),
    'review-link': ('images/productos/google-nfc2.webp', 'contain'),
    'gbp-checklist': ('images/productos/google-nfc.webp', 'contain'),
    'material-footprint': ('images/productos/product1metal.webp', 'contain'),
    'nfc-vs-qr': ('images/nfccard.png', 'contain'),
}

def render(src, mode):
    im = Image.open(src).convert('RGB')
    if mode == 'cover':
        s = max(W / im.width, H / im.height)
        im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
        l, t = (im.width - W) // 2, (im.height - H) // 2
        return im.crop((l, t, l + W, t + H))
    bg = im.getpixel((4, 4))
    s = min(W * 0.92 / im.width, H * 0.92 / im.height)
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    out = Image.new('RGB', (W, H), bg)
    out.paste(im, ((W - im.width) // 2, (H - im.height) // 2))
    return out

credits = json.load(open('images/blog/credits.json'))
os.makedirs('images/blog/es', exist_ok=True)
for pid, (src, mode) in MAP.items():
    render(src, mode).save(f'images/blog/{pid}.webp', quality=86)
    es = os.path.join(os.path.dirname(src), 'es', os.path.basename(src))
    if os.path.exists(es):
        render(es, mode).save(f'images/blog/es/{pid}.webp', quality=86)
    credits.pop(pid, None)
    print(pid, '<-', src, '(+es)' if os.path.exists(es) else '')
json.dump(credits, open('images/blog/credits.json', 'w'), indent=1, ensure_ascii=False)
