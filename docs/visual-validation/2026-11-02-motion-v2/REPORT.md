# 2026-11-02 모션 다양화 검증 보고서

- 대상: `npm run build` 정적 export(out/)를 Node 서버로 제공(CI의 scripts/serve-export.py와 같은 동작: 디렉터리 index, 404.html). Chrome(Playwright channel: chrome).
- 코드 상태: 커밋 494de86 + 미커밋 변경(globals.css 모션 블록, HomeEnhancement.tsx).

| 항목 | 결과 |
| --- | --- |
| lint / typecheck / unit / build | PASS |
| E2E 전체(CI=true, 정적 export) | 39 PASS / 3 SKIP / 0 FAIL |
| phase6 모션 테스트 5회 반복 × 2 프로젝트 | 60 PASS |
| animationstart 로그(390×844) | hero: home-enter, ping, nudge · projects: wipe-in, orbit-in, type-in, spring-pop 등 · about: pop-in, ping, flip-up, spring-pop · experience: rail-grow, type-in · skills: type-in, slide-in · contact: title-rise, type-in · header: scroll-progress |
| 종료 후 남은 motion 클래스 | 0 |

## 파일
- motion-desktop.webm(1280×800), motion-mobile.webm(390×844): 첫 화면 → 섹션 순서대로 부드러운 스크롤, 데스크톱은 프로젝트 카드 위 마우스 이동 포함.
- mid-projects.jpg(패널 와이프 도중), mid-about.jpg, mid-experience.jpg, mid-contact.jpg: 섹션 진입 약 420ms 시점.
- hover-card.jpg: 프로젝트 카드 hover(하단선·스포트라이트).
- ref-heavyrain-hero.jpg, ref-ysk-hero.jpg: 레퍼런스 측정 당시 첫 화면.

## 미검증
- 원격 GitHub Actions(push 전).
- 스크롤 진행선은 animation-timeline 미지원 브라우저(Firefox 등)에서 표시되지 않음 — 의도된 대체 동작, 브라우저별 확인은 미실행.