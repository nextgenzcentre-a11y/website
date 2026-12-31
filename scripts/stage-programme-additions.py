"""Private/testable build step: regenerate catalogue, preserve unrelated checked-in pages.
Only new exact award detail routes, affected list pages, links/index/sitemap are imported.
"""
from pathlib import Path
import json,subprocess,re,sys
ROOT=Path(__file__).resolve().parents[1];OUT=ROOT/'programmes'
existing={f:f.read_bytes() for f in OUT.rglob('*.html')}
oldlinks=json.loads((OUT/'finder-links.json').read_text())
subprocess.run([sys.executable,str(ROOT/'scripts/build_programme_seo.py'),'--stage-additions'],cwd=ROOT,check=True)
newlinks=json.loads((OUT/'finder-links.json').read_text())
for code,records in oldlinks.items():
    assert records==newlinks[code],f'Existing routes changed for {code}'
added={newlinks[c][k] for c in ('UOC','CITY') for k in newlinks[c]}
assert len(added)==39
routes=re.compile(rb'/programmes/(?:ar/|zh/)?(?:courses/(?:uoc|city)/|universities/(?:uoc|city)\.html)')
preserved=changed=0
for f, prior in existing.items():
    rel=f.relative_to(OUT).as_posix()
    # existing course detail layouts and unrelated list pages remain byte-identical
    if re.match(r'(?:(?:ar|zh)/)?courses/',rel) or not routes.search(f.read_bytes()):
        if f.read_bytes()!=prior:f.write_bytes(prior)
        preserved+=1
    else:changed+=1
print(f'Staged 39 exact new award routes; {preserved} existing pages preserved; {changed} relevant directories regenerated.')
