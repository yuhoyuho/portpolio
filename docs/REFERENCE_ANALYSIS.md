# 레퍼런스 분석 — Phase 1

상태: T0101~T0106 수용 기준 충족. REA 우선 분석 완료(분석 범위의 일부 한계는 아래 BLOCKED로 공개). 원본 전체 소스 복원이나 모든 런타임 경로의 검증을 뜻하지 않는다. Phase 2 미착수.

- 대상: https://heavyrain39.github.io/portfolio/
- 조사일: 2026-10-24 KST. 증거 디렉터리: [2026-10-24](reference-evidence/2026-10-24/).
- 방법: REA 지원 확인 → 공개 HTML 및 연결된 같은 출처 JS/CSS 수집 → REA 정적 Application/Semantic Graph 분석 → 모듈·저장소 사실 조회 → 코드 해석 → Playwright 대조 검증. REA URL 캡처로 별도 DOM 근거도 보강했다.
- 방향 수정 전 Playwright 관찰 자료는 보존했다. 이 자료를 REA 분석 결과로 소급 표기하지 않았다.
- 인증·우회·비공개 저장소 접근 없이 공개 URL에 HTTPS GET만 수행했다. 수집한 원본은 분석 증거이며 구현용 코드/문구/이미지 자산으로 전용하지 않는다. 앱 생성·패키지 설치·게임 구현은 하지 않았다.

## 1. 분석 환경 및 REA 지원 범위 — T0101

`AGENTS.md`, 루트 `TASKS.md`, `docs/TASKS.md`, `docs/PROGRESS.md`, `README.md`, `docs/DESIGN_SPEC.md`, 기존 분석 양식, reference-analysis Skill 및 reverse-engineer-anything Skill/JS·runtime 가이드를 읽었다. 루트 TASKS.md가 단일 진척 기준이다.

Git: 독립 저장소, main, 최초 커밋 없음. 시작 시 `.DS_Store`, `.agents/`, AGENTS.md, README.md, TASKS.md, docs/가 모두 untracked. 기존 변경을 되돌리지 않았다. 분석 중 증거와 `.playwright-mcp/` 출력이 추가되었다.

REA `binary_session` 실제 반환: rea-agents **6.7.0**, MCP 도구 **207개**, 열린 native target 없음. [세션 원문](reference-evidence/2026-10-24/rea-session.json).

| 경로/엔진 | 실제 지원·가용 상태 | 이번 사용 |
| --- | --- | --- |
| JavaScript application reconstruction | 디렉터리/ASAR의 비실행 AST 정적 분석 지원. native target 불필요 | 공개 번들 디렉터리를 분석 |
| REA analysis view | 보관된 Evidence의 모듈·사실·요약 조회 지원 | 모듈 페이지, 페이지 모듈 item, 사실 조회 |
| REA browser scenario | `start_url` + launch/connect + 명시 액션 지원. 단순 URL을 `open_binary` 입력으로 주는 방식은 아님 | Chrome 실행 경로, URL, 800ms 대기 1회로 DOM/URL 캡처 성공 |
| REA passive CDP | 실제 loopback endpoint와 target ID 필요 | 기존 MCP Chrome은 `--remote-debugging-pipe`; 주소를 추측하지 않고 미사용 |
| Hopper | 설치/가용 후보. 대상 미선택 | 웹 JS에는 불필요하여 미사용 |
| Ghidra | `GHIDRA_INSTALL_DIR` 미설정, unavailable | 미사용 |
| Wakaru source recovery | Linux x64 및 Wakaru/prlimit 필요, 현재 macOS에서 unavailable | 원본 이름 복원은 BLOCKED, JS AST 분석과 별개 |
| Playwright MCP | 25개 도구 등록, 탐색·실행 성공. Chrome 155.0.8059.85 | REA 결과 대조 및 시각 보완 |

### 실제 REA MCP 호출 장부

아래 이름의 prefix는 모두 `mcp__rea__`다. 전체 인자와 결과는 연결된 JSON에 보존했다.

| 호출 | 입력 | 실제 결과 / Evidence |
| --- | --- | --- |
| `capture_browser_scenario` (초기 실패) | URL, Chrome launch, `actions: []` | 최소 1개 액션 필요 validation error. 분석 성공 아님. [실패 기록](reference-evidence/2026-10-24/rea-tool-result.json) |
| `binary_session` | `{}` | 엔진·카탈로그·가용 상태 확인. 위 세션 원문 |
| `analyze_javascript_application` | `public-resources` 절대 경로, directory, summary, 소스별 60000ms | 부모 **ev_779680c9c3022be477890de7db19d54f6775b494f262430b38fadd78f20b603a**. [요약](reference-evidence/2026-10-24/rea-analysis-summary.json) |
| `inspect_analysis_view` | 위 부모, modules page offset 0 limit 24 | 모듈/자산 27개 중 24개 조회, next_offset 24. 전체 페이지 소진으로 주장하지 않음. [목록](reference-evidence/2026-10-24/rea-modules.json) |
| `inspect_analysis_view` | 위 부모, 212ae6002c76caba.js의 정확한 node_id item | 해시·source range·모듈 관찰 확인. **ev_4587d681b83496a51b0b151eff9c2fced00339284b3f63c0e4ce3a1ddf6cbb85**. [item](reference-evidence/2026-10-24/rea-page-module.json) |
| `inspect_analysis_view` | 위 부모, 두 앱 번들 facts, property key discovery limit 6 | 프로퍼티 이름과 위치 발견. 이 결과도 export bundle에 포함 |
| `inspect_analysis_view` | 위 부모, 두 앱 번들 facts limit 16 | 13개 관찰: 저장소·endpoint·모듈/자산. [사실](reference-evidence/2026-10-24/rea-facts.json) |
| `export_evidence_bundle` | 새 절대 경로 `rea-evidence-bundle.json` | 6개 canonical records, 198137602 bytes. 무손실 gzip 보관 및 roundtrip 검증. 이후 URL 캡처는 별도 JSON |
| `capture_browser_scenario` (수정 후 성공) | 같은 URL, `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`, headless, 1440×900, `wait_for_timeout` 800ms | **ev_4214104c8f3989cca94a4311ae8b78380194c56b0e16f6b61f39f523638f7e00**, DOM/URL captured, complete(요청 범위), page-errors 0, owned process 종료. [원문](reference-evidence/2026-10-24/rea-url-capture.json) |

REA URL 캡처 provider는 `rea-playwright-browser-scenario`다. REA 서비스 내부의 브라우저 엔진이 Playwright라는 사실을 숨기지 않는다. 별도 Playwright MCP를 통한 주 분석으로 대체한 것이 아니며, 주 구조 근거는 REA AST 분석이다. 초기 빈 액션 오류는 도구 미지원의 증거가 아니고, 설치된 실제 `browserScenarioValues.js` 스키마를 읽어 수정했다.

### 정적 입력과 커버리지

