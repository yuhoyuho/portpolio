# 2026-11-02 리디자인 검증 보고서

- 대상: 로컬 `npm run dev` (http://127.0.0.1:3000), Chrome(Playwright channel: chrome)
- 코드 상태: 커밋 963dd7f + 미커밋 리디자인 변경(globals.css, Header, Footer, SectionHeading, PortfolioSections, ProjectCard, MurmurVisual)
- 뷰포트: E2E 기본 1440×900 / 390×844, phase7 반응형 320~1920 순회

## 수행 항목과 결과 (1차, black 팔레트 시점)
| 항목 | 결과 |
| --- | --- |
| `npm run typecheck`, `npm run lint`, `npm test`(15) | PASS |
| `npm run build` (콘텐츠 게이트 + 정적 export) | PASS |
| Playwright E2E 전체 42 (dev 서버) | 1차 39 PASS / 3 SKIP. 2차 38 PASS / 1 FAIL / 3 SKIP |
| 실패 항목: phase5 "unapproved project URL must return 404" | dev 서버가 500 반환. 변경 전 코드(stash)로도 동일하게 500 → 기존 문제(PROGRESS 2026-11-01 기록과 일치). CI 정적 export 모드는 로컬에 Python이 없어 미실행 |
| 대비: 주요 토큰 쌍 계산 | 최저 5.84:1(accent/paper), focus ring 대비 ≥3 PASS (E2E phase6/7) |
| 수동 스크린샷 확인 | home-1440.png, home-768.png, home-390.png, detail-*.png |

## 미검증
- 원본 레퍼런스의 런타임 인터랙션(스크롤 시 header 변화, hover 시간)은 브라우저로 관찰하지 않고 정적 HTML/CSS만 분석함.
- 정적 export(E2E_STATIC=1) E2E, 원격 CI.

## 최신 스크린샷 (톤 교차·chevron 수정 반영, reduced-motion)
desktop.jpg, desktop-hero.jpg, desktop-card-hover.jpg, tablet.jpg, mobile.jpg, mobile-menu.jpg, detail-desktop.jpg. 위의 *.png는 수정 전 E2E 산출물이다.


## 2026-11-02 후속: 색상 복원 + 모션
- 이전 black 팔레트 png 증거는 삭제하고 현재 상태 jpg로 교체했다(desktop, desktop-hero, desktop-card-hover, tablet, mobile, mobile-menu, detail-desktop).
- 모션: motion-desktop.webm(1280×800), motion-mobile.webm(390×844) 녹화. mid-hero.jpg, mid-about.jpg는 진입 애니메이션 도중 프레임.
- E2E: 38 PASS / 3 SKIP / 1 FAIL(기존 dev 404→500). murmur+phase6 4회 반복 60 PASS.
