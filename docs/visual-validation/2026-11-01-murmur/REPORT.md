# Murmur 포트폴리오 구현·검증 — 2026-11-01

## 범위와 실행 환경

기존 dirty checkout을 보존한 상태에서 Notion 프로필/Murmur 상세와 구현계획을 바탕으로 홈·실제 프로젝트 상세를 완성했다. Murmur 저장소는 수정하지 않았고 원격 배포·커밋·푸시는 수행하지 않았다.

- 개발 URL 및 최종 정적 미리보기: http://127.0.0.1:3000/
- 상세: http://127.0.0.1:3000/projects/murmur/
- 마지막 브라우저 검사는 `npm run build`의 `out/`을 로컬 Node 정적 서버에서 gzip으로 제공한 결과다. 실제 호스트 설정의 대체가 아니다.
- Chromium156.0.8078.76, 데스크톱1440×900, 모바일390×844. 상세 자동320/390/768/1024/1440, 홈 회귀320~1920 및 중단점 경계.
- Playwright MCP로 실제 페이지 접속·스크린샷·상세 메뉴 Escape/포커스·오류 확인을 수행했다. CLI Playwright로 회귀 및 실제 상세 흐름을 확인했다.
- frame/motion/visual-validation 스킬 적용. 레퍼런스는 이전 턴 관찰과 기존 분석을 비교 근거로 사용했으며 이번에 원본 전체를 다시 조사하지 않았다.

## 구현

- Hero → 대표 프로젝트 → About → Experience → Skills → Contact 순서와 내비게이션/번호 일치.
- 짧은 한국어 Hero, 저대비 격자, 단일 행 모바일 헤더, 대표 프로젝트 한 개에 맞춘 2분할 구성.
- Murmur의 역할·기술·문제/판단3개·검증 기록·한계·AI 개발 도구 활용·회고와 실제 정적 상세 경로.
- 시스템 일러스트와 읽을 수 있는 HTML 아키텍처. 실제 앱 캡처를 가장하지 않는다.
- 기존 경험/기술 유지, AI/Mobile 기술의 Murmur 근거 링크 추가. 이메일 우선 연락 동선.
- 모든 경로의 메뉴/포커스 enhancement와 pathname 변경 시 재연결, reduced-motion/JS off/observer 실패 시 본문 유지.
- 이름·직무 metadata, 홈/상세 고유 description 및 OG 텍스트, favicon. 도메인 미정이므로 noindex 유지.
- 노션 원본의 다른 프로젝트·미확인 운영 성과·기여율을 추가하지 않았다. [콘텐츠 근거](../../content-intake/2026-11-01/MURMUR.md).

## 최종 검증 결과

| 검사 | 결과 | 증거 |
| --- | --- | --- |
| 공개 콘텐츠 검사 + production build/export | PASS, 홈·Murmur 정적 생성 | build.txt |
| TypeScript | PASS | typecheck.txt |
| ESLint | PASS | lint.txt |
| 단위/실제 route 함수 | 15 PASS | unit.txt |
| 최종 정적 사이트 전체 E2E | 39 PASS / 3 SKIP / 0 FAIL | e2e-final.txt |
| 실제 상세200·reload·홈 왕복·unknown404 | desktop/mobile PASS | murmur.spec.ts, e2e-final.txt |
| 상세320~1440 및200% 텍스트 확대 | 가로넘침0, H1 하나 | detail-widths.json, detail-*.png |
| 홈 중단점·키보드·대비·메뉴·JS off·reduce | 자동 검사 PASS | phase5/phase6/phase7 및 e2e-final.txt |
| 실제 MCP 메뉴 Escape·포커스 복귀 | 닫힘true, summary 포커스true | 이번 도구 관찰, mcp 스크린샷 |
| 최종 홈 콘솔 | error0 / warning0 | MCP console 관찰, phase7/loading-*.json |
| 초기 홈 전송 표본 | JS147334bytes(약144KiB), resource9개 | phase7/loading-desktop.json. gzip·로컬 표본 |
| 산출물 문자열 스캔 | 로컬 사용자 경로·합성 marker·fixture 이메일 미검출 | out HTML/JS/TXT 대상 rg 검사 |
| diff 공백 검사 | PASS | git diff --check |

3 SKIP은 모바일 프로젝트에서 중복으로 실행하지 않는 전체 폭/태블릿 검사다. 같은 검사는 desktop 프로젝트에서 수행했다. 실패를 skip으로 바꾸지 않았다. 화면 확대 검사는 CSS 텍스트200%이며 OS 실제 브라우저 zoom 검증과 구별한다.

## Lighthouse와 성능

