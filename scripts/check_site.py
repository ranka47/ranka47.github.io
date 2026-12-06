"""Dependency-free checks for the deployed static site. Run from any directory."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit, unquote
import json
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
BASE = 'https://ranka47.github.io'
VOID = {'area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr'}
errors = []

class Page(HTMLParser):
    def __init__(self, path):
        super().__init__(convert_charrefs=True)
        self.path=path; self.ids=set(); self.refs=[]; self.h1=0; self.main=0
        self.meta={}; self.canonical=[]; self.schemas=[]; self.json_text=None
        self.stack=[]; self.title=''; self.in_title=False

    def fail(self, message): errors.append(f'{self.path.relative_to(ROOT)}:{self.getpos()[0]}: {message}')
    def handle_starttag(self, tag, attrs):
        a=dict(attrs)
        if tag not in VOID: self.stack.append(tag)
        if tag=='h1': self.h1+=1
        if tag=='main': self.main+=1
        if tag=='html' and not a.get('lang'): self.fail('Missing document language')
        if tag=='title': self.in_title=True
        if 'id' in a:
            if a['id'] in self.ids: self.fail(f'Duplicate ID {a["id"]}')
            self.ids.add(a['id'])
        if tag=='img' and not a.get('alt'): self.fail('Image needs descriptive alt text')
        if tag=='a' and not a.get('href'): self.fail('Anchor without destination')
        if 'href' in a: self.refs.append(a['href'])
        if 'src' in a: self.refs.append(a['src'])
        if tag=='meta': self.meta[a.get('name',a.get('property',''))]=a.get('content','')
        if tag=='link' and a.get('rel')=='canonical': self.canonical.append(a.get('href'))
        if tag=='script':
            if a.get('type')=='application/ld+json': self.json_text=''
            elif (a.get('src') or '').partition('?')[0] != '/js/site.js' or 'defer' not in a:
                self.fail('Only the local deferred progressive-enhancement script is allowed')

    def handle_data(self, data):
        if self.in_title: self.title+=data
        if self.json_text is not None: self.json_text+=data

    def handle_endtag(self, tag):
        if not self.stack or self.stack[-1]!=tag: self.fail(f'Mismatched closing tag {tag}; stack={self.stack[-3:]}')
        else: self.stack.pop()
        if tag=='title': self.in_title=False
        if tag=='script' and self.json_text is not None:
            try: self.schemas.append(json.loads(self.json_text))
            except ValueError as exc: self.fail(f'Invalid JSON-LD: {exc}')
            self.json_text=None

pages={}
for path in ROOT.rglob('*.html'):
    if '.git' in path.parts: continue
    p=Page(path); p.feed(path.read_text(encoding='utf-8')); pages[path.resolve()]=p
    if p.stack: p.fail(f'Unclosed tags {p.stack}')
    if p.h1!=1 or p.main!=1: p.fail(f'Expected one h1/main, got {p.h1}/{p.main}')
    for key in ['description','viewport','og:title','og:description','og:url','og:image','og:image:alt','twitter:card']:
        if not p.meta.get(key): p.fail(f'Missing {key}')
    expected=BASE+'/'+str(path.relative_to(ROOT)).replace('\\','/').removesuffix('index.html')
    if p.canonical!=[expected]: p.fail(f'Canonical mismatch: {p.canonical}, expected {expected}')
    if not p.title: p.fail('Missing title')
    if not p.schemas: p.fail('Missing JSON-LD')
    if 'main' not in p.ids: p.fail('Skip link target absent')

for path,p in pages.items():
    for ref in p.refs:
        u=urlsplit(ref)
        if u.scheme in {'mailto','tel'}: continue
        if u.netloc and u.netloc!='ranka47.github.io': continue
        target=(ROOT/unquote(u.path).lstrip('/')) if u.path.startswith('/') else (path.parent/unquote(u.path) if u.path else path)
        if target.is_dir(): target=target/'index.html'
        target=target.resolve()
        if not target.is_relative_to(ROOT.resolve()): p.fail(f'Link escapes site root: {ref}'); continue
        if not target.is_file(): p.fail(f'Broken local reference: {ref}'); continue
        if u.fragment and target in pages and unquote(u.fragment) not in pages[target].ids: p.fail(f'Unknown fragment: {ref}')

titles=[p.title for p in pages.values()]
if len(set(titles))!=len(titles): errors.append('Page titles must be unique')
profile=json.loads((ROOT/'profile.json').read_text(encoding='utf-8'))
home=pages[(ROOT/'index.html').resolve()]
if home.schemas[0]['mainEntity']!={k:v for k,v in profile.items() if k!='@context'}: errors.append('Homepage and standalone profile disagree')
article=pages[(ROOT/'writing/ai-coding-assistants/index.html').resolve()]
if article.schemas[0]['author']!=home.schemas[0]['mainEntity']: errors.append('Article author and profile disagree')
locs={e.text for e in ET.parse(ROOT/'sitemap.xml').findall('.//{http://www.sitemaps.org/schemas/sitemap/0.9}loc')}
expected_locs={p.canonical[0] for p in pages.values() if p.meta.get('robots')!='noindex'}
if locs!=expected_locs: errors.append(f'Sitemap mismatch: {locs ^ expected_locs}')
if f'Sitemap: {BASE}/sitemap.xml' not in (ROOT/'robots.txt').read_text(): errors.append('robots.txt is missing sitemap')
if errors:
    print('\n'.join(errors)); raise SystemExit(1)
print(f'PASS: {len(pages)} HTML pages; local links and anchors; semantic structure; metadata; JSON-LD/profile consistency; sitemap and robots.txt.')