[수집 manifest](reference-evidence/2026-10-24/public-resources/acquisition-manifest.json)에 URL·크기·SHA-256·UTC 수집 시각 기록. HTML 1개 + CSS 1개 + JS 14개. HTML에 연결된 리소스만 대상으로 삼았고 임의의 map URL 탐색은 하지 않았다. 루트 artifact SHA-256: `2304254def8a831ef513420715e9b46f45738020f57865d70da9f293e5461c0b`.

REA 결과: relevant files 16, JS parsed 13 / skipped 1, AST nodes 466012, findings 87, parse failures 0. **application graph partial**, **semantic graph partial/truncated**. `aee6c7720838f8a2.js`는 worker heap 약 1GiB 한도 소진. semantic unknown 57281개와 추가 unknown 생략 발생. HTML inline JS 8개는 자동 정적 분석 제외. summary의 `complete-within-view`는 요약 뷰 범위이며 전체 그래프 완전성을 뜻하지 않는다. export의 ledger unknowns 0도 semantic unknown 0이라는 뜻이 아니다.

[전체 Evidence gzip](reference-evidence/2026-10-24/rea-evidence-bundle.json.gz), [무결성](reference-evidence/2026-10-24/rea-bundle-integrity.json), [핵심 파일의 함수 노드](reference-evidence/2026-10-24/rea-function-nodes.json), [정확한 source range 발췌](reference-evidence/2026-10-24/rea-function-excerpts.json)를 보관했다. 압축 전후 동일성 검증 후 중복된 비압축 export만 정리했다.

## 2. REA로 직접 확인한 내용

이 절은 REA가 반환한 정적 사실/캡처만 기술한다. 아래 코드의 제품적 의미 해석은 4절과 구분한다.

| ID | 직접 근거 | 확인 내용 |
| --- | --- | --- |
| R01 | 부모 Evidence 및 module item | `212ae6002c76caba.js`의 SHA-256 `dd558fa6fbde5af276d5a81dfffec25e2bae0112c2dcc47683b15dff758c6964`, source range 1:0~11:73363. 모듈 형식은 REA에서 `unknown`, export_names는 빈 배열. 이것을 실제 export 부재로 해석하지 않음 |
| R02 | facts / 210b893d45576417.js 1:1594~1632, 1729~1769 | literal `portfolio-lang`에 `localStorage.getItem`, `setItem` 정적 호출 |
| R03 | facts / 같은 파일 1:525~557, 638~661, 984~1044 | legacy `theme` 삭제 호출. 다른 get/set/remove key는 REA 값 해석에서 `null`; `theme-preference`로의 연결은 별도 코드 해석 |
| R04 | facts / 212ae6002c76caba.js 1:1421, 3:795/4255 | `/_next/image`, `/portfolio/_next/image/` 경로 literal. 실제 요청이나 서버 존재를 증명하지 않음 |
| R05 | semantic graph / 함수 노드 JSON | 페이지·카드·타이핑 등 아래 callable들의 위치와 정적 함수 노드 확인. 이름은 minified build-local identity |
| R06 | REA URL 캡처 Evidence | main 아래 Hero, `section#projects`, `section#music`, `section#about`, footer DOM, `__next_f`, TURBOPACK 리소스, `LanguageProvider`, `ThemeProvider`, `ClientPageRoot` 문자열 확인 |

핵심 함수의 REA source ranges (line:column, 0-based column):

| 함수 | 파일 | REA 위치 | 역할 해석(직접 관찰과 구분) |
| --- | --- | --- | --- |
| `e2` | 212ae6002c76caba.js | 11:72500~73330 | main 합성 |
| `eO` | 같은 파일 | 11:55352~58854 | Hero. 같은 이름의 다른 내부 함수가 있어 위치로 구분 |
| `eK` | 같은 파일 | 11:63377~65852 | Works와 펼치기 |
| `eH` | 같은 파일 | 11:59064~61710 | 프로젝트 카드 |
| `eZ` | 같은 파일 | 11:65990~68013 | Audio 가로 스크롤 |
| `eW`, `eB` | 같은 파일 | 11:61710~62327 / 62327~62951 | 회전 마크 / 섹션 인덱스 선 |
| `eQ`, `e0` | 같은 파일 | 11:68013~70268 / 70268~71890 | 타이핑 / Profile |
| `s`, `n` | 210b893d45576417.js | 1:365~1231 / 1481~1900 | ThemeProvider / LanguageProvider |

## 3. Playwright로 검증한 내용 — T0102, T0103, T0105

공통 조건: 대상 URL 동일, Chrome 155, 데스크톱 1440×900 / 모바일 390×844. 기본 테마 AUTO의 다크 상태, KOR. REA 자체 launch 캡처는 별도 임시 프로필의 영어·라이트 상태였다. 브라우저 locale/timezone이 호스트와 동일하다고 가정하지 않았다. 이를 디자인 불일치로 판단하지 않는다.

### 섹션 맵·내비게이션·CTA

| 순서 | 구조 / 관찰 | 근거 |
| --- | --- | --- |
| 0 | Hero: 좌표 장식, 연도/언어/테마 컨트롤, 한글·한자 이름, 소개, Threads/X/GitHub/mail/404 아이콘. desktop 오른쪽은 제외할 게임 영역 | desktop-hero.png, mobile-hero.png, desktop-snapshot.yml |
| 1 | `#projects` WORKS /03, Selected Works, Total 22. 초기 10개 카드, 모두 보기 +12 → 22개 → 접기 → 10개 | desktop-works.png, interactions-tool-result.json, rea-verified-desktop.json |
| 2 | `#music` AUDIO /03, Auditory Log. YouTube iframe 가로 목록, 좌우 버튼 | desktop-audio.png, rea-verified-desktop.json |
| 3 | `#about` PROFILE /03, Entity Profile, ID/역할/위치, 소개·경력 목록, 본문 문의 링크 | desktop-profile.png, mobile-profile.png |
| 4 | Profile과 같은 반전 배경 패널 안에 저작권 footer | 같은 Profile 화면 |

조회한 DOM에 별도 `nav`나 섹션 앵커 메뉴 없음. 주 흐름은 세로 스크롤. 카드 CTA는 외부 서비스/스토어/프로젝트 링크이고 대부분 `_blank` 및 `noopener noreferrer`, 이메일은 `mailto:`다. 외부 사이트 콘텐츠·발송 동작은 검증하지 않았다. 404 링크는 클릭을 시도했으나 목적지 도착을 기다려 검증하지 않아 성공 판정 제외.

### 디자인 토큰: 실측값과 화면 관찰

[desktop-dom](reference-evidence/2026-10-24/desktop-dom.txt), [mobile-dom](reference-evidence/2026-10-24/mobile-dom.txt), [CSS 조회](reference-evidence/2026-10-24/technical-tool-result.json) 참조. 수치는 원본 관찰값이며 우리 프로젝트 확정 토큰이 아니다.

