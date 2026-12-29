"""Make 1200x630 JPG share cards and point every page's Open Graph tags at them (absolute GitHub Pages URLs)."""
import os, re, html, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
OUT = sys.argv[1]
SRC = sys.argv[2]
SITE = 'https://yallarideapp.github.io/hydrogen-plus-fitness'
FONT = SRC + '/fonts/barlow-condensed-800.ttf'
BODY = SRC + '/fonts/manrope-600.ttf'
W, H = 1200, 630

cards = {  # key: (photo, big title, small line)
 'home': ('images/display/gym-03.webp', 'BUILT FOR MORE.', 'Gym · Pool & spa · Pilates · Boxing · Hydro Rest · Lounge'),
 'services': ('images/display/gym-05.webp', 'EVERYTHING UNDER ONE ROOF.', '12 services · Irbid, Al-Husn Road'),
 'gym': ('images/display/svc-gym.webp', 'GYM FLOOR', 'The north’s biggest training floor'),
 'ladies': ('images/display/svc-ladies.webp', 'LADIES’ CLUB', 'Ladies’ gym 8 AM – 11 PM · women’s classes'),
 'group-classes': ('images/display/svc-group-classes.webp', 'GROUP CLASSES', 'Cycling · Zumba · Yoga · Tabata · Aqua aerobics'),
 'pilates': ('images/display/svc-pilates.webp', 'REFORMER PILATES', 'Irbid’s first reformer Pilates room'),
 'martial-arts': ('images/display/svc-martial-arts.webp', 'BOXING & MARTIAL ARTS', 'Boxing · MMA · Muay Thai · Jiu-Jitsu'),
 'pool-spa': ('images/display/svc-pool-spa.webp', 'POOL & SPA', 'Rooftop pool · spa recovery'),
 'swimming-academy': ('images/display/svc-swimming-academy.webp', 'SWIMMING LESSONS', 'Kids from age 6 · women-only courses'),
 'kids': ('images/display/svc-kids.webp', 'KIDS PROGRAMMES', 'Swimming · boxing · martial arts'),
 'personal-training': ('images/display/svc-personal-training.webp', 'PERSONAL TRAINING', 'A coach in your corner'),
 'hydro-rest': ('images/display/svc-hydro-rest.webp', 'HYDRO REST', 'Healthy meals · meal plans · nutritionist'),
 'lounge': ('images/display/svc-lounge.webp', 'HYDROGEN LOUNGE', 'Big matches · open daily from 6 PM'),
 'events': ('images/archive/ig-Db0nRd9N9Hx-01.jpg', 'EVENTS & COMMUNITY', 'Partnerships · awareness events · hikes'),
 'offers': ('images/display/pool-02.webp', 'NEWS & OFFERS', 'Every offer and hours update, newest first'),
 'contact': ('images/display/exterior-entrance.webp', 'FIND US.', 'Al-Husn Road, opposite Granada College · 079 215 1000'),
 'calculators': ('images/display/gym-07.webp', 'KNOW YOUR NUMBERS.', 'BMI · calories · macros · 1RM · heart-rate zones'),
 'coaches': ('images/display/strength-floor.webp', 'MEET THE COACHES.', 'Hydrogen Plus Fitness & Spa'),
 'classes': ('images/display/cycling-studio.webp', 'CLASS TIMETABLE', 'This week’s women’s classes'),
 'club': ('images/display/pool-01.webp', 'MORE THAN A GYM.', 'Explore every space in the club'),
}

def cover(im, w, h, focus_y=0.4):
    r = max(w / im.width, h / im.height)
    im = im.resize((round(im.width * r), round(im.height * r)), Image.LANCZOS)
    x = (im.width - w) // 2; y = int((im.height - h) * focus_y)
    return im.crop((x, y, x + w, y + h))

def fit_font(draw, text, path, max_w, start):
    s = start
    while s > 40:
        f = ImageFont.truetype(path, s)
        if draw.textlength(text, font=f) <= max_w: return f
        s -= 4
    return ImageFont.truetype(path, s)

