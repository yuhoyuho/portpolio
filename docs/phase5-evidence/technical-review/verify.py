from pathlib import Path
import hashlib,json,re
root=Path(__file__).resolve().parents[3]
b=json.loads((Path(__file__).parent/'baseline.json').read_text())
for f,h in b['hashes'].items():
    assert hashlib.sha256((root/f).read_bytes()).hexdigest()==h,f
assert re.findall(r'^- \[[ x]\] \*\*T\d+.*?(?=\n\n)',(root/'TASKS.md').read_text(),re.M|re.S)==b['tasks']
for f in ['TASKS.md','docs/TASKS.md','docs/PROGRESS.md','docs/phase5-evidence/technical-review/REPORT.md','docs/visual-validation/2026-10-24-phase5-technical-review/REPORT.md']:
    p=root/f;t=p.read_text();assert t.endswith('\n') and '\ufffd' not in t,f
    for link in re.findall(r'\]\(([^)]+)\)',t):
        if '://' not in link and not link.startswith('#'): assert (p.parent/link.split('#')[0]).exists(),(f,link)
t=(root/'tests/e2e/phase5.spec.ts').read_text()
assert '.toBe(500)' not in t and 'expect(status,' in t and '.toBe(404)' in t
assert 'test.fail(' not in t and 'test.fixme(' not in t
print('PASS: all src/scripts/package/config/policy hashes unchanged; all task bodies, acceptance criteria and checkboxes unchanged; Markdown UTF-8/newline/local links valid; HTTP test requires 404 and has no expected-failure suppression.')
