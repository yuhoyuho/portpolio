"""Phase 3 문서·제안 토큰 검사. 앱 검증을 대체하지 않는다."""
from pathlib import Path
import hashlib
import json
import re

ROOT = Path(__file__).resolve().parents[2]
base = json.loads((ROOT / 'docs/phase3-evidence/baseline.json').read_text())
text = (ROOT / 'TASKS.md').read_text()
pattern = r'- \[[ x]\] \*\*(T\d+[^\n]+)\n(.*?)(?=\n- \[[ x]\]|\n###|\n---)'
normalize = lambda rows: [(a.rstrip(), '\n'.join(line.rstrip() for line in b.strip().splitlines())) for a, b in rows]
assert normalize(re.findall(pattern, text, re.S)) == normalize(base['task_definitions'])
for name in ['AGENTS.md', 'docs/CONTENT_SPEC.md', 'docs/REQUIREMENTS.md', 'docs/REFERENCE_ANALYSIS.md']:
    assert hashlib.sha256((ROOT / name).read_bytes()).hexdigest() == base[name], name
files = ['TASKS.md', 'docs/TASKS.md', 'docs/DESIGN_SPEC.md', 'docs/ARCHITECTURE.md',
         'docs/COMPONENT_SPEC.md', 'docs/TEST_PLAN.md', 'docs/PROGRESS.md']
for name in files:
    content = (ROOT / name).read_text(encoding='utf-8')
    assert content.endswith('\n'), name
    for link in re.findall(r'\]\(([^)]+)\)', content):
        if '://' not in link and not link.startswith('#'):
            assert (ROOT / name).parent.joinpath(link.split('#')[0]).exists(), (name, link)
for task in ['T0302', 'T0303', 'T0304']:
    assert f'- [x] **{task}' in text
for task in ['T0203', 'T0205', 'T0301', 'T0305', 'T0401']:
    assert f'- [ ] **{task}' in text
assert not (ROOT / 'package.json').exists()
assert not (ROOT / 'node_modules').exists()

def luminance(color):
    values = [int(color[i:i+2], 16)/255 for i in [1, 3, 5]]
    values = [x/12.92 if x <= .04045 else ((x+.055)/1.055)**2.4 for x in values]
    return sum(x*y for x, y in zip(values, [.2126, .7152, .0722]))

def contrast(a, b):
    low, high = sorted([luminance(a), luminance(b)])
    return (high+.05)/(low+.05)

scopes = {
    'light': dict(bg='#F7F8F5', surface='#FFFFFF', text='#18211B', muted='#4C5D52',
                  accent='#205C3B', hover='#16452C', on='#FFFFFF', border='#66766B',
                  danger='#A32626', disabled='#E4E9E2'),
    'inverse': dict(bg='#151C19', surface='#202B25', text='#F3F6F2', muted='#B6C5BA',
                    accent='#9DE2B5', hover='#C3F0D1', on='#151C19', border='#819488',
                    danger='#FFB5B5', disabled='#2D3A31')}
rows = []
spec = (ROOT / 'docs/DESIGN_SPEC.md').read_text()
for scope, colors in scopes.items():
    for color in colors.values():
        assert color in spec, color
    pairs = [(fg, bg, 3 if fg == 'border' else 4.5)
             for fg in ['text', 'muted', 'accent', 'hover', 'danger', 'border']
             for bg in ['bg', 'surface']]
    pairs += [('on', 'accent', 4.5), ('on', 'hover', 4.5), ('muted', 'disabled', 4.5)]
    for fg, bg, minimum in pairs:
        value = contrast(colors[fg], colors[bg])
        assert value >= minimum, (scope, fg, bg, value)
        rows.append(f'{scope}: {fg}/{bg}={value:.2f}:1 PASS (>= {minimum})')
report = '\n'.join([
    'Phase 3 document verification — 2026-10-24 KST',
    'PASS: all existing task bodies/acceptance criteria preserved (trailing whitespace normalized)',
    'PASS: AGENTS/CONTENT_SPEC/REQUIREMENTS/REFERENCE_ANALYSIS unchanged (SHA-256)',
    'PASS: UTF-8/newline/local Markdown links (7 documents)',
    'PASS: Phase 3 3 checked / 2 approval-blocked; Phase 2 pending preserved',
    'PASS: package.json/node_modules absent',
    'Contrast: opaque proposed tokens only; rendered accessibility NOT tested', *rows,
    'NOT RUN: app lint/typecheck/build/Playwright/Lighthouse (no app; implementation prohibited)',
    'NOT RUN: REA/Playwright reference rerun (user prohibited)']) + '\n'
(ROOT / 'docs/phase3-evidence/verification.txt').write_text(report)
print(report)
