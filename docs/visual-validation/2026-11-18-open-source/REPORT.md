# 화면·인터랙션 검증 — Open Source 섹션 + Hero 배지 (2026-11-18)

## 실행 조건

- 코드 상태: `8d0edbd` 위 미커밋 작업 트리(이번 변경). 커밋·배포 없음.
- 브라우저: Chrome(Chrome DevTools MCP 직접 조작) + Playwright `channel: chrome`.
- 대상 URL
  - dev: `next dev --port 3100` (`127.0.0.1:3000`은 다른 로컬 앱 PID 35172가 점유해 사용하지 않음)
  - 정적 export: `npm run build` 결과 `out/`를 `scripts/serve-export.py`와 같은 동작의 세션 임시 Node 서버로 `127.0.0.1:3200`에서 서빙(로컬 Python 없음). `/` 200, 미승인 상세 404 확인.
- 뷰포트: 1440×900·1440×1250(데스크톱), 768×1024(태블릿), 390×844 DPR2 mobile+touch(모바일). E2E 폭 순회 320·360·390·767·768·1023·1024·1280·1440·1920.
- 원본 비교: 레퍼런스 사이트 재확인은 하지 않았다. 기존 섹션 디자인 토큰·카드·모션 규칙과의 일관성만 확인했다.

## 수행 항목과 결과

| 항목 | 방법 | 결과 |
| --- | --- | --- |
| 섹션 순서·제목 | DOM `main > section` id, h2·경로 표기 | hero→projects→open-source→about→experience→skills→contact, `Open Source`·`~/open-source` |
| 데스크톱 레이아웃 | 1440 스크린샷 | 요약(좌, sticky)과 PR 4건(우) 2열, 하단 전체 보기 버튼. `open-source-card-desktop-1440.png`, `open-source-sticky-desktop-1440.png` |
| 태블릿·모바일 | 768·390 스크린샷 | 1열로 세로 배치. 가로 넘침 없음(scrollWidth = 폭). `open-source-tablet-768.png`, `open-source-mobile-390-top/bottom.png` |
| Hero 배지 | 1440·390 스크린샷과 측정 | 데스크톱은 상태 표기와 한 줄, 모바일은 두 줄 가운데 정렬. 링크 높이 44px, 주 CTA(52px)보다 작음. `hero-desktop-1440.png`, `hero-mobile-390.png` |
| 헤더 메뉴 공간 | 768px 측정 | 7개 링크가 한 줄(높이 44px), 이름과 133px 여유. 폭 순회 전체에서 메뉴가 헤더 안에 있음(`layout-widths.json`) |
| 앵커 이동 | 배지 Enter, 데스크톱/모바일 메뉴 클릭 | URL `#open-source`, 섹션 top 72px(헤더 아래), `aria-current="location"`, 모바일 메뉴 닫힘·섹션 포커스 |
| PR·전체 보기 링크 | E2E에서 href·target·rel·접근 이름 확인 | PR 4건 `…/pull/{번호}`, 새 탭, 이름 "GitHub에서 PR #n 보기 (새 탭)". 전체 보기 "병합된 PR 전체 보기 (새 탭)". 외부 사이트로 실제 이동은 하지 않음 |
| 포커스 표시 | 배지·저장소·PR·전체 보기 링크 focus-visible | 모두 2px solid outline, 카드 내부 포커스 시 카드 테두리 accent |
| 긴 문구 | 테스트 전용 합성 콘텐츠(제목 반복 + 공백 없는 60자) 320·1440 | 카드 밖으로 나간 요소 0, 가로 넘침 없음 |
| 모션 | animationstart 기록(정적 export) | section-reveal·make-room·heading-emerge·item-rise·slide-in·type-in·spring-pop 재생, 재생 중 텍스트 opacity 1, 종료 후 motion 클래스·실행 애니메이션 0, 이탈 후 재진입 시 재생 |
| 콘솔 | DevTools 콘솔(오류·경고) | 0건 |

## 발견 문제와 재검증

| ID | 영향 | 재현 | 기대 / 실제 | 조치 | 재검증 |
| --- | --- | --- | --- | --- | --- |
| OSS-01 | 낮음 | 1440, 저장소 제목 | ↗가 제목 뒤 / 혼자 다음 줄 | 제목 크기 조정, inline 링크로 변경 | 1440 한 줄, 390 두 줄에서 "Code↗" 붙음 |
| OSS-02 | 낮음 | PR 제목 h4 | 굵은 제목 / 기본 굵기 | `font-weight:700` | 700 확인 |
| OSS-03 | 낮음 | 1440, 카드 왼쪽 | 균형 / 요약 아래 큰 빈 공간 | ≥64rem에서 요약 sticky(`overflow:clip`) | 250px 스크롤 후에도 요약 top 80px 유지 |
| OSS-04 | 중간(테스트) | dev 서버 E2E | — / phase7 접근성·로딩 테스트 실패 | 원인: Next dev 오버레이(보안 권고 "Insight" 대화상자·geist 폰트). 이번 변경과 무관 | 정적 export에서 PASS |

## 미검증

- Safari·Firefox, 실기기 iOS/Android 터치.
- 외부 GitHub 링크를 실제 새 탭으로 열어 보는 동작(href·target만 검사).
- 원격 CI(GitHub Actions)와 Vercel 배포 화면.
