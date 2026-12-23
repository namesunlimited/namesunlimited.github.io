from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit,unquote
import json,xml.etree.ElementTree as ET,subprocess,tempfile
class Page(HTMLParser):
 def __init__(self):super().__init__();self.links=[];self.ids=[];self.h1=0;self.canonical=[];self.title=False;self.desc=False;self.script=None;self.scripts=[];self.lang=False
 def handle_starttag(self,t,a):
  a=dict(a);self.h1+=t=='h1';self.title|=t=='title';self.desc|=t=='meta' and a.get('name')=='description' and bool(a.get('content'));self.lang|=t=='html' and bool(a.get('lang'))
  if 'id' in a:self.ids.append(a['id'])
  if t=='link' and a.get('rel')=='canonical':self.canonical.append(a.get('href'))
  for k in ('href','src'):
   if a.get(k):self.links.append(a[k])
  if t=='script' and not a.get('src'):self.script=[a.get('type',''),'']
 def handle_data(self,d):
  if self.script is not None:self.script[1]+=d
 def handle_endtag(self,t):
  if t=='script' and self.script is not None:self.scripts.append(self.script);self.script=None
root=Path(__file__).resolve().parent.parent; base='https://namesunlimited.github.io'; errors=[];pages={};js=0
for f in root.rglob('*.html'):
 if f.name.startswith('google'):continue
 p=Page();p.feed(f.read_text());pages[f]=p
 def check(ok,msg):
  if not ok:errors.append(f'{f.relative_to(root)}: {msg}')
 check(p.h1==1,'H1 count');check(p.title and p.desc and p.lang,'metadata');check(len(p.ids)==len(set(p.ids)),'duplicate IDs')
 if f.name=='index.html':check(p.canonical==[base+'/'+str(f.relative_to(root)).removesuffix('index.html')],'canonical')
 for typ,code in p.scripts:
  if typ=='application/ld+json':
   try:json.loads(code)
   except ValueError:check(False,'invalid JSON-LD')
  elif typ in ('','text/javascript','application/javascript','module'):
   with tempfile.NamedTemporaryFile(suffix='.js',mode='w') as tmp:
    tmp.write(code);tmp.flush();r=subprocess.run(['node','--check',tmp.name],capture_output=True);check(r.returncode==0,'inline JS syntax');js+=1
for f,p in pages.items():
 for u in p.links:
  z=urlsplit(u)
  if z.scheme not in ('','http','https') or z.netloc not in ('','namesunlimited.github.io'):continue
  q=(root/unquote(z.path.lstrip('/')) if z.path.startswith('/') else f.parent/unquote(z.path)) if z.path else f
  if q.is_dir():q=q/'index.html'
  q=q.resolve()
  if not q.exists():errors.append(f'{f.name}: missing {u}')
  elif z.fragment and q in pages and unquote(z.fragment) not in pages[q].ids:errors.append(f'{f.name}: missing anchor {u}')
urls=[e.text for e in ET.parse(root/'sitemap.xml').iter('{http://www.sitemaps.org/schemas/sitemap/0.9}loc')];expected={base+'/'+str(f.relative_to(root)).removesuffix('index.html') for f in pages if f.name=='index.html'}
if set(urls)!=expected or len(urls)!=len(set(urls)):errors.append('sitemap mismatch')
for f in (root/'js').glob('*.js'):
 if subprocess.run(['node','--check',str(f)],capture_output=True).returncode:errors.append(str(f)+': JS syntax')
print(f'{len(pages)} HTML pages, {len(urls)} sitemap URLs, {js} inline scripts; {len(errors)} errors')
for e in errors:print(e)
raise SystemExit(bool(errors))
