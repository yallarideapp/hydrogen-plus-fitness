"""Prefix site-absolute paths with the GitHub Pages project base (/hydrogen-plus-fitness)."""
import os, re, sys
ROOT = sys.argv[1]
BASE = '/hydrogen-plus-fitness'
SEGS = ['_next', 'images', 'videos', 'fonts', 'favicon\\.svg', 'sitemap\\.xml', 'services', 'offers', 'classes', 'club',
        'memberships', 'training', 'coaches', 'calculators', 'contact', 'careers', 'tools', 'support', 'join', 'community',
        'privacy', 'terms', 'ar', 'member', 'staff', 'admin', 'prices', 'icons', 'manifest\\.webmanifest', 'signin-with-chatgpt']
# after a quote, bracket or =, and after ", " (the further sizes in a srcset)
seg_re = re.compile(r'(?:(?<=[\"\'`(=])|(?<=, ))/(?=(?:' + '|'.join(SEGS) + r')(?:[/?#\"\'`)\\\s>]|$))')
root_res = [
    (re.compile(r'href="/"'), f'href="{BASE}/"'),
    (re.compile(r'href=/(?=[\s>])'), f'href={BASE}/'),
    (re.compile(r'\\"href\\":\\"/\\"'), f'\\"href\\":\\"{BASE}/\\"'),
    (re.compile(r'href:`/`'), f'href:`{BASE}/`'),
    (re.compile(r'location\.href=`/`'), f'location.href=`{BASE}/`'),
    # the address Vite puts before each chunk it loads on demand
    (re.compile(r'(modulepreload`,\w+=function\(e\)\{return`)/(?=`\+e\})'), rf'\g<1>{BASE}/'),
]
stats = {}
for dp, _, files in os.walk(ROOT):
    if '/images' in dp[len(ROOT):] or '/videos' in dp[len(ROOT):]:
        continue
    for f in files:
        if not f.endswith(('.html', '.js', '.css', '.json')):
            continue
        p = os.path.join(dp, f)
        s = open(p, encoding='utf-8').read()
        n0 = s
        s, n = seg_re.subn(BASE + '/', s)
        for r, rep in root_res:
            s, k = r.subn(rep, s); n += k
        if s != n0:
            open(p, 'w', encoding='utf-8').write(s)
            stats[f.rsplit('.', 1)[-1]] = stats.get(f.rsplit('.', 1)[-1], 0) + n
print(stats)