| 항목 | 확인한 값 / 상태 |
| --- | --- |
| 기본 팔레트 | LIGHT 배경 `rgb(245,245,240)` / 글자 `rgb(26,26,26)`, DARK 반대. theme 클릭 후 350ms 대기로 안정값 확인 |
| 배경 | 화면에 옅은 격자. REA DOM inline style: linear-gradient 2방향, background-size 8rem×8rem, 기본 opacity .3. 별도 mask layer 존재 |
| 폰트 | computed body `SUIT Variable`, SUIT, -apple-system, sans-serif. 제목 `Syne`, SUIT 계열. 모노 `Share Tech Mono`, monospace. 클래스 `font-serif`라는 이름만으로 serif라고 단정하지 않음 |
| 제목 크기 | Hero 72px desktop / 48px mobile, line-height .9. H2 36/40px, 카드 H3 24/30px. body 기본 16/24px |
| 컨테이너 | desktop 섹션 x80, 폭1280, 내부 좌우24px → 콘텐츠 x104. mobile 주요 섹션 폭390, 좌우24px → 폭342 |
| 간격 | 섹션 py128px, Works 제목 하단80px. grid 가로48px, 세로 desktop80px/mobile64px. 카드 내부 gap desktop32px/mobile24px |
| 카드 | desktop 2열 프로젝트 목록, 각 카드는 이미지 왼쪽/텍스트 오른쪽. mobile 1열, 정사각 이미지 위/텍스트 아래. 썸네일 가는 테두리, 직각 중심 |
| 버튼·링크 | 모두 보기: border 1px, radius0, padding12×24, 14/20px. hover 밝은 배경/어두운 글자, computed 150ms 색 전환. 링크 underline/border, opacity .6→1 |
| Profile | 전경/배경 반전 패널, 위쪽 곡면 코너 및 작은 원 장식. desktop 12열 배치 중 4:8 span, mobile 1열. footer12/16px 모노 |

### 반응형과 기술 단서

- desktop: Hero 95vh=855px, H1 72px. project grid 2열. Profile 12열. 카드 이미지/본문 가로 배치.
- mobile: H1 48px, project grid `342px` 단일 열, 첫 이미지342px, card flex-direction `column`. `documentElement.scrollWidth=390`으로 관찰 시점 문서 가로 넘침 없음. Profile 바깥 여백8px → 내부 section 폭374px. Hero 게임 DOM은 존재하지만 표시되지 않음.
- CSS 공개 media 조건: min-width 40/48/64/80/96rem, hover/pointer 조건, prefers-color-scheme. project grid의 `lg:grid-cols-2`, 카드 `md:flex-row`, Profile `md:grid-cols-12`가 확인됨. 정확한 경계 직전/직후와 태블릿 화면은 미검증.
- 폰트 stylesheet 네트워크: Google Fonts Syne / Share Tech Mono, jsDelivr SUIT Variable. 원본 웹폰트 파일·라이선스 재배포 검토는 하지 않음.
- CSS에서 `prefers-reduced-motion` 문자열은 조회한 파일에 없었다. 이것만으로 JS reduced-motion 지원 전체 부재라고 단정하지 않는다.
- 최초 저장 console: Errors0/Warnings0. 관찰 세션의 네트워크 목록 보존. 모든 iframe·외부 링크·전 기능의 무오류를 보증하지 않는다.

### REA 분석 후 대조 결과

[desktop 결과](reference-evidence/2026-10-24/rea-verified-desktop.json), [mobile 결과](reference-evidence/2026-10-24/rea-verified-mobile.json).

| 코드에서 예상한 동작 | 실제 검증 |
| --- | --- |
| 언어 상태 + portfolio-lang | KOR의 저장값 ko → ENG 클릭 후 en. 소개·카드 문구 전환 |
| clipPath 카드 reveal | 초기 inset(0 100% 0 0), opacity0 → 160ms 간격 표본에서 30.17% → 6.93% → 1.33% → .118% → 0%, opacity1. 대략 .8초 설정과 정합. 정확한 프레임별 지속 시간 측정 아님 |
| 이미지 hover 좌표 CSS 변수 | `--mouse-x`13.18%, `--mouse-y`18.24%로 갱신, 이미지 scale 행렬 약1.484 확인. 중간 전환 표본이며 최종 scale로 단정하지 않음 |
| 펼치기 상태 | 카드 22개 및 aria-expanded=true → 접기 후10개 |
| Audio scrollBy | 클릭 후 scrollLeft0→448. 코드 요청량600px과 실제 이동량은 snap 때문에 동일하지 않음 |
| 타이핑 | 350ms 간격 3개 표본에서 Profile 소개 글자가 점차 증가 |
| 반응형 | 위 390×844 결과와 구조 정합. REA 분석 후 desktop/mobile 스크린샷 추가 확보 |

방향 수정 전 키보드 확인: ENG에 focus 후 Tab → KOR, outline auto 1px 확인. 전 컨트롤 키보드 접근성 검증 완료로 확대 해석하지 않는다. 이전 reduce 모드 표본은 H2만 정적이었으므로 전체 모션 감소 보장 근거로 쓰지 않는다.

## 4. 코드에서 추론한 내용 — T0104

근거: REA가 식별한 함수/모듈 source ranges 및 보관된 원본 번들, [코드 앵커](reference-evidence/2026-10-24/code-anchors.json). 아래는 코드 해석이며 REA가 고수준 컴포넌트 의미나 라이브러리 이름을 자동 판정했다고 주장하지 않는다.

### 스택·모듈·상태 구조

- **Next.js App Router + React + Turbopack**: `__next_f` payload, `ClientPageRoot`, Next 경로/Link/Image 런타임, `globalThis.TURBOPACK` factory 등록, JSX runtime와 React hooks 조합이 강한 근거. 정확한 Next/React 패키지 버전과 원본 TypeScript 사용 여부는 미확인. 카드의 React19/TypeScript 표시는 다른 프로젝트 기술표이며 이 페이지 자체의 의존성 증거로 사용하지 않음.
- **Tailwind 계열 유틸리티 스타일**: responsive class, CSS의 `--tw-*` 및 유틸리티 규칙이 근거. package.json/lockfile이 없어 정확한 버전 미확인.
- **Motion/Framer Motion 계열**: `motion.div`, `whileInView`, variants, AnimatePresence 성격의 구현과 모션 런타임이 근거. **Lucide 계열** SVG 생성기·`lucide-*` 클래스도 확인. 정확한 패키지명/버전/원본 import 경로까지 복원한 것은 아님.
- `210b...`는 테마·언어 context/provider. React useState/useEffect/useCallback과 localStorage 사용. 테마는 auto→light→dark 순환, data-theme 속성에 반영. 코드상 auto는 브라우저 로컬 시각 08~17시 light, 그 밖 dark, 60초 재계산; query theme override도 존재. 시각 경계 전환·query 우선순위는 런타임 미검증.
- 언어는 저장값 ko/en 우선, 없으면 navigator.language에 따라 초기화. isMounted로 초기 렌더 구분. 원본 서버/빌드 환경은 미확인.
- `212ae...`는 JSX component 함수·프로젝트 데이터·번들된 helper가 섞인 페이지 청크. `e2`에서 `eO`→`eK`→`eZ`→Profile 패널(`e0`)과 footer를 합성. original component 파일명과 minified 이름은 대응 불가.
- Works는 featured ID 10개 목록 + 나머지 lastUpdated 정렬을 조합하고 boolean state로 펼친다. 카드 클릭 전체보다는 명시적 link와 이미지 hover handler가 분리됨. 별도 전역 상태 라이브러리 필요성은 이 코드에서 확인되지 않았으나 앱 전체 부재를 단정하지 않음.

