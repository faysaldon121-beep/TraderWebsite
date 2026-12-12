#!/usr/bin/env python3
"""Transform scraped data into app-ready JSON for the Next.js system."""
import json, os, re, shutil, hashlib
from PIL import Image

SRC = '/home/user/almasoom_scrape'
APP = '/home/user/almasoom-trader'
IMG_OUT = os.path.join(APP, 'public', 'img')
DATA_OUT = os.path.join(APP, 'src', 'data')
os.makedirs(IMG_OUT, exist_ok=True)
os.makedirs(DATA_OUT, exist_ok=True)

products = json.load(open(f'{SRC}/products.json'))
img_index = json.load(open(f'{SRC}/images_index.json'))
site_pages = json.load(open(f'{SRC}/site_pages.json'))

# url -> local file
url_to_local = {i['url']: i['local'] for i in img_index if i.get('ok')}

def sniff_ext(path):
    with open(path, 'rb') as f:
        head = f.read(16)
    if head.startswith(b'\xff\xd8\xff'): return 'jpg'
    if head.startswith(b'\x89PNG'): return 'png'
    if head[:4] == b'RIFF' and head[8:12] == b'WEBP': return 'webp'
    if head[:6] in (b'GIF87a', b'GIF89a'): return 'gif'
    return 'jpg'

def slugify(s):
    s = s.lower()
    s = re.sub(r"[\[\]|\u2018\u2019'\"()]+", ' ', s)
    s = re.sub(r'[^a-z0-9]+', '-', s)
    s = re.sub(r'-+', '-', s).strip('-')
    return s or 'product'

def clean_desc(d):
    if not d or not isinstance(d, str): return None
    t = d.strip()
    if len(t) < 50: return None
    if 'No description available' in t: return None
    if 'Detail page unreachable' in t: return None
    return t

# Spec-label detection: 1–4 capitalized-ish words followed by ':' + space.
LABEL_RE = re.compile(r'(?:[A-Z][\w\u2019\'.()/&#+-]*\s+){0,3}[A-Z][\w\u2019\'.()/&#+-]*:\s')

def _raw_spec_rows(specs):
    """Parse the scraped specifications field into raw (label, value) rows."""
    rows = []
    if isinstance(specs, list):
        for s in specs:
            if isinstance(s, dict):
                label = s.get('label') or s.get('key') or s.get('name') or ''
                value = s.get('value') or s.get('val') or ''
                if label or value: rows.append((str(label).strip(), str(value).strip()))
            elif isinstance(s, str) and ':' in s:
                label, _, value = s.partition(':')
                rows.append((label.strip(), value.strip()))
    elif isinstance(specs, str):
        for line in specs.splitlines():
            line = line.strip()
            if line and ':' in line:
                label, _, value = line.partition(':')
                rows.append((label.strip(), value.strip()))
    return rows

def build_label_vocab(products_specs):
    """
    Two-pass vocabulary of real spec labels.
    Pass 1: collect candidate labels (1–4 word runs ending in ':') seen across
    many products. Pass 2: drop candidates whose shorter suffix is itself a
    candidate ("MHz Boost Clock" -> keep "Boost Clock"), so value units (MHz,
    DDR3, x8, Oland…) never swallow the true label.
    """
    from collections import Counter
    counts: Counter = Counter()
    for specs in products_specs:
        seen = set()
        for _, value in _raw_spec_rows(specs):
            if len(value) <= 150:
                continue
            for m in LABEL_RE.finditer(value):
                seen.add(m.group(0)[: m.group(0).index(':')].strip())
        for label in seen:
            counts[label] += 1

    vocab = {label for label, n in counts.items() if n >= 3}
    cleaned = set()
    for label in vocab:
        words = label.split()
        # drop if any shorter suffix is also a known label
        if any(' '.join(words[k:]) in vocab for k in range(1, len(words))):
            continue
        cleaned.add(label)
    return cleaned

def split_giant_value(label, value, vocab):
    """Split 'Label: v Label2: v2 …' using the whitelisted label vocabulary.

    Scans word-by-word; at every word boundary tries the LONGEST run of up to
    4 words that ends with ':' and is a known label. Longest match wins, so
    "Memory Bus" beats "Memory" and value words like "MHz"/"Oland" (never in
    the whitelist alone) simply flow into the current value.
    """
    if len(value) <= 150 or not vocab:
        return [(label, value)]
    rows = []
    cur_label, cur_val = label, ''
    i, n = 0, len(value)
    matched_any = False
    while i < n:
        boundary = None  # (label, index-after-colon-space)
        words = []
        j = i
        for _ in range(4):
            sp = value.find(' ', j)
            if sp == -1:
                break
            words.append(value[j:sp])
            j = sp + 1
            if j < n and value[j] == ':':
                cand = ' '.join(words)
                if cand in vocab:
                    boundary = (cand, j + 2 if value[j + 1 : j + 2] == ' ' else j + 1)
        if boundary:
            matched_any = True
            if cur_val.strip():
                rows.append((cur_label, cur_val.strip()))
            cur_label, cur_val = boundary[0], ''
            i = boundary[1]
        else:
            nxt = value.find(' ', i)
            if nxt == -1:
                cur_val += value[i:]
                break
            cur_val += value[i : nxt + 1]
            i = nxt + 1
    if cur_val.strip():
        rows.append((cur_label, cur_val.strip()))
    if not matched_any or not rows:
        return [(label, value)]
    return rows

