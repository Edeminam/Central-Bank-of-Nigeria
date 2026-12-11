#!/usr/bin/env python3
"""
Import the pages linked from the main menu of www.cbn.gov.ng into this site.

Usage:  python3 -I scripts/import-cbn-pages.py <downloaded-pages-dir> <api-snapshots-dir>

- Reads each downloaded CBN page, extracts the main content, and rebuilds it from an
  allow-list of simple tags (no scripts, styles, iframes or event handlers survive).
- Rewrites links: CBN pages that exist on this site become internal routes; all others
  point to their absolute cbn.gov.ng address.
- Copies the images used in the content to public/assets/pages/.
- Writes src/content/pages/<id>.json (one per page), src/content/registry.json
  (metadata for every page) and src/content/data/<endpoint>.json (API snapshots).
"""
import hashlib, html, json, os, re, sys, time, urllib.parse, urllib.request
from html.parser import HTMLParser

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAGES_DIR, API_DIR = sys.argv[1], sys.argv[2]
OUT_PAGES = os.path.join(ROOT, 'src/content/pages')
OUT_DATA = os.path.join(ROOT, 'src/content/data')
OUT_IMG = os.path.join(ROOT, 'public/assets/pages')
ORIGIN = 'https://www.cbn.gov.ng'
for d in (OUT_PAGES, OUT_DATA, OUT_IMG):
    os.makedirs(d, exist_ok=True)

# cbn path -> (section, slug, kind, extra)
P = {}
def page(cbn, section, slug, kind='article', **extra):
    P[cbn] = dict(section=section, slug=slug, kind=kind, **extra)

A, E, O, F = 'about', 'economic-policy', 'operations', 'financial-stability'
page('/AboutCBN/Reforms.html', A, 'reforms-initiatives')
page('/AboutCBN/History.html', A, 'history')
page('/AboutCBN/Mission.html', A, 'mission-vision-values')
page('/AboutCBN/Organogram.html', A, 'organogram')
page('/AboutCBN/TheList.html', A, 'the-board', 'people', people='board')
page('/AboutCBN/Departments.html', A, 'directorates-departments')
page('/AboutCBN/TheListDirectors.html', A, 'departmental-directors', 'people', people='directors')
page('/AboutCBN/Branches.html', A, 'branches', 'branches', api='GetBranches')
page('/AboutCBN/ITI.html', A, 'international-training-institute')
page('/AboutCBN/AllGovernors.html', A, 'past-governors', 'people', people='governors')
page('/FOI/', A, 'freedom-of-information')
page('/AboutCBN/Charter.html', A, 'service-charter')
page('/Audios/cbnact/playcbnact.html', A, 'cbn-act-audio', 'audio')
page('/FOI/FAQonFOIOffice.html', A, 'foi-faq')
page('/educational.html', A, 'educational-resources')
page('/FAQS/', A, 'faqs', 'faqs', api='GetFAQs')
page('/SiteMap.html', A, 'site-map', 'sitemap')

page('/MonetaryPolicy/Activities.html', E, 'activities-of-the-mpc')
page('/MonetaryPolicy/MP_Reforms.html', E, 'monetary-policy-reforms')
page('/MonetaryPolicy/Committees.html', E, 'committees')
page('/MonetaryPolicy/calendar.html', E, 'calendar-of-meetings')
page('/MonetaryPolicy/decisions.html', E, 'policy-decisions')
page('/Documents/mpc.html', E, 'policy-communiques', 'library', api='GetAllMpc')
page('/FAQS/FAQS.html?Category=MonetaryPolicy', E, 'monetary-policy-faqs', 'faqs', api='GetFAQsByCategory/Monetary%20Policy')
page('/MonetaryPolicy/IntOps.html', E, 'international-economic-cooperation')
page('/Documents/policyreview.html', E, 'monetary-policy-review', 'library', api='GetMonPolRevw')
page('/Documents/Monetarycreditguide.html', E, 'policy-guidelines', 'library', api='GetMoneyCredForTrdExGuidl')
page('/MonetaryPolicy/AfCFTA.html', E, 'afcfta')
page('/Documents/UMPseries.html', E, 'understanding-monetary-policy', 'library', api='GetUnderstdgMonPolicySeries')
page('/intops/FXMarket.html', E, 'fx-market')
page('/intops/FXStructureAndManagement.html', E, 'fx-structure-management')
page('/intops/', E, 'reserves')
page('/intops/reserve.html', E, 'movement-in-reserves', 'series', api='GetAllReserves', series='reserves')
page('/intops/ExtReservesFAQs.html', E, 'external-reserves-faqs', 'faqs', api='GetFAQsByCategory/External%20Reserves')
page('/PaymentsSystem/PSV2020.html', E, 'psv2020')
page('/PaymentsSystem/PSV2025.html', E, 'psv2025')
page('/PaymentsSystem/PSV2028.html', E, 'psv2028')
page('/Documents/PaymentsSystemGuidelines.html', E, 'payments-guidelines', 'library', api='GetPSMDGuidelines')
page('/PaymentsSystem/InternationalMoneyTransferOperators.html', E, 'money-transfer-operators')
page('/Research/', E, 'research')