### 인터랙션 표: 코드 설정과 검증 범위

| 트리거 → 대상 | 구현 해석 / 코드 설정 | 실제 확인 / 접근성 위험 | 재사용 후보 |
| --- | --- | --- | --- |
| 초기 진입 → Hero 문구 | opacity0/y30 → opacity1/y0, .4s, ease[.23,1,.32,1] | 최종 화면 확인. 초기 .4s 전체 프레임은 미측정 | 짧은 1회 진입 |
| viewport 진입 → 섹션 인덱스 선 | scaleX0→1, .6s, once, margin -40px | 코드 확인, 선의 전 프레임 미측정 | 번호+구분선 |
| viewport 진입 → 프로젝트 | clipPath .8s, opacity .2s, 열별 .1s 지연, once, margin -50px | 실제 표본 대조 성공. JS 실패 시 hidden 상태 잔존 위험 | 콘텐츠 즉시 접근을 보장한 reveal |
| pointer move/leave → 썸네일 | 정규화 좌표 CSS 변수, leave50% 복원, CSS 이미지 변환 | hover 변수/변환 확인. 마우스 전용 정보는 피해야 함 | 선택적 이미지 반응 |
| click → 모두 보기/접기 | useState boolean, aria-expanded/aria-controls | 10→22→10 확인, 버튼 hover150ms | 대표작 우선 공개 |
| click → 언어/테마 | context와 storage, body 색 .3s 전환 | 양 언어 및 세 테마 label·색 확인 | 실제 다국어 콘텐츠가 있을 때 |
| click → Audio 좌우 | scrollBy ±600px smooth + CSS snap-center | 실제448px 이동. 정확한 지속 시간은 브라우저 결정 | 자료가 충분한 경우만 |
| 반복 → 제목 마크 | rotate 배열 [0,0,45,1125,1080,1080],4.5s+repeatDelay.5s | REA DOM에서 회전 transform, 전 주기 미측정 | 우선순위 낮음, reduce 시 정지 |
| viewport 진입 → Profile 패널 | y80/opacity0→0/1, spring stiffness500 damping35 mass1, once, margin-100px | 최종 패널과 DOM 초기 상태 확인. spring 종료시간 미측정 | 과하지 않은 패널 전환 |
| 가시성 → Profile 타이핑 | IntersectionObserver threshold .1, setInterval30ms/문자, 제목 완료 후 본문 enabled; 숨은 전체 문자열로 공간 확보 | 글자 증가 확인. 긴 지연·스크린리더 반복 노출·연락처 도달 지연 위험 | 본문 대신 짧은 보조문에 한정 후보 |

게임 함수의 이벤트·상태 세부 역설계는 범위 밖이며 구현 후보에 넣지 않는다. 페이지 번들에 게임 코드가 함께 들어 있어 AST 입력에는 포함되지만 게임 동작 재현·플레이 분석은 수행하지 않았다.

## 5. 확인할 수 없는 내용·차단 항목

| ID / 상태 | 구체적인 이유 | 영향 / 해제 조건 |
| --- | --- | --- |
| B01 BLOCKED | vendor `aee6...` REA worker heap 한도 소진, semantic graph capacity 및 동적 호출 미해결 | 전체 함수/모듈 호출그래프 완전성 보증 불가. 필요시 해당 파일만 별도 budget/선택 분석. 핵심 비게임 후보 판단에는 아래 근거 사용 가능 |
| B02 BLOCKED | Wakaru recovery가 Linux x64 + 제공된 Wakaru/prlimit 요구, 현 macOS에서 unavailable | 원본 이름·파일 구조 및 모든 난독화 복원 미수행. 지원 환경 필요. 이번 작업에서 무단 설치하지 않음 |
| U01 미확인 | source maps/원본 저장소/package lock 미제공 | exact dependency version, TypeScript, 빌드 설정, 원본 module 경계 확정 불가 |
| U02 미검증 | HTML inline 8개는 REA 자동 정적 분석 제외; 렌더 payload/문자열만 별도 해석 | inline 전체 호출 관계 자동 증명 불가 |
| U03 미검증 | reduced-motion 전체 경로, 색상 대비 수치, 보조공학, 모든 Tab 순서, tablet 경계 미실행 | 재설계 시 별도 명세/검증. H2 단일 표본으로 접근성 통과 선언 금지 |
| U04 미검증 | 404 도착 확인 실패, 외부 서비스·영상 재생·발송·시각 경계·모든 저장 상태 미실행 | 외부 연결 전수 정상 주장 금지 |
| D01 승인 대기 / BLOCKED | 개인 브랜딩, 실제 경력·프로젝트·연락처 및 후보 채택 결정은 사용자 정보/승인 필요 | Phase 2/3에서 처리. 이번 조사에서 임의 확정하지 않음 |

B01/B02는 지원 범위 밖의 완전 복원에 대한 차단이다. T0101~T0106의 관찰·후보·한계 문서화 수용 기준과 구분한다. Phase 1 종료는 무결점 원본 복원 선언이 아니다.

## 6. 재사용 후보·제외 요소·구현 위험 — T0106

### 재사용/재해석 후보 (승인 전)

1. 낮은 채도의 밝음/어두움 대비, 아주 옅은 격자, mono 메타데이터 + 큰 제목의 편집형 위계.
2. 섹션 번호와 얇은 선, 프로젝트 썸네일·문제/판단/검증 중심 본문·기술/날짜·명시 CTA 구조.
3. 대표 프로젝트를 먼저 보여 주고 나머지 펼치기. 자료가 적으면 불필요하게 숨기지 않기.
4. desktop 가로 카드와 mobile 세로 카드. Profile의 반전 패널은 경력/연락처 정리에 재해석 가능.
5. 짧은 1회 reveal·hover/focus 피드백. 콘텐츠 초기 hidden 의존, 계속 회전, 긴 본문 타이핑은 축소하거나 정적 대체.

### 게임 제외 목록과 대체 후보

| 원본 위치 | 제외 | 정보 중심 대체 후보 (확정 아님) |
| --- | --- | --- |
| desktop Hero 오른쪽 | 사격 canvas, 표적/조준선, pointer·wheel 조작, HEAT/MODE/점수 HUD, 오퍼레이터/사운드 | 핵심 기술·대표 프로젝트 요약 또는 여백 |
| Works의 게임 관련 원본 카드/CTA | 원본 게임 자산·플레이·구매 동작을 우리 기능으로 복제 | 사용자 실제 프로젝트 자료로 교체 |
| 404 아이콘/대상 | 게임성 별도 페이지 재현 | 필요시 단순 not-found/복귀 링크 |

### 구현 위험

