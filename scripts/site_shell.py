"""Use the landing-page footer on every public document, including translated catalogues."""
import re
import subprocess
from hashlib import sha256
from pathlib import Path
from site_header import header_html
from programme_actions import action, plain, PHONE

ROOT = Path(__file__).resolve().parents[1]
def build_public_assets():
    build = ROOT/'scripts/public-build'
    out = ROOT/'programmes/site-assets'
    out.mkdir(parents=True, exist_ok=True)
    signature = sha256()
    for p in (ROOT/'index.html', build/'build.cjs', build/'package-lock.json', ROOT/'programmes/catalogue-review-pilot.json'):
        signature.update(p.read_bytes())
    marker = out/'build.sha256'
    products = ('public-app.js','public-utilities.css','react-runtime.js','site-footer.css','footer.fragment')
    if marker.exists() and marker.read_text() == signature.hexdigest() and all((out/p).exists() for p in products):
        return
    if not (build/'node_modules/esbuild').exists():
        subprocess.run(['npm','ci','--no-audit','--no-fund'],cwd=build,check=True)
    subprocess.run(['node',str(build/'build.cjs')],cwd=ROOT,check=True)
    marker.write_text(signature.hexdigest())

def guide_enquiries(raw, lang, is_stay):
    """Keep guide enquiries and student registration linked to their source topic."""
    if raw.count('data-ng-action="apply"') >= 2 and raw.count('data-ng-action="consult"') >= 2:
        return raw
    header, ending, content = raw.partition('</header>')
    title = re.search(r'<h1\b[^>]*>(.*?)</h1>', content, re.S)
    if not title:
        raise ValueError('Guide needs a page heading for enquiries')
    topic = 'Study in Malaysia' if is_stay else plain(title[1])
    apply = action('apply', topic, lang)
    apply_href = re.search(r'href="([^"]+)"', apply)[1]
    # Preserve the original labels, styles, and guest-specific WhatsApp messages.
    def tag_link(match):
        tag = match[0]
        if 'data-ng-action=' in tag:
            return tag
        if 'href="/#/registerasstudent"' in tag:
            return tag.replace('href="/#/registerasstudent"', f'data-ng-action="apply" href="{apply_href}"')
        if f'href="https://wa.me/{PHONE}?text=' in tag:
            return tag.replace('<a ', '<a data-ng-action="consult" ', 1)
        return tag
    content = re.sub(r'<a\s[^>]*>', tag_link, content)
    if content.count('data-ng-action="apply"') == 1:
        # A booking guide has a guest enquiry and a separate study application.
        if is_stay:
            apply = apply.replace('>Apply Now<', '>Apply to study<')
        content = re.sub(r'<a\b[^>]*data-ng-action="consult"[^>]*>.*?</a>',
                         lambda match: match[0] + ' ' + apply, content, count=1, flags=re.S)
    return header + ending + content

def sync_public_shell():
    footer = (ROOT/'programmes/site-assets/footer.fragment').read_text()
    docs = [p for folder in ('ar','zh','programmes','guides','services') for p in (ROOT/folder).rglob('*.html')]
    docs += [ROOT/'about-nextgenz-centre.html', ROOT/'why-malaysia.html']
    for p in docs:
        raw = p.read_text()
        lang = 'ar' if '<html lang="ar"' in raw else 'zh' if '<html lang="zh' in raw else 'en'
        path = '/'+p.relative_to(ROOT).as_posix().removesuffix('index.html')
        catalogue_path = path.replace('/programmes/'+lang+'/', '/programmes/',1) if path.startswith('/programmes/') else ''
        # Checked-in accommodation fallbacks also use the site navigation before
        # the hosting build generates their full galleries and booking controls.
        is_stay = path == '/services/student-accommodation-malaysia/' or path.startswith('/services/stays/')
        header_pattern = r'<header\b[^>]*>.*?</header>' if is_stay else r'<header class="nav ng-brand-header".*?</header>'
        raw = re.sub(header_pattern, lambda _:header_html(lang,catalogue_path,page_path=path), raw, count=1, flags=re.S)
        if is_stay and '/guides/style.css?v=20261119-landing' not in raw:
            raw = raw.replace('</head>', '<link rel="stylesheet" href="/guides/style.css?v=20261119-landing"></head>')
        localized = footer
        if lang != 'en':
            for en, ar, zh in [
                ('Free Consultation on WhatsApp','استشارة مجانية عبر واتساب','通过 WhatsApp 免费咨询'),('Apply Now','قدّم الآن','立即申请'),('Explore Programs','تصفّح البرامج','浏览课程'),('Quick Links','روابط سريعة','快捷链接'),('Study Pathways','المسارات الدراسية','升学路径'),('About NextGenz Centre','عن مركز نكست جينز','关于 NextGenz Centre'),('Why Malaysia','لماذا ماليزيا','为何选择马来西亚'),('Contact Us','تواصل معنا','联系我们'),('Primary WhatsApp','واتساب','WhatsApp 联系方式'),('Admissions email','بريد القبول','招生邮箱'),('Ready to study in Malaysia?','هل أنت مستعد للدراسة في ماليزيا؟','准备好来马来西亚留学了吗？'),('Apply with confidence.','قدّم بثقة.','安心申请。')]:
                localized = localized.replace(en, ar if lang=='ar' else zh)
            localized = localized.replace('href="/programmes/', 'href="/programmes/'+lang+'/')
        raw = re.sub(r'<div id="ng-site-footer"[^>]*><footer\b.*?</footer></div>', '<footer class="foot"></footer>', raw, flags=re.S)
        raw,n = re.subn(r'<footer\b.*?</footer>',lambda _:localized,raw,count=1,flags=re.S)
        if not n: raise ValueError(f'Missing public footer: {p}')
        raw = raw.replace('/assets/site-footer.css', '/programmes/site-assets/site-footer.css')
        if '/programmes/site-assets/site-footer.css' not in raw:
            raw=raw.replace('</head>', '<link rel="stylesheet" href="/programmes/site-assets/site-footer.css"><link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css"></head>')
        if not catalogue_path and lang == 'en':
            raw = guide_enquiries(raw, lang, is_stay)
        if p.read_text()!=raw: p.write_text(raw)