logo = Image.open(SRC + '/images/logo-large.jpg').convert('RGB').resize((96, 96), Image.LANCZOS)
mask = Image.new('L', (96, 96), 0); ImageDraw.Draw(mask).ellipse((0, 0, 95, 95), fill=255)
os.makedirs(OUT + '/images/og', exist_ok=True)
for key, (photo, title, line) in cards.items():
    bg = cover(Image.open(SRC + '/' + photo).convert('RGB'), W, H)
    shade = Image.new('L', (W, H)); d = ImageDraw.Draw(shade)
    for x in range(W): d.line([(x, 0), (x, H)], fill=int(235 * max(0, 1 - x / (W * 0.95)) ** 0.9))
    bottom = Image.new('L', (W, H)); db = ImageDraw.Draw(bottom)
    for y in range(H): db.line([(0, y), (W, y)], fill=int(170 * max(0, (y - H * 0.45) / (H * 0.55))))
    black = Image.new('RGB', (W, H), (12, 13, 12))
    img = Image.composite(black, bg, shade); img = Image.composite(black, img, bottom)
    dr = ImageDraw.Draw(img)
    img.paste(logo, (64, 56), mask)
    dr.text((176, 66), 'HYDROGEN', font=ImageFont.truetype(FONT, 46), fill=(245, 245, 240))
    hw = dr.textlength('HYDROGEN', font=ImageFont.truetype(FONT, 46))
    dr.text((176 + hw + 4, 62), '+', font=ImageFont.truetype(FONT, 52), fill=(231, 52, 52))
    dr.text((178, 120), 'FITNESS & SPA  ·  IRBID', font=ImageFont.truetype(BODY, 17), fill=(196, 201, 189))
    # title (wrap to two lines if needed)
    words = title.split(); lines = [title]
    tf = fit_font(dr, title, FONT, 1060, 118)
    if tf.size < 92 and len(words) > 1:
        mid = len(words) // 2; lines = [' '.join(words[:mid]), ' '.join(words[mid:])]
        tf = fit_font(dr, max(lines, key=len), FONT, 900, 112)
    y = H - 110 - tf.size * len(lines) * 0.98
    for i, ln in enumerate(lines):
        dr.text((64, y + i * tf.size * 0.98), ln, font=tf, fill=(231, 52, 52) if (i == len(lines) - 1 and len(lines) > 1) else (247, 247, 242))
    dr.rectangle((64, H - 84, 100, H - 80), fill=(231, 52, 52))
    dr.text((114, H - 96), line, font=fit_font(dr, line, BODY, 1000, 26), fill=(222, 226, 218))
    img.save(f'{OUT}/images/og/{key}.jpg', 'JPEG', quality=84, optimize=True, progressive=True)
print('cards', len(cards), [os.path.getsize(f'{OUT}/images/og/{k}.jpg') // 1024 for k in cards])

# point every page at its card
def page_key(rel):
    parts = rel.strip('/').split('/')
    if rel in ('', '/'): return 'home'
    if parts[0] == 'services': return parts[1] if len(parts) > 1 and parts[1] in cards else 'services'
    return parts[0] if parts[0] in cards else 'home'
n = 0
for dp, _, files in os.walk(OUT):
    if 'index.html' not in files or '/_next' in dp or '/images' in dp: continue
    rel = dp[len(OUT):] + '/'
    p = os.path.join(dp, 'index.html'); s = open(p, encoding='utf-8').read()
    key = page_key(dp[len(OUT):]); img = f'{SITE}/images/og/{key}.jpg'; url = f'{SITE}{rel}'
    s = re.sub(r'<meta property="og:(image|url|type|site_name|locale)[^>]*/>', '', s)
    s = re.sub(r'<meta name="twitter:image[^>]*/>', '', s)
    s = re.sub(r'<link rel="canonical"[^>]*/>', '', s)
    title = re.search(r'<title>(.*?)</title>', s); t = title.group(1) if title else 'Hydrogen Plus Fitness & Spa'
    m = re.search(r'<meta name="description" content="([^"]*)"', s); desc = m.group(1) if m else ''
    tags = (f'<link rel="canonical" href="{url}"/>'
            f'<meta property="og:type" content="website"/><meta property="og:site_name" content="Hydrogen Plus Fitness &amp; Spa"/>'
            f'<meta property="og:locale" content="en_US"/><meta property="og:locale:alternate" content="ar_JO"/>'
            f'<meta property="og:url" content="{url}"/>'
            f'<meta property="og:image" content="{img}"/><meta property="og:image:secure_url" content="{img}"/>'
            f'<meta property="og:image:type" content="image/jpeg"/><meta property="og:image:width" content="1200"/><meta property="og:image:height" content="630"/>'
            f'<meta property="og:image:alt" content="{t}"/><meta name="twitter:image" content="{img}"/>')
    # the build asks to preload a few style-only chunks that it never writes
    s = re.sub(r'<link rel="modulepreload" href="/hydrogen-plus-fitness/([^"]+)"[^>]*/>', lambda m: m.group(0) if os.path.exists(os.path.join(OUT, m.group(1))) else '', s)
    if 'property="og:title"' not in s:
        tags += f'<meta property="og:title" content="{t}"/><meta property="og:description" content="{desc}"/>'
    if 'name="twitter:card"' not in s:
        tags += '<meta name="twitter:card" content="summary_large_image"/>'
    s = s.replace('</head>', tags + '</head>', 1)
    # the same address in the page data React reads, so it does not put back one without the closing slash
    s = re.sub(r'(\\"canonical\\",\\"href\\":\\"' + re.escape(SITE) + r'(?:/[^\\"]*[^/\\"])?)(\\")', r'\1/\2', s)
    open(p, 'w', encoding='utf-8').write(s); n += 1
print('pages updated', n)