- 원본 번들에는 라이브러리·페이지·게임 코드가 섞임. 그대로 복사하면 불필요한 규모·성능 비용과 권리 문제가 생김. 원리만 재설계한다.
- 타이핑·hidden reveal·반복 회전은 읽기/접근성을 저해할 수 있음. 정적 콘텐츠와 reduced-motion 대체를 설계 단계에서 명시한다.
- 다수 외부 iframe은 네트워크·성능 비용. 개발자 포트폴리오에 Audio 섹션이 필요한지는 실제 콘텐츠로 판단한다.
- 원본은 About/Experience/Skills/Contact가 독립 6섹션이 아니다. 사용자에게 맞는 정보 구조는 Phase 2/3에서 별도로 결정한다.
- 개인 이름·소개·수치·경력을 만들지 않았고 디자인·스택의 세부 확정도 하지 않았다. 게임 제외는 기존 지침에 따라 확정된 범위다.

## 7. 작업별 완료 검증

| 작업 | 수용 기준 검증 | 판정 |
| --- | --- | --- |
| T0101 | 지침/Git/도구/사이트 접근, REA 엔진·URL/JS 입력 경로 및 실제 성공·실패 명시 | DONE |
| T0102 | 섹션 맵·nav/CTA/footer·게임 제외 표 + REA DOM/Playwright 근거 | DONE |
| T0103 | 주요 색·폰트·여백·그리드·카드/버튼 실측과 화면 파일 | DONE |
| T0104 | 진입/스크롤/hover/click/이동 조사, 코드 설정/실측 분리, 지속시간과 접근성 위험 및 미확인 공개 | DONE |
| T0105 | 두 기준 viewport 대조, 공개 JS/CSS REA 분석 및 기술 추론/한계 기록 | DONE |
| T0106 | REA 직접/Playwright 검증/코드 추론/미확인 구분, 후보·제외·위험 정리 | DONE |

대표 화면은 증거 디렉터리의 desktop-hero/works/audio/profile.png, mobile-hero/works/profile.png와 REA 후 대조용 rea-verified-desktop/mobile.png다. Playwright viewport 캡처는 full-page 스크린샷이 아니며 증거 파일에 없는 상태를 봤다고 주장하지 않는다.

## 8. 2026-11-02 모션 런타임 관찰 (Playwright + Chrome)

- 도구: 로컬 Playwright(channel: chrome) 스크립트. REA MCP·Playwright MCP는 이번 세션에 연결되지 않아 사용하지 않았다.
- 조건: 1440×900, domcontentloaded 후 300ms 표본 → 450px 단위 휠 스크롤(140ms 후 `document.getAnimations()` 표본) → 링크·버튼·카드 hover 450ms 후 computed style 비교. 원본 JSON·녹화는 세션 임시 폴더에만 두었고, 첫 화면은 docs/visual-validation/2026-11-02-motion-v2/ref-*.jpg.

| 대상 | 관찰(측정값) | 이번 재해석 |
| --- | --- | --- |
| heavyrain39 프로젝트 카드 | 스크롤 진입 시 `clip-path: inset(0 100% 0 0) → inset(0 0% 0 0)`, 800ms, cubic-bezier(.16,1,.3,1) + opacity 0→1 200ms | Murmur 패널 좌→우 와이프 900ms(투명도 변화 없음) |
| heavyrain39 Profile | opacity 0→1 450ms, `linear(…)` 스프링 이징(최대 약 1.019 overshoot) | `--spring` linear() 토큰으로 노드·칩·카드 진입 |
| heavyrain39 썸네일 hover | 이미지 scale 1.5, 포인터 좌표 CSS 변수(기존 §3 관찰과 일치) | 카드 내 포인터 좌표(--px/--py)로 스포트라이트·궤도 시차 |
| ysk9926 헤더 | 스크롤 시 배경·backdrop blur·하단선 300ms 전환, 활성 메뉴 밑줄 scaleX 0→1 300ms | 스크롤 시 헤더 그림자 + CSS 스크롤 진행선(밑줄은 기존 구현 유지) |
| ysk9926 프로젝트 카드 hover | 테두리 진하게, 하단 강조선 scaleX 0→1 500ms, 화살표 배지 4px 이동, 태그 칩 색 반전 | 하단 강조선 500ms, 스택 칩 30ms 간격 색 물결 |
| ysk9926 터미널 블록 | `type-in`: clip-path inset(0 100% 0 0) + translate(-6px) + opacity, 500ms, 줄 단위 | 경력 기간·`$ ls`·`$ open`·기술 분류 타이핑(steps, 투명도 제외) |
| ysk9926 무한 모션 | bounce-arrow 2s·pulse-dot 2s·caret-blink 1.1s 반복 | 반복 없이 1회성: 상태 점 ping 2회, 스크롤 화살표 nudge 1회 |

- 추측/미확인: 두 사이트의 내부 트리거 구현(IntersectionObserver 여부 등)은 확인하지 않았다. heavyrain39 hover는 일부 요소만 표본화했다.
## 9. 2026-11-04 Kimi K3.1 Pro 블로그 모션 관찰

- 대상: https://www.kimi.ai/blog/kimi-k3-1-pro (사용자 지정). 도구: ECC chrome-devtools MCP(`evaluate_script`, `take_screenshot`). 조건: 914×869, 로드 직후 `document.getAnimations()`·`document.styleSheets`의 `@keyframes`/규칙·canvas 목록을 수집. REA MCP는 사용하지 않았다.
- 전역 `gsap`·`THREE`·`lottie`·`Lenis` 없음. 모션은 CSS 모듈(`BlogV2Motion`, `BlogV2AnimatedHero`) + 상태 클래스(`revealPending`→`revealed`, `data-phase`) 전환 방식으로 관찰됐다. 증거: docs/visual-validation/2026-11-04-kimi-motion/kimi-hero.png.

| ID | 효과 | 관찰된 CSS(측정값) |
| --- | --- | --- |
| A | 제목 등장 | `heading-emerge`: opacity 0·blur(6px)·translateY(.18em)→원상, 1.8s cubic-bezier(.22,.61,.36,1), 두 번째 strong +.12s |
| B | 문자 롤링 | `rollingColumn`(overflow hidden, `--rolling-line-height`) 안의 `rollingStrip`(`content: attr(data-characters)`)이 `character-roll` translateY로 최종 글자에 정지. 원문은 `-webkit-text-fill-color: transparent` |
| C | 접두 공간 만들기 | `heading-make-room`: text-indent −prefix폭→0, .6s ease-in-out .2s, 이어서 제목 등장 .8s 지연 |
| D | 강조 밑줄 | `underline-draw`: color Secondary→Primary, background-size 0%→100% 2px, 2s ease-out .12s |
| E | 카드 펼침 | `cards-spread`: translateX(shift×(100%+gap)) scale(.92)→원위치, 1.1s cubic-bezier(.22,1,.36,1), depth×.22s 지연 |
| F | 스크롤 안내 | `hintShine`: mask-position 50% 0→50% 100%, 3.2s 무한, reduce 아님일 때만 |
| G | CTA 화살표 | `cta-arrow-rest-exit`(→28px), `cta-arrow-reveal-enter`(−28px→0), `cta-arrow-path-draw`(stroke-dashoffset 100→0) |
| H | 측면 구름 | canvas 구름 8개, `data-phase=entering`(.8s)/`leaving`(2.4s), `--cloud-direction` 등 변수, ≤700px 축소 |
| I | 히어로 | 100dvh WebGL2 canvas "Interactive sea of clouds", 조작 버튼 4개, 스크롤 시 섹션 opacity 감소 |