page('/currency/', O, 'currency-operations')
page('/currency/legaltender.html', O, 'legal-tender')
page('/currency/gallery.html', O, 'currency-gallery')
page('/currency/SecurityFeatures.html', O, 'security-features')
page('/currency/FeaturesCoins.html', O, 'features-of-nigerian-currency')
page('/currency/cleanpolicy.html', O, 'clean-notes-policy')
page('/currency/eNaira.html', O, 'enaira')
page('/currency/banknoteHandling.html', O, 'banknote-handling')
page('/intops/payments.html', O, 'international-payments', 'series', api='GetAllIntPayments', series='payments')
page('/intops/MonthlyRTGSstats.html', O, 'rtgs-statistics')
page('/intops/AccredCheqPrinters.html', O, 'accredited-cheque-printers')

page('/supervision/', F, 'supervision')
page('/supervision/framework2.html', F, 'supervision-framework')
page('/supervision/cpd.html', F, 'consumer-protection')
page('/supervision/AML-CFT/', F, 'aml-cft')
page('/supervision/crms.html', F, 'credit-risk-management')
page('/supervision/finstitutions.html', F, 'financial-institutions')
page('/supervision/fsrcc.html', F, 'fsrcc')
page('/supervision/mfbreturns.html', F, 'microfinance-returns')
page('/Documents/bsdcirculars.html', F, 'circulars-guidelines', 'library', api='GetSupervisionCirculars')
page('/Documents/bsdpublications.html', F, 'supervision-publications', 'library', api='GetSupervisionPublications')
page('/PaymentsSystem/', F, 'payments-system')
page('/PaymentsSystem/RetailPayments.html', F, 'retail-payments')
page('/PaymentsSystem/modes.html', F, 'payment-modes')
page('/PaymentsSystem/LargeValuePayments.html', F, 'large-value-payments')
page('/PaymentsSystem/Oversight.html', F, 'oversight')
page('/PaymentsSystem/PSPs.html', F, 'payment-service-providers')
page('/PaymentsSystem/BVN.html', F, 'bvn')
page('/Documents/BODcirculars.html', F, 'payments-circulars', 'library', api='GetPSMDCirculars')
page('/PaymentsSystem/ePaymentStatistics.html', F, 'e-payments-statistics')

TITLES = {
    '/PaymentsSystem/PSV2020.html': 'Payments System Vision 2020', '/PaymentsSystem/PSV2025.html': 'Payments System Vision 2025',
    '/PaymentsSystem/PSV2028.html': 'Payments System Vision 2028', '/currency/eNaira.html': 'eNaira',
    '/supervision/framework2.html': 'Supervision Framework', '/FAQS/FAQS.html?Category=MonetaryPolicy': 'Monetary Policy FAQs',
    '/SiteMap.html': 'Site Map', '/AboutCBN/History.html': 'History of the CBN', '/AboutCBN/Reforms.html': 'Reforms & Initiatives',
    '/FAQS/': 'Frequently Asked Questions', '/intops/ExtReservesFAQs.html': 'External Reserves Management FAQs',
    '/MonetaryPolicy/IntOps.html': 'International Economic Cooperation', '/Audios/cbnact/playcbnact.html': 'CBN Act 2007 (Audio Version)',
}

