# Console Empires ikon, 64×64 pixlar i samma stil som telefonikonen (tools/ikon.mjs) och spelets omritade grafik:
# en gräddvit konsol med röd kassett på en scen i turkost strålkastarljus, och en handkontroll framför.
#   python app/tools/ikon-konsol.py  →  app/variant/konsol/ikon-512.png (×8) och ikon-1024.png (×16)
import os, math
from PIL import Image
N = 64
im = Image.new('RGB', (N, N)); px = im.load()
h = lambda c: tuple(int(c[i:i + 2], 16) for i in (1, 3, 5))
def p(x, y, c):
    if 0 <= x < N and 0 <= y < N: px[x, y] = h(c) if isinstance(c, str) else c
def r(x, y, w, hh, c):
    for yy in range(y, y + hh):
        for xx in range(x, x + w): p(xx, yy, c)
def mix(a, b, t): return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))
def ell(cx, cy, rx, ry, c):
    for y in range(N):
        for x in range(N):
            if ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 < 1: p(x, y, c(x, y) if callable(c) else c)

# bakgrund: turkos ridå i band, ljusare i mitten, och två strålkastarkäglor
for y in range(N):
    for x in range(N):
        d = math.hypot((x - 31.5) / 1.05, y - 26)
        c = h(['#2fb0a8', '#23949c', '#1b788c', '#17607a', '#144a66'][min(4, int(max(0, d - 12) / 7))])
        for ax, s in ((6, 1), (57, -1)):
            m = ax + s * (y + 4) * 0.42; b = 3 + y * 0.17
            if abs(x - m) < b: c = mix(c, h('#fff0b8'), 0.2)
        p(x, y, c)
r(0, 50, 64, 14, '#123a54'); r(0, 50, 64, 1, '#2a8090')

# scenen
def scen(cy, rx, ry, djup, topp, ljus, sida, guld):
    for j in range(djup, 0, -1): ell(32, cy + j, rx, ry, lambda x, y: h(sida[0]) if x < 22 else h(sida[1]) if x < 42 else h(sida[2]))
    for x in range(N):
        k = 1 - ((x + .5 - 32) / rx) ** 2
        if k > 0: p(x, int(cy + djup - 1 + ry * math.sqrt(k)), guld)
    ell(32, cy, rx, ry, ljus); ell(32, cy + .8, rx - 1.5, ry - .8, topp)
scen(56, 31, 6, 7, '#f0a060', '#ffd49a', ['#d8743c', '#b85a34', '#8c3e34'], '#ffd23e')
ell(33, 55, 25, 4, '#c8783c')   # skuggan under konsolen

K = '#3a2a3c'
# kassetten
r(20, 7, 24, 24, K); r(21, 6, 22, 1, K)
r(21, 7, 22, 24, '#e8484e'); r(21, 7, 22, 1, '#ffb09a'); r(21, 8, 2, 22, '#ff7c74'); r(40, 8, 3, 22, '#b02c44')
for x in (24, 27, 34, 37): r(x, 8, 2, 2, '#b02c44')
r(24, 12, 16, 13, '#7a1f38'); r(25, 13, 14, 11, '#3a2a7a'); r(25, 17, 14, 3, '#6a3a9c'); r(25, 20, 14, 2, '#d8588c'); r(25, 22, 14, 2, '#ff9a60')
for (x, y) in ((27, 14), (37, 15), (35, 19)): p(x, y, '#fff0c8')
S = ['...###...', '..#####..', '.#######.', '.#wwwww#.', '.#wwkww#.', '.##www##.', '..#####..', '.#.#.#.#.']   # enögd rymdmanet
for j, rad in enumerate(S):
    for i, t in enumerate(rad):
        if t != '.': p(27 + i, 14 + j, {'w': '#fff8ec', 'k': '#2a1c4a'}.get(t, '#a8f8b8' if j < 2 else '#58d888' if i < 6 else '#38a878'))

# konsolen: ovansida i perspektiv, framsida med trälist
for j in range(8):
    a = 11 - j // 2 * 1; r(a - 1, 27 + j, 66 - 2 * a, 1, K); r(a, 27 + j, 64 - 2 * a, 1, '#fff8ec' if j == 0 else '#fff0da' if j < 5 else '#f4dfc4')
r(17, 29, 30, 3, K); r(18, 30, 28, 1, '#6a4a5c')
r(21, 27, 22, 3, '#e8484e'); r(21, 27, 2, 3, '#ff7c74'); r(40, 27, 3, 3, '#b02c44'); r(21, 29, 22, 1, '#8c2038')
r(6, 35, 52, 18, K); r(7, 34, 50, 18, '#e8cfae'); r(7, 34, 50, 1, '#fff8ec'); r(7, 35, 2, 17, '#fbe8cc'); r(54, 35, 3, 17, '#c09a84')
r(7, 45, 50, 7, '#a8603c'); r(7, 45, 50, 1, '#d8905c'); r(7, 51, 50, 1, '#6c3630')
for x, w in ((12, 9), (27, 12), (45, 7)): r(x, 48, w, 1, '#8a4a34')
r(12, 38, 18, 4, K); r(13, 39, 16, 2, '#5a4258')
for x, a, b, c in ((36, '#ff7c74', '#e8484e', '#a02840'), (43, '#ffe08a', '#f4b438', '#b87828')): r(x, 37, 5, 5, c); r(x, 37, 4, 4, b); r(x, 37, 3, 1, a)
r(51, 38, 2, 2, '#58f0b0'); p(51, 38, '#d8ffe8')

# handkontrollen framför
def kontroll(ox, oy):
    r(ox + 1, oy, 28, 12, K); r(ox, oy + 1, 30, 10, K)
    r(ox + 2, oy + 1, 26, 9, '#5c6cc8'); r(ox + 1, oy + 2, 28, 7, '#5c6cc8'); r(ox + 2, oy + 1, 26, 1, '#b4c4ff'); r(ox + 1, oy + 2, 1, 6, '#8c9cf0'); r(ox + 2, oy + 9, 26, 1, '#38408c'); r(ox + 28, oy + 3, 1, 6, '#444ea4')
    r(ox + 6, oy + 3, 2, 6, '#2a2450'); r(ox + 4, oy + 5, 6, 2, '#2a2450'); p(ox + 6, oy + 3, '#6a5ca0')
    r(ox + 13, oy + 6, 2, 1, '#2a2450'); r(ox + 16, oy + 6, 2, 1, '#2a2450')
    r(ox + 20, oy + 5, 3, 3, '#e8484e'); p(ox + 20, oy + 5, '#ffb09a'); r(ox + 24, oy + 3, 3, 3, '#ffd23e'); p(ox + 24, oy + 3, '#fff4c0')
kontroll(17, 49)

# gnistor
def gnista(x, y, l, c, k):
    r(x - l, y, 2 * l + 1, 1, c); r(x, y - l, 1, 2 * l + 1, c); r(x - 1, y - 1, 3, 3, c); r(x - l + 1, y, 2 * l - 1, 1, k); r(x, y - l + 1, 1, 2 * l - 1, k)
gnista(53, 13, 4, '#f4b438', '#fff0b0'); gnista(10, 20, 3, '#ff7cb8', '#ffd8ec'); gnista(12, 6, 2, '#7cf0e8', '#e0fffc')

ut = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'variant', 'konsol'); os.makedirs(ut, exist_ok=True)
im.resize((512, 512), Image.NEAREST).save(os.path.join(ut, 'ikon-512.png')); im.resize((1024, 1024), Image.NEAREST).save(os.path.join(ut, 'ikon-1024.png'))
print('ikon:', os.path.normpath(ut))