Chrome DevTools MCP Lighthouse는 performance 카테고리를 제공하지 않으므로 performance90 점수 달성을 주장하지 않는다. 모바일 navigation audit 홈/상세 각각 접근성100, Best Practices100, Agentic Browsing100, SEO60이다. 유일한 실패 항목은 의도적으로 유지한 noindex(`is-crawlable`)다. 자동 점수는 보조공학 적합성 인증이 아니다. 원본 보고서는 lighthouse-home.json / lighthouse-detail.json.

별도의 Chrome performance trace를 viewport390×844·DPR1·mobile/touch·CPU4배 저하·Slow4G 프리셋으로 각3회 기록했다. 서버는 로컬 gzip/no-cache이며 실제 호스트·실기기·필드 지표가 아니다.

| 페이지 | LCP 3회(ms) | 중앙값 | CLS |
| --- | --- | --- | --- |
| 홈 | 1813 / 1992 / 1681 | 1813ms | 전부0.00 |
| Murmur | 1817 / 1631 / 1692 | 1692ms | 전부0.00 |

기록은 performance-home.txt / performance-detail.txt. LCP2.5초/CLS0.1 목표는 이 lab 조건에서 충족한다. TBT/실사용 INP·CrUX·Lighthouse performance 점수는 미측정이다. 초기 무제한 desktop trace의 홈853ms/상세145ms와 모바일 표본을 혼합하지 않았다. 툴의 출력 경로 권한 제한으로 Lighthouse report는 툴 기본 임시 경로로 생성한 뒤 이 디렉터리에 복사했다.

## 발견한 결함과 수정

| ID | 재현·영향 | 수정·재검증 |
| --- | --- | --- |
| UI01 | desktop About/Experience/Skills 제목이 본문 높이 중앙으로 늘어남 | section-heading align-self:start, 실제 상단 정렬 일치 관찰 |
| DATA01 | 기존 검사에서 실제 데이터가 여전히 비어 있다고 기대 | 프로젝트1개/현재 순서로 계약 갱신. 빈 데이터 fixture/승인 검사/unknown404 기대 유지 |
| QA01 | AI/Mobile 근거 링크 추가 후 카드 링크 수를 전역에서 세던4개 검사 실패 | #projects 범위로 한정해 대표 카드 계약 검사. 4개 재검증 PASS, 최종 전체39 PASS |
| PROD01 | production의 같은 페이지 prefetch 취소 요청 및 observer.observe 장애 시 Next 링크가 페이지를 깨뜨림 | 실제 앵커는 native #projects, 홈/빵부스러기 Link prefetch 비활성. 관련5개 재검증 PASS, 최종 전체39 PASS |
| ENV01 | .next 생성 타입의 `routes.d 2.ts` 등 중복 파일로 LayoutProps 중복 | 원본 생성 타입은 유지, 중복 사본은 generated-duplicates/*.txt로 보존 후 캐시에서 제거. tsc 최종 PASS. 사본 생성 원인은 미확인 |

초기 실패 로그는 e2e-full.txt/e2e-production.txt, 수정 확인은 e2e-recheck.txt/production-recheck.txt, 최종 전체는 e2e-final.txt를 따른다. 과거 실행 실패를 최종 상태로 읽지 않는다.

## 수동 화면 검토와 한계

MCP의 desktop Hero/Projects/About, mobile Hero/상세 상단·메뉴와 저장된 상세 사례 캡처를 확인했다. mcp-home-1440.png/mcp-home-390.png/mcp-detail-390.png/mcp-cases-390.png 및 detail-*.png에 증거를 남겼다. 일러스트의 초록·시스템 메타, 단일 대표 카드, 본문 우선 편집 구조는 개인 브랜딩을 위한 의도적 차이다.

실제 앱의 Simulator 상태도 읽기 캡처로 확인했지만 입력 중인 테스트 문구·키보드·디버그 오버레이가 있어 공개 자산으로 사용하지 않았다. 앱을 조작하거나 데이터를 전송하지 않았다. 실제 앱 화면2~3장의 공개용 캡처는 후속 자산 작업으로 남긴다. 현재 페이지의 시스템 일러스트는 이 자산을 대체한 시각 표현이며 스크린샷이 아니다.

VoiceOver/TalkBack·실제200%브라우저 zoom·Safari/Firefox·실기기·실호스트/basePath·실제 Provider 품질은 미검증이다. 도메인·canonical·sitemap·최종 검색 허용·공유용 래스터 OG와 원격 배포는 후속 공개 준비 항목이다. 이번 사이트에는 유효한 이메일/GitHub/Notion 링크를 연결했으며 메일 발송이나 외부 서비스의 로그인 성공을 주장하지 않는다.