# Pages that already exist on this site
EXISTING = {'/AboutCBN/': '/about', '/AboutCBN/index.html': '/about', '/MonetaryPolicy/': '/monetary-policy',
            '/MonetaryPolicy/index.html': '/monetary-policy', '/currency/historycur.html': '/currency',
            '/rates/': '/statistics', '/Contacts/': '/contact', '/index.html': '/'}

def route(cbn):
    p = P[cbn]
    return f"/{p['section']}/{p['slug']}"

def norm_path(path):
    """Normalise a cbn path for lookup (case-insensitive, index.html folded)."""
    q = ''
    if '?' in path:
        path, q = path.split('?', 1)
        q = '?' + q
    path = urllib.parse.unquote(path)
    if path.lower().endswith('/index.html'):
        path = path[:-10]
    return (path + q).lower()

LOOKUP = {norm_path(k): route(k) for k in P}
LOOKUP.update({norm_path(k): v for k, v in EXISTING.items()})

def file_for(cbn):
    f = cbn.lstrip('/')
    f = re.sub(r'[/?=]', '_', f).replace(' ', '_')
    if not f or f.endswith('_'):
        f += 'index'
    return os.path.join(PAGES_DIR, f + '.html')

# ---------------------------------------------------------------- extraction
class Extract(HTMLParser):
    """Collect the inner HTML of the first <div class="postcontent ..."> (balanced)."""
    def __init__(self):
        super().__init__(convert_charrefs=False)
        self.depth = 0; self.on = False; self.done = False; self.parts = []
    def handle_starttag(self, tag, attrs):
        if self.done: return
        cls = dict(attrs).get('class') or ''
        if not self.on and tag == 'div' and 'postcontent' in cls.split():
            self.on = True; self.depth = 1; return
        if self.on:
            if tag == 'div': self.depth += 1
            self.parts.append(self.get_starttag_text())
    def handle_startendtag(self, tag, attrs):
        if self.on and not self.done: self.parts.append(self.get_starttag_text())
    def handle_endtag(self, tag):
        if not self.on or self.done: return
        if tag == 'div':
            self.depth -= 1
            if self.depth == 0: self.done = True; return
        self.parts.append(f'</{tag}>')
    def handle_data(self, d):
        if self.on and not self.done: self.parts.append(d)
    def handle_entityref(self, n):
        if self.on and not self.done: self.parts.append(f'&{n};')
    def handle_charref(self, n):
        if self.on and not self.done: self.parts.append(f'&#{n};')

def extract(raw):
    x = Extract(); x.feed(raw)
    return ''.join(x.parts)

def page_title(raw):
    m = re.search(r'(?s)<section id="page-title".*?<h1[^>]*>(.*?)</h1>(.*?)</div>', raw)
    if not m: return None, ''
    t = clean_text(m.group(1))
    sub = re.search(r'(?s)<span[^>]*>(.*?)</span>', m.group(2))
    s = clean_text(sub.group(1)) if sub else ''
    s = s.strip('. ')
    return t, s

def clean_text(s):
    s = re.sub(r'<[^>]+>', ' ', s)
    return re.sub(r'\s+', ' ', html.unescape(s)).strip()

# ---------------------------------------------------------------- sanitising
ALLOWED = {'p', 'h2', 'h3', 'h4', 'ul', 'ol', 'li', 'strong', 'em', 'a', 'img', 'table', 'thead', 'tbody', 'tfoot',
           'tr', 'th', 'td', 'caption', 'blockquote', 'br', 'hr', 'sup', 'sub', 'dl', 'dt', 'dd', 'figure', 'figcaption'}
RENAME = {'b': 'strong', 'i': 'em', 'h1': 'h2', 'h5': 'h4', 'h6': 'h4'}
DROP_WITH_CONTENT = {'script', 'style', 'iframe', 'form', 'button', 'select', 'noscript', 'object', 'embed', 'video', 'audio', 'svg', 'input', 'textarea', 'head', 'title'}
VOID = {'br', 'hr', 'img'}
IMG_CACHE = {}