def normalize_specs_all(all_specs):
    """Dataset-level spec normalization with a shared label vocabulary."""
    vocab = build_label_vocab(all_specs)
    result = []
    for specs in all_specs:
        out = []
        for label, value in _raw_spec_rows(specs):
            out.extend({'label': l, 'value': v} for l, v in split_giant_value(label, value, vocab))
        result.append(out)
    return result

CAT_SLUGS = {
    'GRAPHIC CARDS': 'graphic-cards',
    'Casing': 'casing',
    'Keyboard + Mouse + Others': 'keyboard-mouse-others',
    'Motherboards': 'motherboards',
    'SUPPLY': 'supply',
    'Processors': 'processors',
}

# ---------------------------------------------------------------------------
# DOM-based spec extraction from the archived raw HTML (ground truth).
# Each spec item is a <br/>-separated line "Label: value" under a
# "Specifications:" heading (or "• Label: value" bullets).
# ---------------------------------------------------------------------------
from bs4 import BeautifulSoup

RAW_DIR = os.path.join(SRC, 'raw_html')

def _norm_key(s):
    return re.sub(r'[^a-z0-9]', '', s.lower())

def build_raw_map():
    mapping = {}
    if not os.path.isdir(RAW_DIR):
        return mapping
    for fn in os.listdir(RAW_DIR):
        if not fn.startswith('product_') or not fn.endswith('.html'):
            continue
        try:
            soup = BeautifulSoup(open(os.path.join(RAW_DIR, fn), encoding='utf-8', errors='ignore').read(), 'lxml')
            h1 = soup.select_one('h1')
            if h1 and h1.get_text(strip=True):
                mapping[_norm_key(h1.get_text(strip=True))] = os.path.join(RAW_DIR, fn)
        except Exception:
            continue
    return mapping

RAW_MAP = build_raw_map()

SPEC_LINE_RE = re.compile(r'^\s*[•·\-]?\s*([A-Za-z0-9 .()/&+\u2019\'#-]{1,45}?)\s*:\s*(.+?)\s*$')
STOP_HEADERS = {'key features', 'features', 'performance', 'compatibility', 'note', 'notes',
                'about this product', 'product overview', 'description', 'overview'}

def dom_specs(path):
    """Extract (label, value) spec rows from the archived product page."""
    try:
        soup = BeautifulSoup(open(path, encoding='utf-8', errors='ignore').read(), 'lxml')
        prose = soup.select_one('div.prose')
        if not prose:
            return []
        lines = [l.strip() for l in prose.get_text('\n').split('\n')]
        rows = []
        in_specs = False
        for line in lines:
            low = line.lower().rstrip(':')
            if low in STOP_HEADERS:
                if in_specs:
                    break
                continue
            if re.match(r'^(key\s+)?specifications\s*:?\s*$', line, re.I):
                in_specs = True
                continue
            if not in_specs:
                continue
            m = SPEC_LINE_RE.match(line)
            if m:
                label, value = m.group(1).strip(), m.group(2).strip()
                if label.lower() not in ('http', 'https') and value:
                    rows.append((label, value))
            elif line and not line.startswith('•'):
                break  # end of the specs block
        return rows
    except Exception:
        return []

# Two-pass fallback splitter for products without usable raw HTML
NORMALIZED_SPECS = normalize_specs_all([p.get('specifications') for p in products])

out_products = []
used_urls = {}   # source image url -> public path (dedupe)
used_slugs = set()

MAX_DIM = 1000  # web display size — originals are preserved in almasoom_scrape/images

def copy_image(local_rel):
    """Copy one scraped image into public/img as an optimized JPEG (hash-named)."""
    src_path = os.path.join(SRC, local_rel)
    if not os.path.exists(src_path): return None
    dest_name = hashlib.sha1(local_rel.encode()).hexdigest()[:16] + '.jpg'
    dest_path = os.path.join(IMG_OUT, dest_name)
    if not os.path.exists(dest_path):
        try:
            im = Image.open(src_path)
            if im.mode in ('RGBA', 'LA', 'P'):
                im = im.convert('RGBA')
                bg = Image.new('RGB', im.size, (255, 255, 255))
                bg.paste(im, mask=im.split()[-1])
                im = bg
            else:
                im = im.convert('RGB')
            if max(im.size) > MAX_DIM:
                im.thumbnail((MAX_DIM, MAX_DIM), Image.LANCZOS)
            im.save(dest_path, 'JPEG', quality=80, optimize=True, progressive=True)
        except Exception:
            shutil.copy2(src_path, dest_path)
    return f'/img/{dest_name}'