- 모든 효과에 `prefers-reduced-motion: reduce` 대체 규칙 존재(롤링 레이어 숨김, 카드·구름 정지, 히어로 정적 이미지).
- 미확인: B·E·C가 실제 어떤 DOM에 붙는지는 스크롤 재현으로 확인하지 못했다(로드 시점 `rollingHeading`/`cardsPending` 요소 0개). 구름·히어로의 셰이더/그리기 코드는 분석하지 않았다.
- 2026-11-04 추가 측정(같은 도구, 914×844): 히어로는 sticky 컨테이너 안 absolute 100dvh 장면. 스크롤 0/0.25/0.5/0.75 화면에서 장면 top 0 고정, opacity 1/0.91/0.40/0, 본문 h1 top 558→519→307→139px. 1.25 화면부터 장면이 함께 스크롤되어 사라짐. 관찰 범위에서 제목 reveal은 1회만 재생(반복 재생은 사용자 요구로 다르게 구현).

## 10. 2026-11-18 — 깔끔한 스타트업 백엔드 개발자 레퍼런스

사용자 요청: 현재 포트폴리오를 기준으로 더 깔끔한 디자인과 스타트업 백엔드 개발자 인상을 위한 레퍼런스 탐색. 이번 범위는 조사와 제안이며 앱 구현은 변경하지 않았다.

### 10.1 방법과 확인 범위

- 확인 시간: 2026-11-18 13:35–13:40 KST. 각 JSON의 `at`은 UTC ISO 시각이다.
- 사용 도구: 사용자가 지정한 **ego-browser**(CLI usage guide v2.2.1). Google 검색 → 공개 사이트 직접 탐색 → DOM/계산 스타일/실제 스크린샷 → 일부 상호작용과 모바일 관찰.
- 이번 세션의 도구 카탈로그에는 REA MCP와 Playwright MCP가 등록되어 있지 않았다. 이전 절의 성공 기록을 이번 실행의 성공으로 취급하지 않는다. REA 정적 분석·번들 복원·Playwright 검증은 미수행이며, ego-browser의 브라우저 관찰로 범위를 한정했다.
- 대상: 로컬 `http://127.0.0.1:3100/`와 아래 공개 사이트 8곳. 조회 시 로컬 서버가 이미 실행 중이었으며 새 서버·패키지 설치·빌드를 수행하지 않았다.
- 화면: 데스크톱 **1440×900**, 주요 후보 4곳과 현재 사이트 모바일 **390×844**. Mitchell·Lee Rob·Brandur·Convex는 데스크톱만 확인했다. 브라우저 기본 색상 선호를 변경하지 않았으므로 관찰된 테마를 사이트의 유일한 테마로 단정하지 않는다.
- [증거 디렉터리](reference-evidence/2026-11-18-backend-clean/). 스크린샷과 같은 이름의 JSON에 실제 URL·시각·뷰포트·문서 폭·제목/본문의 계산 스타일·링크·본문 일부를 저장했다. 원본 문구·이미지·브랜드 자산을 구현에 전용하지 않는다.

### 10.2 현재 포트폴리오 관찰과 해석

| 직접 관찰 | 근거 | 디자인 해석 / 제안 |
| --- | --- | --- |
| 첫 화면은 전체화면 시스템 맵·원근 그리드·코드 장식·이름이며, 다음 화면에 별도 Hero가 있다 | [인트로](reference-evidence/2026-11-18-backend-clean/current-intro-desktop.png), [Hero](reference-evidence/2026-11-18-backend-clean/current-hero-desktop.png), `IntroCover.tsx`, `page.tsx` | 소개가 두 단계라 프로젝트를 보기까지의 스크롤이 길다. 이름·역할·기술적 강점·작업 링크를 하나의 첫 화면에 통합하는 방향이 적합하다 |
| Hero는 중앙 정렬·76px 제목이며, 데스크톱 상단 메뉴 7개와 경로형 라벨·배지가 있다 | Hero PNG/JSON, `globals.css` | 왼쪽 정렬과 작은 메타 정보로 위계를 단순화하고, 메뉴를 Projects / Open Source / Experience / Contact로 압축하는 후보 |
| Projects에 섹션 제목·대표 프로젝트 제목·설명·큰 시스템 일러스트·태그·스택 칩이 겹쳐 있다 | [현재 Projects](reference-evidence/2026-11-18-backend-clean/current-projects-desktop.png), `ProjectCard.tsx` | 중복 라벨을 줄이고 역할·문제·설계 판단·검증 근거를 가까이 배치하는 편이 백엔드 역량 전달에 맞는다 |
| 공개 콘텐츠에는 Murmur의 생성·복구·기억 처리와 ECC PR 4건 병합이 있다 | 현재 페이지 DOM, `src/content/profile.ts`, `projects.ts`, `contributions.ts` | 이미 있는 기술적 근거를 첫 화면과 프로젝트 요약에 올릴 수 있다. 출시 전 상태를 유지하고 성능·사용자 수 같은 미확인 수치를 만들지 않는다 |

위 표의 오른쪽은 사용성 실험 결과가 아닌 디자인 판단이다. 현재 화면 전체가 잘못됐다는 뜻이나, 채용 성과가 검증됐다는 뜻은 아니다.

### 10.3 추천 5곳 — 관찰과 가져올 요소