def optimise(path):
    """Keep images light: cap the width and store large opaque PNG photos as JPEG."""
    from PIL import Image
    if os.path.getsize(path) < 180_000: return os.path.basename(path), path
    im = Image.open(path)
    if im.width > 1600: im = im.resize((1600, round(im.height * 1600 / im.width)), Image.LANCZOS)
    stem, ext = os.path.splitext(path)
    opaque = im.mode in ('RGB', 'L') or (im.mode in ('RGBA', 'LA') and im.getchannel('A').getextrema()[0] == 255) \
        or (im.mode == 'P' and 'transparency' not in im.info)
    if ext == '.png' and opaque:
        out = stem + '.jpg'
        im.convert('RGB').save(out, quality=82, optimize=True, progressive=True)
        os.remove(path)
        return os.path.basename(out), out
    if ext in ('.jpg', '.jpeg'):
        im.convert('RGB').save(path, quality=82, optimize=True, progressive=True)
    return os.path.basename(path), path

def fetch_image(abs_url):
    if abs_url in IMG_CACHE: return IMG_CACHE[abs_url]
    u = urllib.parse.urlsplit(abs_url)
    if u.hostname not in ('www.cbn.gov.ng', 'cbn.gov.ng'):
        IMG_CACHE[abs_url] = None; return None
    ext = os.path.splitext(u.path)[1].lower()
    if ext not in ('.jpg', '.jpeg', '.png', '.gif', '.webp'):
        IMG_CACHE[abs_url] = None; return None
    stem = hashlib.sha1(abs_url.lower().encode()).hexdigest()[:12]
    name = stem + ext
    dest = os.path.join(OUT_IMG, name)
    if os.path.exists(os.path.join(OUT_IMG, stem + '.jpg')) and ext != '.jpg':
        name = stem + '.jpg'; dest = os.path.join(OUT_IMG, name)
    if os.path.exists(dest):
        name, dest = optimise(dest)
    else:
        try:
            req = urllib.request.Request(urllib.parse.quote(abs_url, safe=':/?=&%'), headers={'User-Agent': 'Mozilla/5.0'})
            data = urllib.request.urlopen(req, timeout=30).read()
            if len(data) < 200 or data[:15].lower().startswith(b'<!doctype') or data[:5].lower() == b'<html':
                IMG_CACHE[abs_url] = None; return None
            open(dest, 'wb').write(data)
            name, dest = optimise(dest)
            time.sleep(0.2)
        except Exception as e:
            print('  image failed', abs_url, e)
            IMG_CACHE[abs_url] = None; return None
    IMG_CACHE[abs_url] = '/assets/pages/' + name
    return IMG_CACHE[abs_url]

def resolve(href, base):
    href = html.unescape(href or '').strip()
    if not href or href.startswith(('javascript:', 'data:', '#')): return None, None
    if href.startswith('mailto:') or href.startswith('tel:'): return href, 'plain'
    absu = urllib.parse.urljoin(base, href.replace('\\', '/'))
    u = urllib.parse.urlsplit(absu)
    if u.scheme not in ('http', 'https'): return None, None
    if u.hostname in ('www.cbn.gov.ng', 'cbn.gov.ng'):
        key = norm_path(u.path + (('?' + u.query) if u.query else ''))
        if key in LOOKUP: return LOOKUP[key], 'route'
        return urllib.parse.urlunsplit(('https', 'www.cbn.gov.ng', u.path, u.query, u.fragment)), 'cbn'
    return absu, 'ext'

