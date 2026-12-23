"""Download a hero image for each blog post from Wikimedia Commons (openly licensed images).

Run from the project root:  python3 tools/fetch-blog-images.py [post-id ...]
- Without arguments, fetches every post that does not have images/blog/<id>.webp yet.
- With ids, fetches (or re-fetches) only those posts.
Only public domain, CC0, CC BY, and CC BY-SA images are used. All allow commercial use with
attribution, which the build shows under each image from images/blog/credits.json.
Each image is cropped to 1200x675 WebP.

To replace a poor match, add the post id to OVERRIDES with a better search and/or a number of
acceptable results to skip, then run the script with that id.
"""
import html, io, json, re, subprocess, sys, time, urllib.parse, urllib.request
from pathlib import Path
from PIL import Image

OUT = Path('images/blog')
CREDITS = OUT / 'credits.json'
UA = {'User-Agent': 'TapNoirSiteBuilder/1.0 (static site build)'}
API = 'https://commons.wikimedia.org/w/api.php?'
ALLOWED = re.compile(r'^(CC0|Public domain|PD|CC BY(-SA)? \d)', re.I)
# id -> (search, skip)
OVERRIDES = {
    'material-footprint': ('logging forest', 0),
    'healthcare': ('stethoscope', 0),
    'lawyers': ('law library books', 0),
    'nfc-tracking': ('surveillance camera', 0),
    'contractor-reviews': ('construction tools', 0),
    'review-link': ('smartphone on restaurant table', 0),
    'review-gating': ('iron gate', 0),
    'negative-reviews': ('complaint letter', 0),
    'corporate-gifts': ('gift box', 0),
    'sales-team-roi': ('open plan office', 0),
    'follow-up': ('email inbox', 0),
    'trade-show-leads': ('exhibition hall', 0),
    'nfc-chip': ('RFID tag chip', 0), 'nfc-phones': ('smartphones on a table', 0), 'nfc-vs-qr': ('QR code scanning smartphone', 0),
    'metal-nfc': ('stainless steel sheet texture', 0), 'card-history': ('visiting card 19th century', 0), 'share-without-app': ('mobile phone close-up', 0),
    'profile-best-practices': ('smartphone screen in hand', 0), 'paper-cost': ('paper mill', 0), 'cards-thrown-away': ('waste paper recycling', 0),
    'paperless-booth': ('exhibition stand', 0), 'elevator-pitch': ('microphone stage', 0), 'introverts': ('book and coffee cup', 0),
    'networking-roi': ('business chart graph', 0), 'linkedin-vs-card': ('laptop and smartphone on desk', 0), 'onboarding-cards': ('modern office interior', 0),
    'personal-branding': ('camera lens', 0), 'collect-leads': ('clipboard', 0), 'first-impressions': ('business handshake', 0),
    'more-reviews': ('restaurant interior', 0), 'reviews-local-seo': ('street storefronts', 0), 'pay-for-reviews': ('US dollar banknotes', 0),
    'how-many-reviews': ('coffee shop counter', 0), 'gbp-checklist': ('shop open sign', 0), 'paper-dead': ('rolodex', 0),
    'metal-pretentious': ('brushed metal', 0), 'subscriptions': ('wall calendar', 0), 'quishing': ('QR code sticker', 0),
    'events': ('conference audience', 0), 'financial-advisors': ('financial planning calculator', 0), 'freelancers': ('working on laptop in cafe', 0),
    'sustainable-branding': ('kraft paper', 0), 'gimmick': ('contactless payment terminal', 0),
}

def posts():
    js = "import('./tools/blog/posts.mjs').then(m=>console.log(JSON.stringify(m.posts)))"
    return json.loads(subprocess.check_output(['node', '--input-type=module', '-e', js]))

def get(url, tries=4):
    for attempt in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=45) as r:
                return r.read()
        except Exception:
            if attempt == tries - 1:
                raise
            time.sleep(4 * (attempt + 1))

def search(query):
    params = urllib.parse.urlencode({
        'action': 'query', 'format': 'json', 'generator': 'search', 'gsrnamespace': 6, 'gsrlimit': 40,
        'gsrsearch': query + ' filetype:bitmap', 'prop': 'imageinfo', 'iiprop': 'url|size|extmetadata|mime',
        'iiurlwidth': 1600})
    for attempt in range(5):
        data = json.loads(get(API + params))
        if 'error' not in data:
            break
        time.sleep(6 * (attempt + 1))
    pages = sorted(data.get('query', {}).get('pages', {}).values(), key=lambda p: p.get('index', 0))
    return pages

def text(meta, key):
    value = meta.get(key, {}).get('value', '')
    return html.unescape(re.sub(r'<[^>]+>', '', value)).strip()

def acceptable(page):
    ii = page.get('imageinfo', [{}])[0]
    w, h = ii.get('width', 0), ii.get('height', 0)
    if ii.get('mime') not in ('image/jpeg', 'image/png', 'image/webp'):
        return False
    if w < 1200 or h < 675 or not (1.25 <= w / h <= 2.0):
        return False
    return bool(ALLOWED.match(text(ii.get('extmetadata', {}), 'LicenseShortName')))

def crop(data):
    img = Image.open(io.BytesIO(data))
    img.load()
    img = img.convert('RGB')
    w, h = img.size
    target = 1200 / 675
    if w / h > target:
        nw = round(h * target); left = (w - nw) // 2
        img = img.crop((left, 0, left + nw, h))
    else:
        nh = round(w / target); top = (h - nh) // 2
        img = img.crop((0, top, w, top + nh))
    return img.resize((1200, 675), Image.LANCZOS)

def main():
    OUT.mkdir(parents=True, exist_ok=True)
    credits = json.loads(CREDITS.read_text()) if CREDITS.exists() else {}
    wanted = set(sys.argv[1:])
    for post in posts():
        pid = post['id']
        if wanted and pid not in wanted:
            continue
        if not wanted and (OUT / f'{pid}.webp').exists():
            continue
        query, skip = OVERRIDES.get(pid, (post['query'], 0))
        try:
            results = [p for p in search(query) if acceptable(p)]
        except Exception as e:
            print(f'{pid}: search failed ({e})'); continue
        used = {c['id'] for k, c in credits.items() if k != pid}
        results = [p for p in results if p['title'] not in used][skip:]
        done = False
        for page in results[:5]:
            ii = page['imageinfo'][0]
            meta = ii.get('extmetadata', {})
            try:
                crop(get(ii.get('thumburl') or ii['url'])).save(OUT / f'{pid}.webp', 'WEBP', quality=82, method=6)
            except Exception as e:
                print(f'{pid}: skipped {page["title"]} ({e})'); continue
            title = text(meta, 'ObjectName') or page['title'].removeprefix('File:').rsplit('.', 1)[0]
            credits[pid] = {
                'id': page['title'], 'title': title[:110], 'creator': text(meta, 'Artist')[:80],
                'landing': ii.get('descriptionurl', ''), 'provider': 'Wikimedia Commons',
                'license_label': text(meta, 'LicenseShortName'), 'license_url': text(meta, 'LicenseUrl') or ii.get('descriptionurl', ''),
                'query': query}
            print(f'{pid}: {page["title"]} [{credits[pid]["license_label"]}]')
            done = True
            break
        if not done:
            print(f'{pid}: NO IMAGE for "{query}"')
        CREDITS.write_text(json.dumps(credits, indent=1, ensure_ascii=False))
        time.sleep(1.5)

if __name__ == '__main__':
    main()