for idx, p in enumerate(products, 1):
    pid = f'P{idx:03d}'
    slug = slugify(p['name'])
    while slug in used_slugs:
        slug = f'{slug}-{idx}'
    used_slugs.add(slug)

    images = []
    for url in (p.get('images') or [p.get('main_image')] if p.get('images') else [p.get('main_image')]):
        if not url: continue
        if url in used_urls:
            pub = used_urls[url]
        elif url in url_to_local:
            pub = copy_image(url_to_local[url])
            used_urls[url] = pub
        else:
            pub = None
        if pub and pub not in images:
            images.append(pub)
    if not images:
        mi = p.get('main_image')
        if mi and mi in url_to_local:
            pub = copy_image(url_to_local[mi])
            if pub: images = [pub]

    price = float(p.get('price_pkr') or 0)
    raw_file = RAW_MAP.get(_norm_key(p['name']))
    dom = dom_specs(raw_file) if raw_file else []
    specs_list = [{'label': l, 'value': v} for l, v in dom] if len(dom) >= 2 else NORMALIZED_SPECS[idx - 1]
    old = float(p['old_price_pkr']) if p.get('old_price_pkr') else None
    out_products.append({
        'id': pid,
        'slug': slug,
        'name': p['name'].strip(),
        'brand': (p.get('brand') or '').strip() or 'Generic',
        'category': p.get('category') or 'Other',
        'categorySlug': CAT_SLUGS.get(p.get('category'), 'other'),
        'price': int(price) if price == int(price) else price,
        'oldPrice': int(old) if old and old == int(old) else old,
        'discount': int(p['discount_percent']) if p.get('discount_percent') else None,
        'availability': 'InStock' if p.get('availability') == 'InStock' else 'OutOfStock',
        'stockQty': p.get('stock_qty'),
        'warranty': p.get('warranty') or None,
        'condition': p.get('condition') or None,
        'reviews': p.get('reviews_display'),
        'images': images,
        'description': clean_desc(p.get('description_full') or p.get('description')),
        'specs': specs_list,
        'sourceUrl': p.get('url'),
        'recovered': bool(p.get('recovered_from')),
        'lastmod': p.get('lastmod'),
    })

cat_counts = {}
for p in out_products:
    cat_counts[p['category']] = cat_counts.get(p['category'], 0) + 1

def page_text(url_part):
    for pg in site_pages:
        if url_part in pg['url']:
            return pg.get('text', '').strip()
    return ''

content = {
    'business': {
        'name': 'Al Masoom Trader',
        'tagline': 'Premium Computer Hardware',
        'footerTagline': 'Equipment Is What We Do',
        'paymentMethods': ['COD', 'Bank Transfer'],
        'phone': '+92 3007223815',
        'phoneHref': 'tel:+923007223815',
        'whatsapp': '923007223815',
        'email': 'almasoomtrader1@gmail.com',
        'city': 'Faisalabad',
        'country': 'Pakistan',
        'freeShippingOver': 5000,
        'warranty': '1 Year Local Warranty',
        'returnDays': 14,
        'socials': {
            'facebook': 'https://facebook.com/almasoomcomputer',
            'instagram': 'https://instagram.com/almasoompc',
            'tiktok': 'https://tiktok.com/@almasoomtrader',
            'youtube': 'https://youtube.com/@almasoomcomputer',
        },
    },
    'pages': {
        'about': page_text('/about'),
        'contact': page_text('/contact'),
        'privacy': page_text('/policy/privacy'),
        'returns': page_text('/policy/returns'),
        'terms': page_text('/policy/terms'),
    },
}

with open(f'{DATA_OUT}/products.json', 'w') as f:
    json.dump(out_products, f, ensure_ascii=False, indent=1)
with open(f'{DATA_OUT}/content.json', 'w') as f:
    json.dump(content, f, ensure_ascii=False, indent=1)

# Lightweight catalog for client components (cart/checkout) — minimal fields
lite = [{
    'id': p['id'], 'slug': p['slug'], 'name': p['name'], 'brand': p['brand'],
    'category': p['category'], 'categorySlug': p['categorySlug'], 'price': p['price'],
    'oldPrice': p['oldPrice'], 'discount': p['discount'], 'availability': p['availability'],
    'stockQty': p['stockQty'], 'image': p['images'][0] if p['images'] else '',
    'warranty': p['warranty'], 'condition': p['condition'], 'reviews': p['reviews'],
} for p in out_products]
with open(f'{DATA_OUT}/catalog-lite.json', 'w') as f:
    json.dump(lite, f, ensure_ascii=False, indent=1)

imgs = sorted(os.listdir(IMG_OUT))
print('products:', len(out_products))
print('categories:', cat_counts)
print('images copied:', len(imgs))
print('products with 0 images:', sum(1 for p in out_products if not p['images']))
print('with description:', sum(1 for p in out_products if p['description']))
print('with specs:', sum(1 for p in out_products if p['specs']))
print('avg images/product:', round(len(imgs)/len(out_products), 2))
sizes = [os.path.getsize(os.path.join(IMG_OUT, i)) for i in imgs]
print('img total MB:', round(sum(sizes)/1e6, 1))
print('sample:', json.dumps(out_products[0], ensure_ascii=False)[:400])