class Sanitize(HTMLParser):
    def __init__(self, base):
        super().__init__(convert_charrefs=True)
        self.base = base; self.out = []; self.skip = 0; self.stack = []
    def esc(self, s): return html.escape(s, quote=True)
    def handle_starttag(self, tag, attrs):
        if self.skip:
            if tag in DROP_WITH_CONTENT: self.skip += 1
            return
        if tag in DROP_WITH_CONTENT: self.skip = 1; return
        tag = RENAME.get(tag, tag)
        a = dict(attrs)
        if tag not in ALLOWED:
            self.stack.append(None); return
        attr = ''
        if tag == 'a':
            target, kind = resolve(a.get('href'), self.base)
            if not target:
                self.stack.append(None); return
            if kind == 'route':
                attr = f' href="{self.esc(target)}" data-route=""'
            elif kind == 'plain':
                attr = f' href="{self.esc(target)}"'
            else:
                attr = f' href="{self.esc(target)}" target="_blank" rel="noopener noreferrer"'
                if re.search(r'\.(pdf|docx?|xlsx?|zip|pptx?)$', urllib.parse.urlsplit(target).path, re.I):
                    attr += ' data-file=""'
        elif tag == 'img':
            src = a.get('src')
            if not src: return
            absu = urllib.parse.urljoin(self.base, html.unescape(src).replace('\\', '/'))
            local = fetch_image(absu)
            if not local: return
            alt = a.get('alt') or a.get('title') or ''
            alt = alt.replace('“', '').replace('”', '').strip()
            self.out.append(f'<img src="{local}" alt="{self.esc(alt)}" loading="lazy" decoding="async">')
            return
        elif tag in ('td', 'th'):
            for k in ('colspan', 'rowspan'):
                v = a.get(k)
                if v and v.isdigit() and v != '1': attr += f' {k}="{v}"'
        if tag in VOID:
            self.out.append(f'<{tag}>'); return
        self.out.append(f'<{tag}{attr}>'); self.stack.append(tag)
    def handle_startendtag(self, tag, attrs):
        if RENAME.get(tag, tag) in VOID: self.handle_starttag(tag, attrs)
    def handle_endtag(self, tag):
        if self.skip:
            if tag in DROP_WITH_CONTENT: self.skip -= 1
            return
        tag = RENAME.get(tag, tag)
        if tag in VOID: return
        # close up to the matching open tag
        for i in range(len(self.stack) - 1, -1, -1):
            if self.stack[i] == tag or (self.stack[i] is None and tag not in ALLOWED):
                for t in reversed(self.stack[i:]):
                    if t: self.out.append(f'</{t}>')
                del self.stack[i:]
                return
    def handle_data(self, d):
        if not self.skip: self.out.append(self.esc(d))
    def result(self):
        for t in reversed(self.stack):
            if t: self.out.append(f'</{t}>')
        return ''.join(self.out)

SMALL = {'a', 'an', 'and', 'as', 'at', 'by', 'for', 'in', 'of', 'on', 'or', 'the', 'to', 'with'}
KEEP_CAPS = {'CBN', 'MPC', 'FOI', 'BVN', 'IMF', 'ECOWAS', 'NEPAD', 'AML', 'CFT', 'FX', 'RTGS', 'PSV', 'NIBSS', 'ATM', 'POS', 'NFEM',
             'CBDC', 'MFB', 'MFBS', 'PSP', 'PSPS', 'II', 'III', 'IV', 'ITI', 'CRMS', 'FSRCC', 'NDIC', 'SEC', 'AFCFTA', 'WAMZ', 'WAMA', 'CRR', 'MPR', 'NIP', 'KYC', 'NIN', 'ICT', 'SME', 'SMES', 'EFCC', 'NFIU', 'ID'}
def tidy_caps(text):
    letters = re.sub(r'[^A-Za-z]', '', text)
    if len(letters) < 4 or letters != letters.upper(): return text
    words = text.split(' ')
    out = []
    for i, w in enumerate(words):
        core = re.sub(r'[^A-Za-z]', '', w)
        if core.upper() in KEEP_CAPS or re.fullmatch(r'[A-Z]\.?([A-Z]\.)+', w):
            out.append(w)
        elif i > 0 and core.lower() in SMALL:
            out.append(w.lower())
        else:
            out.append(w[:1] + w[1:].lower() if w[:1].isalpha() else w[:2] + w[2:].lower())
    return ' '.join(out)

def slugify(s):
    s = re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')
    return s[:60] or 'section'

