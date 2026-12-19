# Bilderna till App Store-händelsen «Framtiden – kapitel 2» (app/tools/asc-event.mjs, id framtid): kortet 1920×1080
# (kort.jpg) och sidan 1080×1920 (sida.jpg) per språk. Källan är spelets egna bilder från tools/framtid-snap.mjs
# (kontoret på HK 2032 med husdjuren, gåvornas framtidsytor), tagna i 3× och här förstorade med hela pixlar.
# Inga rubriker: App Store skriver händelsens namn själv.
#   node tools/framtid-snap.mjs --lang <id> --bara kontor,gavor   (för varje språk)
#   python app/tools/event-bilder-framtid.py [sv,en,…]   → app/store/event/framtid/<mapp>/kort.jpg, sida.jpg
import os, sys, random
sys.stdout.reconfigure(encoding="utf-8")
from PIL import Image, ImageDraw

ROT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
UT = os.path.join(ROT, 'app', 'store', 'event', 'framtid')
# App Store-bildmapp → spelets språk (pt-BR och es-MX använder pt- och es-bilderna)
MAPPAR = {'sv': 'sv', 'en': 'en', 'es': 'es', 'mx': 'es', 'de': 'de', 'fr': 'fr', 'it': 'it', 'br': 'pt', 'pt': 'pt', 'nl': 'nl',
          'nb': 'nb', 'da': 'da', 'pl': 'pl', 'id': 'id', 'tr': 'tr', 'vi': 'vi', 'ar': 'ar'}
valda = sys.argv[1].split(',') if len(sys.argv) > 1 else list(MAPPAR)


def native(f):
    im = Image.open(f).convert('RGB')
    return im.resize((im.width // 3, im.height // 3), Image.NEAREST)   # tillbaka till spelets 384×228


def himmel(W, H, P, seed):
    """Framtidens himmel: lila toner i trappsteg (Bayer-raster) och pixelstjärnor – samma ton som framtidsytorna."""
    im = Image.new('RGB', (W, H)); d = ImageDraw.Draw(im)
    BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
    TON = [(14, 10, 30), (22, 14, 48), (34, 18, 66), (46, 20, 80), (30, 14, 56)]
    for py in range(0, H, P):
        for px in range(0, W, P):
            by = (BAY[(((py // P) & 3) << 2) | ((px // P) & 3)] + 0.5) / 16
            st = min(4, int((py / H) * 4 + by * 0.9))
            d.rectangle([px, py, px + P - 1, py + P - 1], fill=TON[st])
    r = random.Random(seed)
    FARG = [(255, 248, 236), (255, 79, 216), (95, 240, 176), (255, 224, 102), (200, 180, 255)]
    for _ in range(W * H // 9000):
        x, y = r.randrange(0, W // P) * P, r.randrange(0, H // P) * P
        c = FARG[0] if r.random() > 0.35 else r.choice(FARG[1:])
        s = P * (2 if r.random() > 0.85 else 1)
        d.rectangle([x, y, x + s - 1, y + s - 1], fill=c)
    return im


def rama(dst, im, x, y):
    d = ImageDraw.Draw(dst)
    w, h = im.size
    d.rectangle([x + 14, y + 14, x + w + 13, y + h + 13], fill=(8, 4, 18))       # skugga
    d.rectangle([x - 9, y - 9, x + w + 8, y + h + 8], fill=(255, 248, 236))     # gräddvit ram
    d.rectangle([x - 4, y - 4, x + w + 3, y + h + 3], fill=(122, 58, 216))      # lila innerram (NEBULOSA)
    dst.paste(im, (x, y))


def stor(im, box, k):
    c = im.crop(box)
    return c.resize((c.width * k, c.height * k), Image.NEAREST)


for m in valda:
    sp = MAPPAR[m]
    k_f = os.path.join(ROT, 'tools', 'out', f'framtid-kontor-{sp}.png')
    g_f = os.path.join(ROT, 'tools', 'out', f'framtid-gavor-{sp}.png')
    for f in (k_f, g_f):
        if not os.path.exists(f): raise SystemExit(f'saknas: {f} – kör node tools/framtid-snap.mjs --lang {sp}')
    kon, gav = native(k_f), native(g_f)
    # kortet: himlen, kontorsrummet ×5 (utan nyhetsremsan och tipsen) och framtidsmålet ×4 under
    kort = himmel(1920, 1080, 12, 2032)
    kd = ImageDraw.Draw(kort)
    kd.rectangle([0, 56, 1919, 63], fill=(255, 248, 236)); kd.rectangle([0, 634, 1919, 641], fill=(255, 248, 236))
    kort.paste(stor(kon, (0, 32, 384, 146), 5), (0, 64))           # 384×114 → 1920×570
    rama(kort, stor(kon, (4, 170, 380, 208), 4), 208, 760)          # 376×38 → 1504×152
    # sidan: himlen, kontorsrummet ×3, gåvornas framtidsytor ×5 och husdjuren i närbild ×8
    sida = himmel(1080, 1920, 12, 2027)
    d = ImageDraw.Draw(sida)
    d.rectangle([0, 142, 1079, 149], fill=(255, 248, 236)); d.rectangle([0, 492, 1079, 499], fill=(255, 248, 236))
    sida.paste(stor(kon, (12, 32, 372, 146), 3), (0, 150))         # 360×114 → 1080×342
    rama(sida, stor(gav, (194, 119, 380, 198), 5), 75, 640)        # 186×79 → 930×395 (utan gåvokortens underkant)
    rama(sida, stor(kon, (0, 78, 110, 136), 8), 100, 1220)        # 110×58 → 880×464, katten och holokatten
    dir_ = os.path.join(UT, m); os.makedirs(dir_, exist_ok=True)
    kort.save(os.path.join(dir_, 'kort.jpg'), quality=92)
    sida.save(os.path.join(dir_, 'sida.jpg'), quality=92)
    print(f'✓ {m}: app/store/event/framtid/{m} (kort.jpg {kort.size[0]}×{kort.size[1]}, sida.jpg {sida.size[0]}×{sida.size[1]})')
