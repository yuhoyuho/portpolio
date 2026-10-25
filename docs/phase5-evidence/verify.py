from pathlib import Path
import hashlib,json,re
root=Path(__file__).resolve().parents[2]
b=json.loads((root/'docs/phase5-evidence/baseline.json').read_text())
for f,h in b['hashes'].items():
    if f=='src/app/layout.tsx': continue # Intended navItems edit; strict guard checked below.
    assert hashlib.sha256((root/f).read_bytes()).hexdigest()==h,f
s=(root/'TASKS.md').read_text()
tasks=re.findall(r'^- \[[ x]\] \*\*T\d+.*?(?=\n\n)',s,re.M|re.S)
assert [x.replace('[x]','[ ]',1) for x in tasks]==[x.replace('[x]','[ ]',1) for x in b['tasks']]
for before,after in zip(b['tasks'],tasks):
    if 'T0501 ' in before: assert after.startswith('- [x]')
    else: assert before==after
layout=(root/'src/app/layout.tsx').read_text()
assert "if (process.env.NODE_ENV === 'production') {\n        const errors = validateContent(content);\n        if (errors.length)\n            throw new Error(`CONTENT_GATE_BLOCKED\\n${errors.join('\\n')}`);\n    }" in layout
for p in (root/'src').rglob('*'):
    if p.is_file() and p.suffix in {'.ts', '.tsx', '.css'}:
        t=p.read_text()
        assert 'TEST_FIXTURE_ONLY' not in t and 'tests/support' not in t,str(p)
for f in ['TASKS.md','docs/TASKS.md','docs/PROGRESS.md','docs/phase5-evidence/REPORT.md','docs/visual-validation/2026-10-24-phase5/REPORT.md']:
    p=root/f;t=p.read_text();assert t.endswith('\n') and '\ufffd' not in t,f
    for link in re.findall(r'\]\(([^)]+)\)',t):
        if '://' not in link and not link.startswith('#'): assert (p.parent/link.split('#')[0]).exists(),(f,link)
print('PASS: original task bodies/acceptance criteria unchanged; only T0501 checkbox promoted; content/validator/selectors/scripts/package/config hashes unchanged; production strict guard preserved; no test fixture imports/markers in src; Markdown UTF-8/newline/local links valid.')