def post_process(h, title):
    # drop empty paragraphs / list items
    h = re.sub(r'<(p|li|h[234]|strong|em)>(\s|&nbsp;|\xa0|<br>)*</\1>', '', h)
    h = re.sub(r'(<br>\s*){3,}', '<br><br>', h)
    # a paragraph that is only a short bold line reads as a subheading
    def promote(m):
        inner = m.group(1)
        txt = clean_text(inner)
        if 3 < len(txt) <= 140 and not txt.endswith((':', ',')) and '<a ' not in inner \
                and not re.fullmatch(r'[\d,.\s₦$%()-]+', txt) and not txt.lower().startswith(('note', 'source')):
            return f'<h3>{inner}</h3>'
        return m.group(0)
    h = re.sub(r'<p>\s*<strong>((?:(?!</?p>|</strong>).)*)</strong>\s*(?:<br>\s*)?</p>', promote, h, flags=re.S)
    # headings: tidy ALL-CAPS, strip nested bold, give ids
    seen = {}; toc = []
    def head(m):
        tag, inner = m.group(1), m.group(2)
        inner = re.sub(r'</?strong>|</?em>', '', inner)
        text = clean_text(inner)
        if not text: return ''
        nice = tidy_caps(text)
        if nice != text: inner = html.escape(nice)
        hid = slugify(nice); n = seen.get(hid, 0); seen[hid] = n + 1
        if n: hid = f'{hid}-{n + 1}'
        toc.append({'level': int(tag[1]), 'id': hid, 'text': nice})
        return f'<{tag} id="{hid}">{inner.strip()}</{tag}>'
    h = re.sub(r'<(h[234])>(.*?)</\1>', head, h, flags=re.S)
    # remove a leading heading that repeats the page title
    m = re.match(r'\s*<h[234] id="([^"]+)">(.*?)</h[234]>', h, re.S)
    if m and clean_text(m.group(2)).lower().rstrip('.') == (title or '').lower().rstrip('.'):
        h = h[m.end():]; toc = [t for t in toc if t['id'] != m.group(1)]
    # tables scroll on small screens
    h = h.replace('<table>', '<div class="table-scroll" tabindex="0"><table>').replace('</table>', '</table></div>')
    # tidy whitespace
    h = re.sub(r'\n\s*\n+', '\n', h).strip()
    levels = [t['level'] for t in toc]
    top = 2 if levels.count(2) >= 2 else 3
    toc = [t for t in toc if t['level'] == top]
    # entries that all start with the same long phrase: keep only what differs
    if len(toc) >= 3:
        words = [t['text'].split(' ') for t in toc]
        lead = max(words, key=lambda w: sum(1 for x in words if x[:4] == w[:4]))
        n = 0
        while n + 1 < len(lead) and sum(1 for w in words if w[:n + 1] == lead[:n + 1]) >= 0.6 * len(words): n += 1
        if n >= 4:
            for t, w in zip(toc, words):
                if w[:n] == lead[:n] and len(w) > n: t['text'] = ' '.join(w[n:])
    return h, toc

# ---------------------------------------------------------------- special pages
def audio_tracks(raw):
    tracks = []
    for ul in re.findall(r'(?s)<ul>(.*?)</ul>', raw):
        t = re.search(r'class="xtitle">(.*?)</li>', ul)
        s = re.search(r'class="xsources_mp3">(.*?)</li>', ul)
        if t and s:
            src = urllib.parse.urljoin(ORIGIN + '/Audios/cbnact/', clean_text(s.group(1)))
            tracks.append({'title': clean_text(t.group(1)), 'src': urllib.parse.quote(src, safe=':/')})
    return tracks

def biodata(key):
    if not key: return ''
    url = f'{ORIGIN}/AboutCBN/Biodata/{urllib.parse.quote(key)}.htm'
    try:
        raw = urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'}), timeout=30).read().decode('utf-8', 'ignore')
        time.sleep(0.2)
    except Exception as e:
        print('  bio failed', key, e); return ''
    body = re.search(r'(?s)<body[^>]*>(.*)</body>', raw)
    s = Sanitize(url); s.feed(body.group(1) if body else raw)
    h, _ = post_process(s.result(), '')
    h = re.sub(r'<img[^>]*>', '', h)
    h = re.sub(r'<h[234][^>]*>.*?</h[234]>', '', h, flags=re.S)
    return h

def person(x, with_bio=True):
    pic = re.search(r'src="([^"]+)"', x.get('picture') or '')
    img = None
    if pic and 'Silhouette' not in pic.group(1):
        img = fetch_image(urllib.parse.urljoin(ORIGIN + '/AboutCBN/', pic.group(1)))
    return {
        'name': re.sub(r'\s+', ' ', (x.get('name') or '')).strip(),
        'title': re.sub(r'\s+', ' ', (x.get('title') or '')).strip(),
        'from': x.get('dateAssOffice') or '', 'to': x.get('dateRetired') or '',
        'notes': clean_text(x.get('notes') or ''),
        'image': img,
        'bio': biodata(x.get('biodata')) if with_bio else '',
    }