| 추천 | 사이트 / 성격 | 화면에서 확인한 요소 | 현재 포트폴리오에 가져올 부분 | 이미지 |
| --- | --- | --- | --- | --- |
| 1 | [Paco Coursey](https://paco.me/) — 인터페이스 개발자 개인 사이트 | 약 640px 본문, 작은 이름과 짧은 소개, Building / Projects / Writing 열, 차콜 바탕과 절제된 링크 | 전체 구성·여백·프로젝트 요약 밀도의 주 레퍼런스. 백엔드 경력 사례로 소개하는 것은 아님 | [PC](reference-evidence/2026-11-18-backend-clean/paco-desktop.png) / [모바일](reference-evidence/2026-11-18-backend-clean/paco-mobile.png) |
| 2 | [Resend](https://resend.com/) — 개발자 대상 이메일 제품 | 흑백 대비, 왼쪽 정렬 헤드라인, 명확한 두 CTA, 얇은 테두리의 SDK 패널, Java 탭 | 타이포 위계·버튼·기술 패널 마감. 한국어에 영문 세리프 제목을 그대로 이식하거나 큰 장식물을 복제할 필요는 없음 | [PC](reference-evidence/2026-11-18-backend-clean/resend-desktop.png) / [Java 예제](reference-evidence/2026-11-18-backend-clean/resend-java-desktop.png) / [모바일](reference-evidence/2026-11-18-backend-clean/resend-mobile.png) |
| 3 | [Inngest](https://www.inngest.com/) — 백엔드 실행 흐름 제품 | 설명 왼쪽·코드 오른쪽, 코드 옆 완료/실패/재시도 상태 표시. 모바일은 설명 아래 코드 | Murmur의 생성→실패→복구처럼 기술적 흐름을 설명하는 방식. 실제 구현과 대조한 도식으로 재해석. 노이즈 배경과 거대한 영문 제목은 채택 후보에서 제외 | [PC](reference-evidence/2026-11-18-backend-clean/inngest-desktop.png) / [모바일](reference-evidence/2026-11-18-backend-clean/inngest-mobile.png) |
| 4 | [Upstash](https://upstash.com/) — 서버리스 데이터 제품 | 어두운 중립 배경, 녹색 CTA·강조색, 제품별 탭과 기술 패널 | 현재 녹색 브랜딩을 유지할 경우의 보조 레퍼런스. 배경 장식을 줄이고 강조색의 역할을 제한하는 방향 | [PC](reference-evidence/2026-11-18-backend-clean/upstash-desktop.png) / [모바일](reference-evidence/2026-11-18-backend-clean/upstash-mobile.png) |
| 5 | [Mitchell Hashimoto](https://mitchellh.com/) — 시스템 개발자 개인 사이트 | 좌측 소형 내비게이션, 우측 소개·프로젝트 링크, 큰 카드나 전체화면 인트로 없는 간단한 위계 | Experience·About을 간결한 텍스트와 근거 링크로 정리하는 방식. 경력·명성 자체가 신뢰를 주는 사이트이므로 신입/이직 포트폴리오에 같은 정보량을 그대로 적용하지 않는다 | [PC](reference-evidence/2026-11-18-backend-clean/mitchell-desktop.png) |

**추천 조합(제안): Paco의 구성 + Resend의 마감 + Inngest의 기술 설명.** 녹색을 유지하면 Upstash를 색상·상태 표현의 보조 근거로 사용한다. 공식 제품 사이트 세 곳은 개인 포트폴리오와 목적이 다르므로, 가격·고객 로고·가입 유도 구조까지 이식하지 않는다.

추가 검토: [Lee Rob](https://leerob.com/)은 현재 세리프 텍스트와 큰 일러스트의 에세이형 화면이라 보조 후보로 남겼다([증거](reference-evidence/2026-11-18-backend-clean/leerob-desktop.png)). [Brandur](https://brandur.org/)는 글·사진 중심의 개인 출판 구조가 강해 이번 홈 디자인의 주 후보에서 제외했다([증거](reference-evidence/2026-11-18-backend-clean/brandur-desktop.png)). [Convex](https://www.convex.dev/)는 백엔드 제품이지만 굵은 제목·다색 띠·여러 시작 패널의 존재감이 커서, 이번 간결화 방향에서는 우선순위를 낮췄다([증거](reference-evidence/2026-11-18-backend-clean/convex-desktop.png)).

### 10.4 상호작용·반응형 관찰과 재현

| 항목 | 재현 | 확인한 변화 / 종료 상태 | 근거 |
| --- | --- | --- | --- |
| Paco 링크 hover | 홈에서 Craft에 포인터 이동 | 밑줄 색이 `rgb(80,80,80)`→`rgb(160,160,160)`으로 밝아지고 transform은 `none` 유지. 포인터 이동으로 표현을 바꾸는 작은 효과 | [측정 JSON](reference-evidence/2026-11-18-backend-clean/paco-interactions.json) |
| Paco 키보드 focus | Craft focus 후 Tab | 다음 프로젝트 링크 `⌘K`에 실제 포커스, `:focus-visible=true`, outline 표시 | 같은 JSON |
| Resend SDK 탭 | Integrate 영역 스크롤 → Java 클릭 | 초기 Node.js 선택·JS 코드에서 Java 선택·Java 코드로 교체. `aria-selected=true` 및 실제 코드 내용 변경 확인 | [전후 JSON](reference-evidence/2026-11-18-backend-clean/resend-sdk-interaction.json), Java PNG |
| Paco 모바일 | 390×844에서 홈 | 소개는 342px 폭. 프로젝트 그룹은 폭이 유지되는 가로 스크롤 표현으로 오른쪽 항목이 잘린다. 모바일 1열로 바뀐다고 주장하지 않는다 | mobile PNG/JSON |
| Resend 모바일 | 390×844에서 홈 | 중앙 정렬, 64px 제목, CTA를 세로 배치. 상단에 입체 장식이 있음 | mobile PNG/JSON |
| Inngest 모바일 | 390×844에서 홈 | 44px 제목, 설명·버튼 아래 코드 패널. 코드 일부는 화면 내에서 잘림 | mobile PNG/JSON |
| Upstash 모바일 | 390×844에서 홈 | 48px 제목, 세로 CTA, 제품 탭과 본문 카드. 하단에 정책 변경 안내가 겹침 | mobile PNG/JSON |

주요 모바일 후보 4곳과 로컬 사이트의 문서 폭은 조회 시 모두 390px이었다. 내부 가로 스크롤·잘림이 없다는 뜻은 아니다. 인터랙션의 런타임 구현 방식이나 Inngest의 전체 애니메이션 타임라인·반복 조건은 분석하지 않았다. 모든 링크 클릭·모바일 메뉴·모든 페이지의 반응형/접근성을 검증한 결과도 아니다.

개인 브랜딩 적용 제안은 [DESIGN_SPEC §11](DESIGN_SPEC.md#11-2026-11-18-스타트업-백엔드-방향-제안-미구현)에 별도로 기록했다.

## 11. 2026-11-28 — 화면별 UI 개선 레퍼런스

2026-11-28 15:04–15:09 KST에 ego-browser(Ego Lite Chromium)로 기존 로컬 정적 export와 공개 레퍼런스를 직접 열었다. 로컬은 11월 21일에 생성된 `out/`을 `scripts/serve-export.py`로 열고 현재 소스의 카드 구성과 대조했다. 뷰포트는 데스크톱 1440×900, 모바일 에뮬레이션 390×844다. 라이트 선호와 reduced motion이 기본이며 모바일 Hero에서 다크 전환도 확인했다. 공개 사이트의 자체 테마는 해당 사이트 설정을 따른다.

- 비교 캡처 [홈](reference-evidence/2026-11-28-ui-plan/home-desktop.jpg) · [프로필·연락·404](reference-evidence/2026-11-28-ui-plan/profile-desktop.jpg) · [프로젝트 상세](reference-evidence/2026-11-28-ui-plan/details-desktop.jpg) · [모바일](reference-evidence/2026-11-28-ui-plan/mobile.jpg).
- [측정 기록](reference-evidence/2026-11-28-ui-plan/observations.json)에 관찰 시각(UTC), URL, 화면 크기, 응답 상태, 측정값을 남겼다. 구현 제안과 판정 기준은 [DESIGN_SPEC §13](DESIGN_SPEC.md#13-2026-11-28-화면별-ui-개선안)에 있다.

### 현재 화면에서 확인한 사실

| 화면 | 관찰 | 재현 |
| --- | --- | --- |
| 홈 / Hero | 데스크톱에서 제목·버튼은 왼쪽, 근거 3개는 오른쪽이다. 390×844에서 근거 목록이 버튼 아래로 이동한다. Projects 제목 y=864px, StayGate 카드 상단 y=927px이며 초기 화면 아래에 있다. | 로컬 `/` 상단에서 `#projects-title`과 `#project-staygate`의 문서 y 좌표 측정. |
| Projects | 카드가 PC·모바일에서 세로로 이어진다. ‘자세히 보기’와 ‘StayGate 상세 보기’는 별도 동작이다. 모바일에서 상세 링크의 문서 y 좌표가 토글 닫힘 1563px에서 열림 3576px로 바뀌었다. | `/#projects`에서 StayGate의 summary에 Enter로 열고 Space로 닫음. |
| Open Source / Experience | ECC 소개 옆에 병합 PR 네 개가 세로로 있고 각 행에 ‘Merged’와 종류 배지가 있다. 경력은 왼쪽 기간 한 건, 오른쪽 역할·긴 도입·업무 목록이다. | `/#open-source`, `/#experience`로 이동. |
| About / Contact | About의 소개·업무 원칙과 Stack이 PC 두 열이다. Contact는 짧은 소개와 이메일·GitHub 링크 두 행으로 마무리한다. | `/#about`, `/#contact`로 이동. |
| StayGate / Murmur 상세 | 상단에 제목·요약·역할·스택, 그 아래에 목차와 개요가 있다. 두 상세에서 핵심 흐름은 ‘핵심 구현’, 검증 결과는 ‘검증과 결과’에 위치한다. 모바일 StayGate에서 목차의 검증 링크를 누르면 제목이 화면 y=72px에 놓였다. | `/projects/staygate/`와 `/projects/murmur/` 상단에서 `#implementation`과 `#verification`으로 이동. |
| 메뉴 / 테마 / 404 | 390px에서 메뉴를 열어 Projects를 누르면 `#projects`로 이동하며 메뉴가 닫힌다. 테마 버튼으로 다크 적용과 라이트 복귀를 확인했다. 잘못된 경로는 HTTP 404이고 본문 링크로 홈에 돌아간다. | 모바일 메뉴, 테마 버튼, `/missing-ui-reference/`에서 홈 링크를 각각 확인. |

### 화면별 채택 후보

| 화면 | 레퍼런스에서 직접 확인한 요소와 적용 방향 | 재현 경로 |
| --- | --- | --- |
| Header / Hero | Brittany는 이름·역할·짧은 소개 아래에 섹션 링크를 배치한다. 야차완은 큰 한글 이름과 왼쪽 정렬 소개를 먼저 보여 준다. 지금 포트폴리오에는 이름·역할과 작업 링크의 위계, 한글 제목의 리듬을 가져온다. | [Brittany Chiang 홈](https://brittanychiang.com/), [야차완 홈](https://heavyrain39.github.io/portfolio/) · [야차완 소개 영역 캡처](reference-evidence/2026-11-28-ui-plan/heavyrain-hero.jpg) |
| Projects | Brittany는 썸네일·프로젝트 제목·요약·기술을 한 행에서 읽을 수 있게 둔다. 390px에서는 프로젝트 목록이 본문 한 열에 들어온다. 각 제목과 상세 이동을 앞에 두고, 썸네일 위치는 프로젝트의 실제 흐름을 보여 주는 데 쓴다. | [Brittany Chiang Projects](https://brittanychiang.com/#projects) |
| Open Source | GitHub Changelog 목록은 날짜·변경 유형·제목을 행 단위로 훑게 한다. ECC PR 네 건은 GitHub 원문에서 모두 Merged로 표시됐다. 저장소 요약 아래 기여 유형으로 묶고 행에서 PR 원문으로 연결한다. | [GitHub Changelog](https://github.blog/changelog/), [#3926](https://github.com/affaan-m/ECC/pull/3926), [#3921](https://github.com/affaan-m/ECC/pull/3921), [#3920](https://github.com/affaan-m/ECC/pull/3920), [#3919](https://github.com/affaan-m/ECC/pull/3919) |
| Experience | Brittany는 왼쪽 기간, 오른쪽 역할·설명·관련 링크를 한 단위로 보여 준다. 기존 기간 열과 함께 인증, 배치·데이터, 배포·관측의 작업 묶음을 읽히게 한다. | [Brittany Chiang Experience](https://brittanychiang.com/#experience) |
| About / Stack | Mitchell의 소개는 짧은 문단 안에서 실제 작업명과 링크를 연결한다. 소개의 주장을 Murmur 사례로 구체화하고, Stack은 기술군과 활용 근거가 이어지게 한다. | [Mitchell Hashimoto](https://mitchellh.com/) |
| Contact / Footer | Robin의 소개 문장 바로 아래에 이메일 주소 링크가 보인다. 사용 가능한 연락 수단을 바로 노출하고 이메일에 가장 높은 링크 위계를 준다. | [Robin Rendle About](https://robinrendle.com/about/) |
| StayGate 상세 | Stripe 글은 짧은 제목으로 실패 상황과 멱등성 선택 근거를 구획한다. Inngest는 제품 설명 옆에 실행 단계가 표시된 코드 패널을 둔다. StayGate의 실패 조건·설계 판단을 짧은 소제목과 HOLD·Outbox 도식으로 연결한다. | [Stripe Engineering](https://stripe.com/blog/idempotency)의 실패 상황 단락, [Inngest 홈](https://www.inngest.com/) 상단 |
| Murmur 상세 | Vercel의 SSE 글은 본문 주요 결과를 앞에서 요약하고, 재연결에 별도 앵커 제목을 둔다. 같은 정보 위계를 적용해 Murmur의 정상 처리와 재구독 분기를 읽히게 한다. | [Vercel SSE 글](https://vercel.com/i/websocket-vs-server-sent-events), [재연결 단락](https://vercel.com/i/websocket-vs-server-sent-events#reconnection-is-built-into-sse-but-absent-from-websocket) |
| 404 | MDN의 없는 경로는 HTTP 404를 반환하고, 본문이 복구 링크를 바로 보여 준다. 포트폴리오에서는 홈과 프로젝트 목록을 복귀 경로로 제공한다. | [MDN 404 재현 경로](https://developer.mozilla.org/en-US/portfolio-reference-not-found) |

Brittany Projects에서 첫 제목을 hover했을 때 계산된 색상이 `rgb(226, 232, 240)`에서 `rgb(94, 234, 212)`로 바뀌고, 포커스를 주었을 때 `:focus-visible`이 참이었다. 적용 시 링크의 hover·키보드 표시를 각각 검증한다. 모바일과 상세의 적용안은 설계 가설이며 이번 작업에서 변경 후 화면이나 사용성은 측정하지 않았다.

이번 직접 관찰에는 요청된 ego-browser를 사용했다. REA·Playwright MCP 도구 등록은 확인했고 대상 연결과 런타임 내부 분석은 수행 범위 밖으로 두었다. 원본 사이트 게임은 조사 대상에서 제외했다. 배포 사이트, 실기기, Safari·Firefox는 이번 관찰 대상에 포함하지 않았다.
