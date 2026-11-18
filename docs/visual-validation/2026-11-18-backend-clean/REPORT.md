# 화면·인터랙션 검증 — 2026-11-18 Backend Clean 재구성

- 대상: 로컬 정적 export(`npm run build` → `out/`)를 세션 임시 Node 서버(`scripts/serve-export.py`와 같은 동작, 로컬 python3 부재)로 `http://127.0.0.1:3200`에서 제공.
- 코드 상태: `main`(`02175ea`) 위 미커밋 작업 트리. 계획: [REDESIGN_IMPLEMENTATION_PLAN](../../REDESIGN_IMPLEMENTATION_PLAN.md).
- 도구: Playwright 1.64.1 라이브러리 스크립트 + Chrome 157.0.8103.40. 프로젝트 skill이 지정한 **Playwright MCP는 이번 세션에 등록되어 있지 않아** 사용하지 않았다. 같은 엔진을 스크립트로 구동했다.
- 원본 측정값: [results.json](results.json). 스크린샷은 같은 폴더.

## 수행 항목과 결과

| 항목 | 조건 | 결과 | 증거 |
| --- | --- | --- | --- |
| 첫 화면 | 1440×900 | 이름·역할·강점·h1·소개·CTA 왼쪽 정렬, 근거 3줄은 오른쪽 열. 첫 프로젝트 카드 top 674px(화면 안) | `home-1440-light.png`, `home-1440-dark.png` |
| 첫 화면 | 390×844 | 1열. `#projects` top 799px(첫 화면 끝), h1 2줄 유지 | `home-390-*.png` |
| 테마 | OS light/dark, 버튼 전환 | 배경 `rgb(250,250,248)` / `rgb(15,17,16)`, 클릭 후 `data-theme=dark` | `theme-switched.png` |
| 폭 경계 | 320·767·768·1023·1024·1920 | 가로 넘침 0, 헤더 한 줄, 내부 가로 스크롤 컨테이너 0. 카드 본문·Hero 2열은 1024부터 | results.json `widths` |
| 상세 | StayGate·Murmur × 1440/390 × 두 테마 | 8개 블록, StayGate 지표 3개·실행 흐름, Murmur 흐름·아키텍처 표시 | `staygate-*.png`, `murmur-*.png` |
| hover | 근거 행, 프로젝트 카드 | 근거 행 배경 `surface-2`, 카드 테두리 hover = focus-within(`rgba(22,25,23,.24)`) | `hover-proof.png`, `card-focus.png` |
| 키보드 | Tab | skip link → 이름 → Projects → Open Source → Experience → Contact → 다크 모드 → 프로젝트 보기 | `focus-cta.png` |
| 앵커 | 메뉴 4개 | Projects·Open Source·Experience top 72px(헤더 56 + 16), Contact는 페이지 끝이라 383px. 네 경우 모두 `aria-current` 갱신 | results.json `anchor-*` |
| 모바일 메뉴·터치 | 390×844 `hasTouch` | 4개 링크 1열, Experience 탭 후 메뉴 닫힘·대상 포커스·top 72px | `mobile-menu-open.png` |
| JS 비활성 | 390×844, OS dark | 섹션 6개, 테마 버튼 숨김, OS 다크 적용 | `nojs-390-dark.png` |
| 콘솔 | 위 전체 | error·warning·pageerror·requestfailed **0건** | results.json `console` |

reduced motion은 자동 E2E(`phase6`, `hero.spec`)로 확인했다: 실행 중 애니메이션 0, motion 클래스 0, 텍스트 opacity 1.

## 발견·수정한 문제

| ID | 영향 | 재현 | 기대 | 실제 | 조치 / 재검증 |
| --- | --- | --- | --- | --- | --- |
| V1 | 중 | 1440×900 첫 로드 | 첫 카드가 첫 화면 안 | 근거 목록이 세로로 쌓여 카드 top 988px | ≥64rem에서 근거를 오른쪽 열로 이동 → 674px |
| V2 | 중 | 근거 행 클릭 → `#project-staygate` | 대상 top ≤ 헤더+16 | 144px(`scroll-padding-top`과 카드 `scroll-margin-top` 이중 적용) | 카드 `scroll-margin-top` 제거 → hero.spec 통과 |
| V3 | 중 | E2E 대비·터치 대상 | 모든 링크 ≥44px | Open Source 저장소 제목 링크 41px(h3 축소 영향) | 인라인 padding .35em → .5em, 두 테마 대비 테스트 통과 |
| V4 | 낮음 | 메뉴 Contact 클릭 | Contact 강조 | 페이지 끝이라 About이 현재 섹션으로 다시 표시되어 강조가 사라짐 | 페이지 끝에서는 마지막 보이는 섹션을 현재로 표시, 회귀 E2E 추가 → `current: /#contact` |

## 미검증

- Safari·Firefox·iOS 실기기, 원격 CI·Vercel 배포 화면.
- 텍스트 200% 확대는 자동 E2E(phase6·murmur)로만 확인했고 브라우저 실제 확대(zoom)는 하지 않았다.
- 레퍼런스 사이트(Paco·Resend·Inngest)와는 같은 뷰포트 나란히 비교를 하지 않았다. 구성·마감 방향만 §10 증거와 대조했다.