def load_api(name):
    path = os.path.join(API_DIR, name.split('/')[0] + ('_' + name.split('/')[1] if '/' in name else '') + '.json')
    if not os.path.exists(path):
        url = f'{ORIGIN}/api/{name}'
        data = urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'}), timeout=60).read()
        open(path, 'wb').write(data); time.sleep(0.3)
    return json.load(open(path, encoding='utf-8'))

# ---------------------------------------------------------------- main
registry = []
for cbn, meta in P.items():
    raw = open(file_for(cbn), encoding='utf-8', errors='ignore').read()
    title, subtitle = page_title(raw)
    title = TITLES.get(cbn) or title or meta['slug'].replace('-', ' ').title()
    body = extract(raw)
    body = re.sub(r'<(h[1-6])\s*/>', r'</\1>', body)  # repair '<h2/>' typos
    base = ORIGIN + cbn
    s = Sanitize(base); s.feed(body)
    content, toc = post_process(s.result(), title)
    pid = meta['slug']
    doc = {'id': pid, 'title': title, 'subtitle': subtitle, 'cbn': cbn, 'kind': meta['kind'], 'html': content, 'toc': toc}
    kind = meta['kind']
    if kind in ('library', 'faqs', 'branches', 'series'):
        doc['api'] = meta['api']
        # only the explanatory text before the data grid is kept
        cut = re.split(r'<h[234][^>]*>\s*(Frequently Asked Questions|FREQUENTLY ASKED QUESTIONS)', content)
        doc['html'] = cut[0] if kind == 'faqs' else ''
        if kind == 'series': doc['html'] = ''
        doc['toc'] = []
        doc['series'] = meta.get('series')
        data = load_api(meta['api'])
        if kind == 'series':
            data = data[:1200] if meta.get('series') == 'reserves' else data
        snap = 'api-' + slugify(meta['api'])
        json.dump(data, open(os.path.join(OUT_DATA, snap + '.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
        doc['snapshot'] = snap
    elif kind == 'audio':
        doc['tracks'] = audio_tracks(raw); doc['html'] = ''; doc['toc'] = []
        doc['transcript'] = ORIGIN + '/OUT/PUBLICATIONS/BSD/2007/CBNACT.PDF'
    elif kind == 'people':
        doc['html'] = ''; doc['toc'] = []
        if meta['people'] == 'board':
            doc['groups'] = [
                {'title': 'Committee of Governors', 'people': [person(x) for x in load_api('GetCOG')]},
                {'title': 'Non-Executive Directors', 'people': [person(x) for x in load_api('GetNonExecBoardMembers')]},
            ]
        elif meta['people'] == 'directors':
            doc['groups'] = [{'title': t, 'people': [person(x, False) for x in load_api(e)]} for t, e in (
                ("Governor's Directorate", 'GetDirectorsGovernors'), ('Corporate Services Directorate', 'GetDirectorsCS'),
                ('Economic Policy Directorate', 'GetDirectorsEP'), ('Financial System Stability Directorate', 'GetDirectorsFSS'),
                ('Operations Directorate', 'GetDirectorsOPS'))]
        else:
            doc['groups'] = [{'title': 'Past Governors', 'people': [person(x) for x in load_api('GetPastGovernors')]}]
    elif kind == 'sitemap':
        doc['html'] = ''; doc['toc'] = []
    json.dump(doc, open(os.path.join(OUT_PAGES, pid + '.json'), 'w'), ensure_ascii=False, indent=0)
    text_len = len(clean_text(doc['html']))
    registry.append({'id': pid, 'route': route(cbn), 'cbn': cbn, 'title': title, 'subtitle': subtitle, 'section': meta['section'],
                     'kind': kind, 'words': round(text_len / 6)})
    print(f"{kind:8} {route(cbn):58} {title[:40]:40} toc={len(doc['toc']):2} chars={text_len}")

json.dump(registry, open(os.path.join(ROOT, 'src/content/registry.json'), 'w'), ensure_ascii=False, indent=1)
print('pages:', len(registry), 'images:', len([v for v in IMG_CACHE.values() if v]))
