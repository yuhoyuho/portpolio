# 완료 기록

완료한 작업과 실제 검증 결과만 기록한다. 예정 작업은 TASKS.md에서 관리한다.

## 2026-10-24 — 개발 환경 준비 완료

- 프로젝트 지침 AGENTS.md, 프로젝트 Skill 2개, 문서 템플릿 4개, README.md 생성.
- 프로젝트 루트에 독립 Git 저장소 초기화, 기본 브랜치 main. 상위 Desktop 저장소 및 기존 변경사항은 수정하지 않음. 커밋은 생성하지 않음.
- REA MCP 207개 및 Playwright MCP 25개 도구 등록 확인. Playwright 탭 목록 조회 성공. REA 대상 연결과 브라우저 분석은 미검증.
- Ruby 표준 YAML 파서로 두 Skill frontmatter를 파싱하고 name/description 타입·필수값·폴더명 일치를 검증해 통과.
- skill-creator의 quick_validate.py는 시스템 및 번들 Python의 PyYAML 부재로 실행 실패. 패키지를 설치하지 않고 Ruby 검사로 대체했으며 공식 검증기 통과로 간주하지 않음.
- 파일 8개의 UTF-8 읽기, 줄 끝, 후행 공백, 상대 Markdown 링크, 프로젝트 내부 .git 및 package.json/node_modules 부재 확인 통과.
- .agents/skills/<name>/SKILL.md 인식 구조와 AGENTS.md의 직접 적용 경로 확인. 현재 세션의 자동 Skill 목록 반영 여부는 미검증.
- 작업 도중 나타난 .DS_Store는 삭제하지 않고 보존.
- 레퍼런스 사이트 분석, Next.js 생성, npm 패키지 설치, UI 구현 및 Subagent 생성은 수행하지 않음.

## 2026-10-24 — Phase 1 레퍼런스 분석 완료 (T0101~T0106)

- 프로젝트 지침·마스터 TASKS·기존 진행 기록·README·DESIGN_SPEC·두 프로젝트 Skill을 읽고 Git 상태를 확인했다. root TASKS.md를 단일 진척 기준으로 유지했다.
- reference-analysis와 reverse-engineer-anything Skill을 적용했다. 사용자 수정 지시에 따라 기존 Playwright 관찰은 보존하고 REA를 주 분석 경로로 삼아 정적 분석 후 브라우저 대조를 수행했다.
- T0101: REA binary_session으로 6.7.0/207 tools 및 지원 엔진 확인. Hopper available, Ghidra 미설정, Wakaru recovery unavailable을 구분했다. 사이트 접근 성공, REA URL launch capture 성공. 처음의 빈 actions 호출은 validation error였으며 이후 실제 스키마를 읽어 수정했다.
- T0102: Hero → Works → Audio → Profile/푸터, CTA/내비게이션 구조 및 게임 제외 목록 작성. REA DOM과 Playwright 화면으로 대조했다.
- T0103: computed style로 색·폰트·크기·여백·그리드·카드/버튼을 측정하고 대표 화면을 보관했다. 원본 관찰값과 우리 디자인 결정은 구분했다.
- T0104: REA가 식별한 함수 위치를 읽어 reveal·hover·타이핑·테마/언어·가로 스크롤·펼치기 구조를 해석했다. 코드 설정과 실제 실행 증거를 나눠 인터랙션 표 및 접근성 위험/미검증 범위를 작성했다.
- T0105: 공개 HTML 1개/CSS 1개/JS 14개를 같은 출처 연결 URL에서 인증 없이 수집하여 URL·크기·SHA-256 manifest를 기록했다. REA analyze_javascript_application에서 JS13개 파싱/1개 생략, parse failure0. application/semantic graph는 partial이며 한도를 숨기지 않았다. 데스크톱1440×900/모바일390×844 검증.
- T0106: REA 직접 사실 / Playwright 검증 / 코드 추론 / 미확인을 구분한 분석 보고서, 재해석 후보·제외·위험 표 및 태스크별 완료 검증을 작성했다. 후보 채택이나 개인 정보를 임의 확정하지 않았다.
- 실제 REA 도구: `mcp__rea__binary_session` 1회, `mcp__rea__analyze_javascript_application` 1회, `mcp__rea__inspect_analysis_view` 4회, `mcp__rea__export_evidence_bundle` 1회, `mcp__rea__capture_browser_scenario` 2회(초기 입력 검증 실패1 + 수정 성공1). 핵심 부모 Evidence는 `ev_779680c9c3022be477890de7db19d54f6775b494f262430b38fadd78f20b603a`, URL 캡처 Evidence는 `ev_4214104c8f3989cca94a4311ae8b78380194c56b0e16f6b61f39f523638f7e00`.
- 실제 Playwright 도구: browser_navigate, browser_resize, browser_snapshot, browser_evaluate, browser_take_screenshot, browser_run_code_unsafe, browser_network_requests, browser_console_messages, browser_emulate_media, browser_tabs. run_code에서 click/hover/focus/Tab/scroll 및 제한된 타이밍 표본 수행. REA 캡처 내부 provider도 Playwright 기반임을 명시했다.
- 검증 결과: 카드10→22→10, aria-expanded=true, 언어 저장값ko→en, AUTO/LIGHT/DARK 전환 label 및 안정 색 확인. 카드 clipPath100%→0%와 opacity0→1, 이미지 hover 좌표/transform, Audio scrollLeft0→448, 프로필 타이핑 증가 확인. 모바일 documentWidth390/grid342/card column. 저장 console0 errors/0 warnings는 해당 관찰 구간에 한정.
- 변경 파일: docs/REFERENCE_ANALYSIS.md, TASKS.md, docs/TASKS.md, docs/PROGRESS.md, README.md. 신규 증거: docs/reference-evidence/2026-10-24/ 내 공개 원본·manifest·REA summary/facts/module/function/export·Playwright JSON/DOM/network/console·스크린샷. .playwright-mcp/의 자동 출력도 보존했다.
- REA canonical bundle 198137602 bytes를 gzip 36603452 bytes로 보관하고 압축 roundtrip 동일성 및 SHA-256 기록 완료. 기존 분석 자료 삭제 없음; 이번에 생성한 중복 비압축 export만 무손실 압축으로 대체했다.
- 앱 코드/패키지 없음: lint/typecheck/build는 실행 대상 부재로 미실행. UI 구현 검수용 visual-validation Skill은 적용하지 않았다. 게임 기능, 패키지 설치, 배포, commit/push, Phase 2는 수행하지 않았다.
- 분석의 실제 한계와 차단은 REFERENCE_ANALYSIS.md 5절 및 docs/TASKS.md에 기록했다. Phase 1 DONE은 각 수용 기준 충족을 뜻하고, vendor heap 한도/완전 그래프/원본 이름 복원이나 사용자 디자인 승인까지 완료했다는 뜻은 아니다.
- 최종 문서/증거 검사: Python으로 수집 리소스16개 크기·SHA-256, REA gzip digest·복원·6 canonical records, 수정 Markdown5개의 UTF-8/끝 newline/로컬 링크, Phase 1 체크6개 및 Phase 2 미체크5개, 대표 PNG4개의 정확한 viewport 크기를 검사하여 모두 통과. 명령 결과는 docs/reference-evidence/2026-10-24/verification.txt에 저장했다. 종료 Git 상태는 main/No commits yet이며 기존 untracked를 보존했다.

## 2026-10-24 — Git ignore 구성 완료

- Next.js·TypeScript 개발용 .gitignore 생성. 의존성, 빌드 산출물, 환경변수, 로그, 테스트 결과, Playwright 임시 출력, 캐시, OS·편집기 임시 파일 제외.
- 환경변수 예제, 패키지 lockfile, 프로젝트 Skill, docs/reference-evidence의 분석 증거는 추적 대상으로 유지.
- git check-ignore --no-index로 제외 경로 18개와 보존 경로 12개 검증 통과. 기존 파일 삭제 및 Git 인덱스 변경 없음.

## 2026-10-24 — Phase 2 문서 작업 처리 및 수용 기준 판정

- AGENTS.md, 루트 TASKS.md, docs/TASKS.md, REFERENCE_ANALYSIS.md, PROGRESS.md, DESIGN_SPEC.md 및 Git 상태·문서 구조를 확인했다. 기존 untracked 파일을 보존했다.
- 사용자 확정 방향을 반영했다: Backend Developer 이직, 실제 풀스택 담당 범위 유지, 실제 백엔드 기여 우선, 미수행 성과·수치 금지, 기밀/고객정보 무단 공개 금지.
- T0201 DONE: 주요/보조 독자, 가치 제안, 프로젝트/연락 CTA를 명시했다. 구체 카피는 제안임을 구분했다.
- T0202: 6섹션 순서·목적과 메인+프로젝트 상세 구조 검토안을 작성했다. 최종 구조 승인 수용 기준은 미충족으로 BLOCKED 처리했다.
- T0203: 사용자 제공 사실과 미확인을 분리한 장부, 실제 역할 4개 영역 및 상세 8개 항목 입력 양식을 작성했다. 개별 실제 프로젝트 자료가 없어 BLOCKED 처리했다.
- T0204 DONE: Hero/About 및 나머지 섹션 카피 형식, 실제 링크·이미지 계획, 사용자 확인 목록을 작성했다.
- T0205: 게시 콘텐츠와 내부 TODO, 근거·공개 상태 및 승인 조건을 분리했다. 실제 게시 콘텐츠 확보와 사용자 승인은 미완료로 BLOCKED 처리했다. 전체 Phase 2 완료로 표시하지 않았다.
- 변경 파일: docs/CONTENT_SPEC.md, docs/REQUIREMENTS.md 신규 작성; TASKS.md, docs/TASKS.md, docs/PROGRESS.md 갱신. REFERENCE_ANALYSIS.md와 DESIGN_SPEC.md는 기존 단계의 기록으로 보존했다.
- Python 표준 라이브러리 검사 실행: 변경 Markdown 5개 UTF-8/끝 newline/상대 링크 대상 존재, Phase 2 체크 2개·미체크 3개, Phase 3 체크 없음, package.json 부재 확인 모두 PASS. 진척은 2/5 DONE이며 나머지 3개는 자료·승인 차단이다.
- 앱/실행 스크립트가 없어 lint/typecheck/build는 미실행. REA·Playwright 재분석, Phase 3 설계, 패키지 설치, 앱/UI 구현, commit/push/배포는 수행하지 않았다.

## 2026-10-24 — Phase 2 BLOCKED 재검토 및 설계 계약 보완

- AGENTS.md, TASKS.md, CONTENT_SPEC.md, REQUIREMENTS.md, PROGRESS.md와 docs/TASKS.md를 확인하고 Git 상태·파일 구조를 읽었다. 기존 변경을 보존했다.
- 콘텐츠 설계와 실제 콘텐츠 확보를 분리했다. CONTENT_SPEC.md 7~10절에 섹션별 구성·필수/선택 필드, 카드/상세 논리 데이터 계약, 근거·공개 승인·편집 상태, 미입력/미확인/미수행/비공개 처리, 문제 해결 서술 및 공개 검증 규칙을 작성했다. 실제 사용자 경력이나 성과는 생성하지 않았다.
- REQUIREMENTS.md 6절에 반응형·확대·키보드·읽기 순서·reduced-motion·로딩·성능 측정/예산 요구를 보완했다. 이는 요구사항과 향후 검사 계획이며 구현 통과나 성능 측정 결과가 아니다.
- T0201/T0204는 기존 명시·초안 수용 기준에 따라 DONE 유지. T0202 구조 설계, T0203 자료 계약, T0205 미입력/공개 정책의 설계 부분을 보완했지만 각각 구조 승인·실제 자료 정리·명세 승인 의존성이 남아 BLOCKED 유지했다. 완료 2/5, 차단 3/5다.
- 이전의 포괄적인 Phase 3 차단 설명을 정정했다. 실제 콘텐츠 부재는 공통 토큰/상태·모션 접근성·기술 대안 검토 전체의 기술적 차단 사유가 아니다. 작업별 의존성을 REQUIREMENTS.md 7절과 루트 TASKS.md에 기록했다.
- 기존 TASKS.md의 P0 완료 전 다음 주요 Phase 진행 금지와 Phase 2 승인 게이트를 유지했다. 설계 입력 준비와 공식 착수 가능 여부를 구분했다. 현재 공식 착수는 절차상 대기이며, 최종 배포에 필요한 실제 필수 콘텐츠·공개 승인·품질 검증과도 구분했다. 이번 요청을 Phase 3 선행 착수 허용으로 간주하지 않았다.
- 변경 파일: TASKS.md, docs/TASKS.md, docs/CONTENT_SPEC.md, docs/REQUIREMENTS.md, docs/PROGRESS.md. DESIGN_SPEC.md와 앱 소스는 수정하지 않았다.
- Python 표준 라이브러리 검사: 수정 직전 보관한 T0201~T0205 원문 5개와 현재 본문/수용 기준의 완전 일치, Phase 2 완료 체크 2개·미체크 3개, Phase 3 미체크 5개, 기존 P0 규칙 보존, 변경 Markdown 5개 UTF-8/끝 newline/로컬 링크 유효성, 계약 상태 필드 존재, package.json 부재 모두 PASS. 검사 결과는 이번 도구 출력에 기록했다.
- 코드/앱 실행 대상이 없어 lint/typecheck/build와 브라우저 구현 검증은 미실행. REA/Playwright 재분석, Phase 3 산출물 작성, UI 개발, 패키지 설치, 커밋/푸시/배포는 수행하지 않았다.

## 2026-10-24 — 사용자 구조 승인 반영 및 단계별 게이트 개선

- AGENTS.md, TASKS.md, CONTENT_SPEC.md, REQUIREMENTS.md, PROGRESS.md와 docs/TASKS.md 및 Git 상태를 확인했다. 기존 변경은 보존했다.
- 이번 사용자 메시지의 “다음 섹션 순서와 기본 목적을 사용자 승인 기준으로 적용”을 근거로 Hero → About → Experience → Projects → Skills → Contact 순서와 제시된 목적을 승인 정보로 기록했다. 원래 T0202의 “최종 섹션 순서 및 각 섹션의 목적 승인” 조건을 충족해 DONE 처리했다.
- 승인 범위는 순서·기본 목적까지다. 독립 상세 페이지/라우팅, 세부 시각 구성, 카드/상세 계약 전체, 최종 카피, 실제 경력·성과·연락처·자산의 공개 권한을 승인으로 확장하지 않았다.
- Phase 2 현재 결과: T0201/T0202/T0204 DONE(3/5), T0203 실제 자료 정리 및 T0205 전체 콘텐츠 명세 승인 BLOCKED(2/5). 태스크 본문·수용 기준과 Phase 2 전체 완료 기준은 변경하지 않았다.
- 사용자 요청에 따라 P0 진행 규칙을 의존 범위와 명시적 예외가 있는 게이트로 개선했다. P0 우선순위와 의존 작업 차단은 유지했다. 이전 기록의 “Phase 3 공식 착수 차단”은 당시 규칙에 따른 판정이며, 이번 변경 이후에는 G-DESIGN READY로 갱신된다.
- G-DESIGN READY: 승인된 방향/구조, Phase 1 근거, 논리 필드 계약·미입력 정책·품질 요구를 설계 입력으로 확보했다. T0203/T0205 전체 완료를 공통 설계의 선행 조건에서 분리했다. 이번에는 Phase 3에 착수하지 않았다.
- G-IMPLEMENT BLOCKED: 필요한 Phase 3 P0·관련 명세와 T0305 구현 범위 승인이 필요하다. 기반/공통 UI는 사용하는 계약·빈 상태 정책의 범위 승인, 실제 콘텐츠 연결은 관련 실제 자료 정리와 게시 승인을 추가로 요구하도록 구분했다. 부분 승인은 T0205 전체 DONE으로 간주하지 않는다.
- G-RELEASE BLOCKED: Phase 2 전체 완료·실제 필수 콘텐츠/연락 수단·공개 정보 검사·구현/품질 검증·배포 승인을 유지했다. 선택 이미지·이력서·정량 수치는 미제공 시 생성하지 않는다.
- 변경 파일: TASKS.md, docs/CONTENT_SPEC.md, docs/REQUIREMENTS.md, docs/PROGRESS.md, docs/TASKS.md. 기존 중복·구식 차단 문구는 현재 상태로 갱신하고 이전 PROGRESS 이력은 보존했다.
- Python 표준 라이브러리 검사: 수정 전 보관한 전체 태스크 본문·수용 기준과 현재 값 일치, Phase 2 체크 3개/미체크 2개 및 T0203/T0205 미완료, Phase 3 미체크 5개, 관련 문서의 세 게이트 존재, AGENTS.md/DESIGN_SPEC.md/REFERENCE_ANALYSIS.md SHA-256 불변, package.json 부재를 확인해 PASS. 최종 변경 Markdown 5개의 UTF-8·끝 newline·로컬 링크도 PASS했다.
- 앱/코드 변경이 없어 lint/typecheck/build 및 브라우저 구현 검증은 실행하지 않았다. REA/Playwright 재분석, Phase 3 디자인/아키텍처 작성, UI 구현, 패키지 설치, 커밋/푸시/배포는 수행하지 않았다.

## 2026-10-24 — Phase 3 설계 작성 및 태스크별 수용 기준 검증

- AGENTS.md, 루트 TASKS.md, docs/TASKS.md, REFERENCE_ANALYSIS.md, CONTENT_SPEC.md, REQUIREMENTS.md, DESIGN_SPEC.md, PROGRESS.md와 Git/파일 구조를 확인했다. 시작 Git은 main...origin/main, TASKS.md·docs/PROGRESS.md·docs/TASKS.md 수정 및 CONTENT_SPEC.md·REQUIREMENTS.md untracked였다. 기존 변경을 보존했다. 과거 PROGRESS의 최초 커밋 없음은 당시 기록이며 현재 상태로 확대하지 않는다.
- portfolio-frame-skill·portfolio-motion-skill을 읽고 설계 원칙에 적용했다. 보조 참조 문서의 다른 URL 관찰은 본 프로젝트 레퍼런스 근거로 사용하지 않았다. 스킬의 실제 화면 완료 검증은 이번 앱 구현 금지 범위라 후속 TEST_PLAN으로 분리했다.
- T0301→T0305를 순차 처리했다. 콘텐츠 부재로 독립 설계를 중단하지 않았고 실제 경력·프로젝트·성과·수치·연락처를 생성하지 않았다.
- T0301: 편집형 방향·백엔드 정체성/실제 풀스택 맥락·게임 대체 여백·6섹션 세부 배치·채택/변형/제외 표를 작성했다. 디자인 원칙/구성 승인 A01은 미수령이므로 BLOCKED 유지했다.
- T0302 DONE: light 본문/inverse 표지의 semantic token·시스템 sans/mono·간격/그리드/breakpoint·border/radius/shadow·컴포넌트 상태·고정 테마 정책·Tailwind 연결 예시를 명세했다. 원본 측정값과 우리 제안값을 구분했다. 불투명 토큰의 30개 전경/배경 조합 대비 검사를 통과했다.
- T0303 DONE: M01~M06에 트리거·대상/상태·시간/easing·반복·모바일·reduce·실패 정책을 기록했다. 본문 visible 기본·정적 fallback·키보드·포커스·타이핑/반복 배제 및 후속 실제 검증 수용선을 작성했다.
- T0304 DONE: Next App Router/TS/Tailwind, 정적 export, 로컬 공개 DTO, 서버 컴포넌트와 작은 Client enhancement 경계, 독립 상세 라우팅/정적 생성/SEO·사전 이미지 최적화·테스트 전략·대안/제약을 기록했다. Motion은 검토 후 현재 CSS/observer 규모에는 미채택, Lucide는 필요한 개별 아이콘만 사용하는 안으로 결정했다. 호스트/도메인·정확한 패키지/Node 버전은 후속 작업의 명시적 결정 항목이다.
- 기술 확인에 web 도구로 Next static exports/generateStaticParams/Server-Client/metadata, Tailwind theme, Motion reduced motion, Lucide, Playwright visual comparison 공식 문서를 조회하고 관련 문서에 출처를 연결했다. 레퍼런스 REA/Playwright 재실행은 하지 않았다.
- T0305: 기존 Phase 4~8 태스크 본문/수용 조건을 유지한 채 16개 실행 순서로 의존성·작은 작업·측정 조건을 추가했다. A02는 Phase 4 기반 구현·계약/빈 상태·로컬 production 검사 모드 범위 승인안이다. 사용자 구현 승인은 미수령이므로 BLOCKED다. Phase 3 결과 3/5 DONE·2개 승인 대기이며 전체 완료나 G-IMPLEMENT 통과로 표시하지 않았다.
- 문서 책임: DESIGN_SPEC은 시각/상태/모션, ARCHITECTURE는 기술/데이터/공개 경계, COMPONENT_SPEC은 페이지/컴포넌트 입출력·읽기 순서, TEST_PLAN은 측정/수용선, 루트 TASKS는 진척/의존성/승인, docs/TASKS는 잔여 질문을 관리한다. CONTENT_SPEC/REQUIREMENTS/REFERENCE_ANALYSIS는 기존 단계 기록으로 SHA-256 불변을 검사했다. 해당 문서의 당시 “Phase 3 미착수” 문구는 역사적 상태이며 현재 진척은 루트 TASKS를 따른다.
- 검증: `python3 docs/phase3-evidence/verify.py` PASS. 기존 전체 태스크 본문/수용 기준(줄끝 공백 정규화 후) 보존, 지정 원본 문서 SHA-256 불변, 변경 Markdown7개 UTF-8/끝 newline/상대 링크, Phase 3 체크3개·미체크2개 및 Phase 2 미완료 유지, package.json/node_modules 부재, 제안 컬러30조합 대비 PASS. 텍스트 최저6.58:1(기본 배경 조합), 필수 border 최저4.51:1. 실제 렌더 합성 대비/WCAG 적합 검증 결과는 아니다.
- 최초 검사에서 T0305 뒤 추가 빈 줄 때문에 원문 비교가 실패했다. 본문 변경은 없음을 확인하고 줄끝/경계 공백 정규화 비교로 재검증했다. 최초 git diff --check의 Markdown 줄끝 공백을 정리했다. 재실행 결과와 대비 세부값은 docs/phase3-evidence/verification.txt, 입력 해시는 baseline.json, 재현 코드는 verify.py에 저장했다.
- lint/typecheck/build·Playwright 기능/시각·Lighthouse·보조공학 검사는 앱 부재 및 구현 금지로 미실행이다. 구현 후 TEST_PLAN에 따라 수행해야 한다. 앱 생성·npm 설치·UI 구현·게임·Phase 4·commit/push/배포는 수행하지 않았다.

## 2026-10-24 — A01/A02 승인 대조 및 Phase 3 최종 판정

- 사용자 지정 AGENTS.md·TASKS.md·DESIGN_SPEC·ARCHITECTURE·COMPONENT_SPEC·CONTENT_SPEC·REQUIREMENTS·PROGRESS와 docs/TASKS 및 Git 상태를 확인했다. 기존 수정/untracked를 보존했다.
- A01 대조 완료: Dark Hero → Light Content → Dark Contact, 편집형/모노·격자/번호/선·승인 6섹션 순서·독립 상세·백엔드 문제 해결 8블록·과한 모션 배제·모바일/reduced-motion·게임 제외가 기존 명세와 일치했다. 8:4 Hero/여백·1/2열 카드·semantic palette·시스템 폰트·240~320ms 비반복 이동/visible fallback은 방향을 구체화하며 실질적 충돌은 발견하지 않았다. 개별 수치나 선택 장식을 사용자가 지명 승인했다고 확대 기록하지 않았다.
- T0301 DONE: 디자인 원칙/섹션 구성 승인 조건 충족. T0302/T0303/T0304는 기존 설계 완료 상태를 유지했다. A01은 실제 화면·접근성·성능 검증 통과를 뜻하지 않는다.
- A02 대조 완료: Next App Router/TS/Tailwind·Server Component·정적 export·CSS/최소 observer·토큰/글로벌 스타일·공통 레이아웃/UI·타입/검증·미입력/미승인/비공개 처리·실자료 없이 동작하는 기반의 승인만 반영했다. 완성형 섹션/상세 화면·고급 인터랙션은 Phase 4 범위에서 제외했다. 실제 개인 자료를 생성하거나 게시 승인으로 바꾸지 않았다.
- T0305 DONE: 기존 작업 분해·의존성·수용 조건과 이번 기반 구현 범위 승인으로 착수 조건 충족. 원문 “사용자 승인 후 구현 착수”를 실제 앱 착수 완료로 오인하지 않고, 이번 “Phase 4는 시작하지 않는다” 지시를 우선했다. Phase 4 태스크는 전부 미체크/TODO다.
- 최종 Phase 3 5/5 DONE. G-IMPLEMENT는 승인된 Phase 4 기반 범위에 한해 READY이며, 이번 실행은 미착수다. 실제 콘텐츠 연결은 관련 T0203/T0205 승인·자료 조건을 유지하고 G-RELEASE는 BLOCKED다. Phase 2는 3/5 DONE·T0203/T0205 BLOCKED 그대로다.
- 별도 결정/승인 유지: 실제 카피·경력·성과·연락처/링크·자산과 전체 게시 명세, 호스팅/도메인·배포, 커스텀 폰트·전체 테마 전환·고급 효과. Lucide 의존성 도입과 별도 로컬 production 필수 콘텐츠 검사 우회 모드는 이번 명시 범위에 없으므로 자동 승인하지 않았다. 이 선택사항은 기반 착수를 차단하지 않는다. 버전/Node 호환 확인은 T0401의 기술 확인 작업으로 유지했다.
- 변경 파일: TASKS.md·docs/PROGRESS.md, 상태 동기화를 위한 docs/DESIGN_SPEC.md·ARCHITECTURE.md·COMPONENT_SPEC.md·docs/TASKS.md. 승인 전 해시는 docs/phase3-evidence/approval-baseline.json, 검사 결과는 approval-verification.txt에 저장했다. 기존 verification.txt/verify.py는 승인 전 Phase 3 상태를 검사한 역사적 증거로 보존했다.
- Python 표준 라이브러리 인라인 검사 PASS: 기존 전체 태스크 본문/수용 기준 보존(공백 정규화), Phase 3 체크5개·Phase 4 미체크4개·Phase 2 미완료 보존, AGENTS/CONTENT_SPEC/REQUIREMENTS SHA-256 불변, 변경 Markdown6개 UTF-8/끝 newline/로컬 링크 유효성, package.json/node_modules/src 부재. git diff --check PASS.
- 앱/패키지/실행 대상이 없어 lint/typecheck/build·브라우저/성능 검사는 미실행. REA/Playwright·앱 초기화·패키지 설치·UI 구현·Phase 4·commit/push/배포는 수행하지 않았다.


## 2026-10-24 — Phase 4 기반 구현 및 실제 검증

- 지정 문서·Git 상태·루트 구조 확인 후 T0401~T0404 순서로 실행. 기존 문서/.agents/미커밋 변경 보존. Next 수동 초기화로 충돌 회피, Node24.22.1/npm11.19.1 및 exact dependency/lockfile 기록.
- T0401 DONE: Next16.4.3/React19.3.1/TS6.0.3/Tailwind4.3.3, 최소 검사 도구 설치. npm install exit0, dev Ready/HTTP200. Lucide/Motion/CMS/상태 라이브러리 없음.
- T0402 DONE: CSS semantic/역상 scope·폰트/간격/반응형/포커스/reduce, Server root·Header/Footer/Container/SectionHeading/ActionLink/Button/Badge/ProjectCard/EmptyState 기반. 1440×900·390×844 및 breakpoint 전후 포함12폭 골격 검증, 가로 넘침0. 완성형6섹션·상세·고급 모션 구현 안 함.
- T0403 DONE: profile null·나머지 빈 배열, 콘텐츠 타입/편집 상태/공개 DTO 분리, 필드별 승인·근거 경로/버전 digest·runtime allowlist·필수/참조/URL/자산/metric 검증. 실제 경력/성과/연락처 생성 없음. 단위8/8 PASS. 승인 receipt는 검토 기록이며 사실/신원 증명은 아님.
- T0404의 lint/typecheck·Playwright 설정과 검사 실행 완료: 최종 lint0/typecheck0/단위8개/Chrome E2E2개 PASS. 직접 next build 컴파일·타입 PASS 후 정적 생성에서 CONTENT_GATE_BLOCKED(exit1); npm run build도 preflight에서 동일 차단. 필수 실제 승인 콘텐츠가 없어 T0404 및 Phase 4 전체는 BLOCKED. 우회 없음.
- 브라우저 MCP profile 점유 오류 후 Playwright CLI/설치된 Chrome155.0.8059.85로 대체. 최초 headless shell 부재·lint 링크 오류 수정, favicon404 수정 후 홈 console/pageerror/요청 실패0. skip-link·reduce0s·JS off·개발 unknown404 확인. 실제 상세 export/호스트·전체 접근성/성능은 미검증.
- 변경: 앱 src/, scripts/, tests/, package/lock·Next/TS/PostCSS/ESLint/Playwright 설정·env 예제·Node 버전, TASKS/docs TASKS/README/본 기록·phase4-evidence/visual-validation 증거. AGENTS.md는 next dev가 관리 블록을 자동 추가한 것이며 기존 지침 보존, 설치된 Next 코드/문서 대조.
- git diff --check PASS. 세부 로그·수용 기준·패키지·구조·한계: docs/phase4-evidence/REPORT.md. 화면 증거: docs/visual-validation/2026-10-24/. T0203/T0205는 계속 BLOCKED. Phase 5·commit/push/배포 수행 안 함.


## 2026-10-24 — Phase 4 콘텐츠 게이트/기술 검증 분리 분석

- 지정 문서·실제 src/scripts/tests/config·Git 상태를 읽었다. 기존 미커밋 변경 보존. 원본 app/content/validator·build 명령/lockfile은 변경하지 않았다.
- 결합 위치 확인: package.json build → scripts/validate-content.ts strict preflight; 직접 Next 실행 → RootLayout production strict guard. validateContent의 release=true가 사이트 필수 컬렉션을 검사하고 selector의 false도 레코드 승인/근거/digest/shape 검사는 유지한다.
- tests/content.test.ts에 테스트2개 추가: fixture1/3개 카드/slug/detailRef 투영 일치·strict 전체 미완성 실패, false에서도 승인 누락과 selector throw. fixture는 기존 테스트 모듈 메모리에만 있고 실제 src/content/공개 경로로 옮기지 않았다.
- 실제 결과: npm run lint exit0, npm run typecheck exit0, npm test exit0(10/10), CI=1 npm run test:e2e exit0(1440×900/390×844, 새 dev 서버2/2). CI=1은 테스트 서버 재사용 방지 목적이며 콘텐츠 모드가 아니다.
- npm run build exit1(strict preflight), npx next build exit1(컴파일·타입 PASS, RootLayout prerender CONTENT_GATE_BLOCKED), LOCAL_CONTENT_PREVIEW=1 npm run build exit1. profile/experiences/projects/skills 미입력이라는 동일4개 원인 확인. 예상한 정책 거부 검증 PASS이며 build/export 성공으로 표시하지 않았다.
- 별도 임시 앱에 복사본과 명시적 fixture를 공급하여 strict 검사를 유지하는 정적 export/route probe 방안을 구체화했다. 이번 요청은 검토 범위여서 신규 harness/모드/실제 route는 구현하지 않았고 승인 대기로 분리했다. 설계 완료는 구현 완료가 아니다.
- T0404 원문 설정/명령 기록 부분은 충족, Phase 4 build 게이트·QA10은 미충족. 원문 조건을 바꾸지 않고 이번 체크는 BLOCKED 유지하며 기술 검사 PASS와 콘텐츠/Phase 게이트를 따로 기록했다. Phase 5 시작/배포/commit/push 없음.
- 변경 파일: tests/content.test.ts, TASKS.md, docs/TASKS.md, 본 기록, docs/phase4-evidence/gate-separation/의 설계·기준 해시·실행 로그. 최종 git diff --check PASS, 원본 src/scripts/build 설정 해시 불변 및 T0404 원문 보존 검사 PASS. 이전 phase4-evidence/REPORT.md와 로그는 당시 기록으로 보존했다.


## 2026-10-24 — Phase 5 착수 게이트 재검토 및 사용자 승인 반영

- AGENTS.md, 루트/보조 TASKS, ARCHITECTURE, CONTENT_SPEC, REQUIREMENTS, TEST_PLAN, PROGRESS와 Phase 4 gate-separation/DESIGN.md·실제 validator/selector/RootLayout/build 설정 및 Git 상태를 확인했다. 기존 미커밋 변경을 보존했다.
- 사용자 승인은 구현 착수와 배포 검증 게이트의 분리에만 적용했다. 루트 TASKS에 G-P5-START와 전후 비교·P0 명시적 예외·작업 범위·export 검증 시점을 정의하고 docs/TASKS의 현재 잔여 작업을 동기화했다. 과거 설계/PROGRESS 기록은 당시 상태로 보존했다.
- T0404 본문/수용 기준·미체크 및 Phase 4 build 완료 게이트를 유지했다. 실제 export 성공은 미확인으로 T0404 BLOCKED·Phase 4 3/4 유지. Phase 5 T0501~T0506의 원래 수용 기준과 QA10/E04·Phase 7/8 검증도 유지했다.
- G-P5-START READY: Phase 3 5/5·A01 디자인/독립 상세 및 A02 계약/빈 상태 정책 승인, 이번 dev 서버 실행·lint/typecheck·단위/기본 smoke 통과를 근거로 콘텐츠 비의존 UI 착수 가능으로 판정했다. 실제 콘텐츠 연결은 해당 T0203/T0205 자료/게시 승인에 계속 의존한다. 사용자 지시대로 Phase 5는 TODO 0/6·미착수이며 UI 구현을 시작하지 않았다.
- 재검증: npm run typecheck exit0, npm test exit0(10/10), CI=1 npm run test:e2e exit0(새 dev 서버, desktop1440×900/mobile390×844 2/2). CI=1은 기존 서버 재사용 방지이며 콘텐츠 모드가 아니다. npm run lint 최초 병렬 실행은 Playwright 결과 폴더 갱신과 겹쳐 test-results ENOENT/exit2; smoke 종료 후 단독 재실행 exit0. 코드 변경 없이 해결했다.
- npm run build exit1: strict preflight CONTENT_GATE_BLOCKED, 승인 profile 및 experiences/projects/skills 필수 누락4개. 예상한 정책 차단 확인이며 export 성공이 아니다. 직접 next build는 이번 재실행하지 않았고 이전 prerender 차단 증거를 보존했다.
- 실제 필수 콘텐츠 승인 후 strict build로 T0404를 재판정하고, 상세/정적 경로 구현 후 Phase 5 관련 완료 검증에서 export·직접 경로·unknown404·산출물 공개정보를 검사한다. QA10/E04와 Phase 7/8 배포 전/실호스트 검증도 필수다. 실제 자료/전체 명세·게시 승인, 호스팅/도메인·배포·선택 고급 효과 등은 미해결이다. 게이트 분리 자체의 재승인은 필요 없다.
- 변경 범위: TASKS.md, docs/TASKS.md, docs/PROGRESS.md만. production guard/validator/build 명령·콘텐츠·앱/테스트 코드는 불변. 미승인 콘텐츠 생성/공개, 별도 임시 테스트 앱/fixture probe, Phase 5 구현·커밋/푸시/배포는 수행하지 않았다.
- 문서 검증 PASS: 수정 전 기준과 전체 태스크 본문/수용 기준/체크박스 완전 일치, src/scripts/tests·설정/package·AGENTS 및 읽기 대상 설계/콘텐츠/요구사항/테스트계획 SHA-256 불변. 변경 Markdown3개 UTF-8/끝 newline/로컬 링크 유효, Phase 5 TODO 0/6·별도 게이트 존재 확인. git diff --check PASS.


## 2026-10-24 — Phase 5 메인·독립 프로젝트 상세 UI 구현 및 검증

- AGENTS·루트/보조 TASKS·PROGRESS·DESIGN_SPEC·ARCHITECTURE·COMPONENT_SPEC·CONTENT_SPEC·REQUIREMENTS·TEST_PLAN, 실제 코드/Git 상태와 설치 Next16.4.3의 dynamic-routes/generateStaticParams/static-exports 가이드를 확인했다. 기존 미커밋 변경을 보존했다. portfolio-frame·visual-validation 스킬과 Sites의 로컬 전용 절차를 적용했고 신규 사이트 등록/게시 없이 기존 checkout만 사용했다.
- G-P5-START 및 이번 요청 범위에서 T0501→T0506 모두 처리했다. Header 6앵커/메뉴·Hero→About→Experience→Projects→Skills→Contact, 기존 공통 카드·기술/경력/연락 구조, 독립 상세8블록/목차·metadata/params를 구현했다. 기존 토큰·Server Component를 사용했고 신규 Client·라이브러리·고급 모션/게임 없음.
- 태스크 판정: T0501 키보드/마우스 내비게이션 수용 기준 충족으로 DONE. T0502~06은 콘텐츠 비의존 UI 구현·합성 렌더 검증은 수행했으나 실제 카피/경력/프로젝트 근거·기술 활용·연락/링크·게시 승인/실제 상세 검증이 남아 BLOCKED. 원문/수용 기준은 보존했고 Phase 5는1/6 DONE·5개 BLOCKED다.
- 기존 콘텐츠·validator·selectors·build/preflight/production guard 불변. 실제 미입력은 빈 DTO로, review/pending·withheld/private는 공개 DTO 유입 시 거부하는 기존 경계로 처리한다. 내부 사유/값을 UI로 넘기지 않는다. 승인 DTO만 렌더하고 빈 상태 설명은 기존 development+LOCAL_CONTENT_PREVIEW=1에서만 표시한다. 미승인 실적/연락처 생성 없음. tests/support의 합성 데이터는 Node 테스트 프로세스 static markup 및 브라우저 setContent에서만 사용, 실제 앱/route/src/content·배포 산출물에 공급하지 않았다.
- 최종 검증: npm run lint exit0·typecheck exit0·npm test11/11·CI=1 LOCAL_CONTENT_PREVIEW=1 npm run test:e2e14/14. 대표/경계9폭320~1440 overflow0·home heading/landmark/순서·기본 키보드/skip-link/메뉴/앵커·JS off/reduce, 홈 console/pageerror/requestfailed0. computed 주 섹션 text/background 대비15.49:1 이상. 합성1/3카드·긴 제목/기술명·기간 정밀도·담당3상태·검증 실시/미실시·목차·mobile/tablet/desktop 정적 렌더 검사. PNG를 직접 열어 확인했다. 전체 상태 대비/접근성 적합 판정은 아니다.
- 최초 lint는 breadcrumb raw a2개로 실패해 Next Link로 수정. 최초 E2E8 PASS/4 FAIL은 테스트 Node의 Next subpath 해석 오류 및 실제 빈 params500/기대404 차이였다. 테스트 resolver와 합성 설명을 수정하고 실제500 차단을 명시적으로 검사했다. production 정책은 변경하지 않았다. Playwright MCP는 profile 점유 오류로 실패해 기존 CLI/Chrome channel로 대체했다.
- npm run build exit1: strict preflight 필수 승인 profile/experiences/projects/skills 누락4개. 직접 npx next build exit1: compile/type PASS 후 page-data에서 empty generateStaticParams/output:export 제약. dev 미승인 상세 요청도500이며 실제404/export 성공이 아니다. 가짜 slug/production 우회/저장소 밖 임시 앱 없음. T0404·T0203/T0205·G-RELEASE BLOCKED 유지.
- 수정/생성 파일·명령 로그·환경·증거·제한은 docs/phase5-evidence/REPORT.md, 화면 검증은 docs/visual-validation/2026-10-24-phase5/REPORT.md에 기록했다. TASKS와 docs/TASKS에 실제 자료·승인·상세 export/404·QA10/E04·배포 검사 잔여 의존성을 동기화했다. 실제 콘텐츠·200% 확대/보조공학/다른 엔진·전체 대비·이미지/metrics 화면/성능은 미검증이다. Phase 6 공식 착수는 의존 P0 해소/별도 승인 전 불가이며 자동 시작하지 않았다. commit/push/배포 없음.
- 최종 문서/불변 검사 PASS: python3 docs/phase5-evidence/verify.py, 기존 태스크 본문·수용 기준 보존/T0501만 체크 변경, 콘텐츠/검증기/selector/스크립트/package/config 해시 불변·RootLayout strict guard 보존·src에 테스트 fixture import/marker 없음, Markdown UTF-8/newline/링크 검사. 최초 검사기의 숨은 바이너리 파일 UTF-8 읽기 오류는 텍스트 소스 확장자로 한정해 수정 후 재통과했다. git diff --check PASS.


## 2026-10-24 — Phase 5 상세500 기술 재검토 및 Phase 6 착수 게이트 정의

- 지정 AGENTS/TASKS/PROGRESS/ARCHITECTURE/CONTENT_SPEC/TEST_PLAN/Phase 5 REPORT와 실제 route/공통 UI·validator/selector·Git 상태를 확인했다. 기존 변경을 보존하고 src·scripts·설정/package의 수정 전 해시를 technical-review/baseline.json에 저장했다. 설치 Next 가이드/실제 static-paths 코드도 대조했다.
- 500 원인 확인: generateStaticParams가 승인0개로[] 반환, Next16.4.3 build/static-paths/app.js:457~458은 export+빈 배열을 예외 처리한다. dev worker도 같은 함수를 호출해 page/metadata notFound보다 먼저500 발생. 실제 HTTP desktop/mobile 모두500·상세 heading0·empty params 오류 확인. 실제 route 함수를 테스트 프로세스에서 직접 호출하면 missing/잘못된 slug3종의 page/metadata 모두404 신호(6건)를 냈다. 함수404는 HTTP404 성공이 아니다.
- 앱에서 지원된 정책 보존 수정은 확인하지 못했다. 설정/라우트/버전 변경·sentinel slug·fixture 공급·콘텐츠 게이트 우회 없이 앱 코드를 유지했다. 대안/정책 영향은 docs/phase5-evidence/technical-review/REPORT.md에 비교했다. 상세500은 정상 응답이 아닌 기술 차단/P5-R01로 유지한다.
- 테스트 보완: 실제 상세404를 기대하도록 변경해500을 성공으로 집계하지 않음. 실제 HTTP/렌더 여부 JSON·attachment 추가, desktop 전용 검사의 mobile 빈 실행을 명시적 skip 처리. 실제 빈 route 함수/metadata notFound·slug6종 거부 회귀 추가. helper는 테스트 프로세스에만 사용하며 앱/실제 콘텐츠 변경 없음.
- 검증: lint/typecheck exit0, 단위13/13 PASS. Playwright 전체 exit1·10 PASS/2 FAIL/2 SKIP: FAIL은 desktop/mobile 상세 기대404·실제500. 나머지 메인/공통·테스트 격리 UI·기본 접근성/대표9폭·JS off/reduce 검사는 통과했다. 테스트 상세 static 렌더가 실제 승인 상세 URL200을 증명하지 않는 한계를 명시했다. visual-validation 스킬과 기존 CLI/Chrome 경로로 검사했고 이번 MCP 호출 없음. 모바일 홈 PNG를 직접 열어 기존 프레임에 대조했다.
- strict npm build는 필수 승인 profile/experiences/projects/skills 누락4개로 exit1. 직접 next build는 compile/type 통과 후 빈 params export 제약으로 exit1. production guard 실행보다 먼저 차단됐으며 guard/preflight/validator/공개 정책을 변경하지 않았다. export 성공/실제404·상세 렌더 성공으로 기록하지 않았다.
- 루트 TASKS에 G-P6-START를 범위별로 정의했다. 메인/공통·격리 컴포넌트의 승인된 효과/상태·반응형·reduce 기반은 기술적으로 부분 READY. 실제 상세 HTTP/route 전환·production 측정 의존 범위는 BLOCKED. 이번은 검토·정의만이며 새 P0 예외 실제 적용·Phase 6 구현은 하지 않았다. 다음 실행 요청에서 준비된 범위를 명시할 수 있다. 기존 P0·태스크 본문/수용 기준·공통 DONE·QA10/E04·콘텐츠/배포 게이트는 유지했다.
- Phase 5 T0501 DONE·T0502~06 BLOCKED(1/6), T0404·T0203/T0205·G-RELEASE 유지. 실자료 Phase 7 이후 입력 계획을 기록하되 전체 품질/배포 완료 전 실제 자료 승인·연결·export/산출물 검증 조건은 면제하지 않았다. docs/TASKS에 잔여 작업 동기화.
- 변경 파일: tests/e2e/phase5.spec.ts, tests/content.test.ts, tests/support/tsx-hooks.mjs, 신규 tests/route.test.ts·tests/support/check-empty-route.ts, TASKS.md·docs/TASKS.md·본 기록, technical-review/증거와 visual-validation 보고서. 실제 경력/프로젝트 생성·공개·임시 앱·Phase 6·commit/push/배포 없음.
- 최종 검증 PASS: python3 docs/phase5-evidence/technical-review/verify.py로 모든 src/scripts·package/config·정책 문서 해시 불변, 전체 태스크 본문/수용 기준/체크박스 불변, Markdown UTF-8/끝 newline/로컬 링크와 HTTP404 assertion/xfail 미사용 확인. git diff --check PASS. 전체 브라우저 검증 결과는 여전히2 FAIL이며 문서 검증 PASS와 구분한다.

## 2026-10-24 — Phase 6 콘텐츠 비의존 부분 착수 승인·범위 확정

- 사용자 결정과 AGENTS.md·루트/보조 TASKS·PROGRESS·DESIGN_SPEC·ARCHITECTURE·COMPONENT_SPEC·TEST_PLAN·phase5-evidence/technical-review/REPORT.md, 실제 파일 구조/Git 상태·상세 route/Next 설정/E2E assertion을 대조했다. 기존 미커밋 변경은 보존했다.
- 루트 TASKS의 G-P6-START를 검토 단계에서 승인된 부분 READY로 갱신하고 태스크별 의존성·허용/차단 범위를 작성했다. T0601~T0604의 메인/공통·기존 테스트 격리 UI에 한해 모션/상태·반응형·키보드/접근성·reduced-motion 작업의 P0 착수 예외를 반영했다. T0605 고급 효과는 이번 미승인이다.
- Phase 5 원래 본문·수용 기준/완료 게이트 및 T0501 DONE·T0502~T0506 BLOCKED(1/6), T0203/T0205·T0404·G-RELEASE BLOCKED를 유지했다. 상세 라우팅·정적 Export와 실제 콘텐츠 의존 검증은 부분 승인에서 제외했다. 허위 콘텐츠/slug·production 우회·Export 정책/Next 버전 변경·미승인 라이브러리·실패 은폐 금지도 명시했다.
- P5-R01 상세 HTTP 결함 BLOCKED 및 desktop/mobile 기대404·실제500 테스트 2건 FAIL을 계속 추적한다. 최신 실제 실행은 기술 재검토 보고서의 E2E exit1·10 PASS/2 FAIL/2 SKIP이며 이번 재실행 결과가 아니다. 기존 2 SKIP은 desktop 전용 검사의 모바일 중복 제외로 상세 실패와 무관하다.
- 실제 필수 콘텐츠 정리·관련 승인·연결 후 strict build로 T0404와 실제 승인 상세200/metadata·직접 새로고침·unknown404·params/export·산출물 공개정보를 재검증하는 시점을 명시했다. 실자료 Phase 7 이후 입력 계획도 Phase 7 전체 완료·배포 전 QA10/E04 및 실호스트 검증을 면제하지 않는다.
- 변경 파일은 TASKS.md·docs/TASKS.md·docs/PROGRESS.md뿐이다. 이번 완료물은 승인 반영·의존성 분석·게이트 문서화다. Phase 6 TODO 0/5·구현 미착수 유지. 앱/테스트/설정/패키지 변경·설치·브라우저 검증·build/lint/typecheck/E2E 재실행·commit/push/배포 없음(문서만 변경하는 요청 범위).
- 문서 검증 결과: 수정 전 사본과 Phase 5/6 태스크 본문·수용 기준·체크박스 완전 일치 PASS, 변경 Markdown 3개의 UTF-8/끝 newline/로컬 링크 PASS, Phase 5 1/6·Phase 6 TODO 0/5·알려진 실패/부분 게이트 상태 일관성 PASS. Python3 표준 라이브러리로 검사했다. 최초 `python` 실행은 명령 부재(exit127)로 미실행되어 `python3`로 실행·검증을 완료했다.


## 2026-10-25 — Phase 6 승인 UI 실제 구현·검증

- AGENTS·TASKS·PROGRESS·DESIGN_SPEC·ARCHITECTURE·COMPONENT_SPEC·TEST_PLAN·실제 코드/Git 상태와 설치 Next use-client/Server-Client 가이드를 대조했다. portfolio-motion-skill·visual-validation 및 Sites 로컬 전용 절차 적용, 기존 변경 보존. 사이트 등록/게시·설치/의존성 변경 없음.
- T0601~T0604 승인 UI 구현 완료: 메인에 HomeEnhancement 하나 추가, Hero 240ms/모바일200ms·표제/카드15% 진입320ms/모바일240ms, 명세 easing·1회·동시4개 제한. 본문 기본 visible, opacity 숨김·smooth scroll 없음. IO 기반 활성 nav, hover/focus/active·native 메뉴 Escape/링크 선택 포커스·breakpoint 포커스 보존, 텍스트 wrap/flex 대응, reduce/IO 미지원·예외/JS off fallback·cleanup 구현.
- 실제 lint/typecheck exit0·단위13/13 PASS. 최종 전체 Playwright exit1·22 PASS/2 FAIL/2 SKIP, 신규 Phase 6 12건 PASS. 기존 P5-R01 desktop/mobile 기대404·실제500 두 실패와 기존 중복 검사2 SKIP은 그대로 유지. 초기 신규 테스트의 정렬/outline 대비 대상 오류를 바로잡아 재실행했고 초기 로그도 보존했다.
- Chrome 실제 브라우저에서320~1440의12폭 overflow0, 390/768/1440 PNG 직접 확인·기존 모바일 PNG 대조, heading/landmark·skip-link·키보드/touch·메뉴/폭 전환 focus·기본/active CTA 대비·outline 대비, 기존 긴 문자열/격리 카드, reduce/IO undefined/constructor 예외/JS off와 빠른 왕복·visibilitychange 합성 이벤트를 검사했다. root 글자200% 재흐름도 PASS. 전체 상태 대비/보조공학/실제 zoom·실기기·타 엔진·production 성능은 완료로 주장하지 않았다.
- npm build exit1: strict preflight 승인 profile/experiences/projects/skills 미입력4개. production gate/export 정책과 Next 버전·실제 콘텐츠·상세 라우팅을 변경하지 않았다. 보호 파일 SHA 및 기존 phase5.spec.ts 바이트 동일성 PASS. git diff --check PASS. Playwright MCP profile 점유 오류는 CLI/Chrome으로 대체, Codex preview open은 queued로 표시 완료 미확인.
- T0601~04 승인 범위는 구현·검증 완료지만 원래 전체 태스크는 실제 콘텐츠/상세/production 의존 검증이 남아 BLOCKED·0/5 유지. T0605 TODO·미승인/미구현, T0203/T0205·T0404·T0502~06·G-RELEASE 상태 유지. Phase 7 실행 안 함. commit/push/배포 없음.
- 변경: src/components/enhancements/HomeEnhancement.tsx·src/app/page.tsx·globals.css·tests/e2e/phase6.spec.ts·TASKS.md·docs/TASKS.md·docs/PROGRESS.md 및 docs/phase6-evidence/*·docs/visual-validation/2026-10-25-phase6/REPORT.md. 실제 명령/환경/제약·실패·화면은 docs/phase6-evidence/REPORT.md 참조.


## 2026-10-25 — Phase 7-A 콘텐츠 비의존 UI 검증 수행

- AGENTS·TASKS·PROGRESS·TEST_PLAN·DESIGN_SPEC·ARCHITECTURE·COMPONENT_SPEC와 현재 코드/Git 상태/Next 로컬 가이드를 대조했다. visual-validation 스킬 적용. 기존 미커밋 변경 보존, 앱/콘텐츠/패키지/production gate/상세/export 정책 변경 없음.
- 신규 phase7 E2E12검사(6시나리오×2 viewport 프로젝트)를 추가했다. heading/landmark/ARIA·Tab/Shift+Tab·상태별 computed 대비/44px·320~1920 14폭·noJS/observe 예외·dev 로딩/metadata·프로세스 전용 긴3카드4폭을 실제 실행했다. 기존 Phase5/6 테스트·fixture를 재사용했고 새 콘텐츠/가짜 slug는 추가하지 않았다.
- phase6 증거 디렉터리 env override와 모션 테스트 조건을 보정했다. Hero 종료 대기·표제 명시적 진입 및 Skills 재생횟수/관측된 section-reveal 중복0으로 실제 1회 동작을 검사한다. 미방문 표제의 첫 등장을 반복으로 오인하던 전체 이벤트합 비교를 고쳤다. 초기 신규 preview/keyboard modality/native 하단 clamp/visible 글자영역 검사 오류도 보정하고 모든 초기 실패 로그를 보존했다. 앱 UI 코드는 변경하지 않았다.
- 최종 lint/typecheck exit0, 단위13 PASS. 기본 서버 전체 Playwright **34 PASS/2 FAIL/2 SKIP(exit1)**. 실패는 P5-R01 desktop/mobile 기대404·실제500이며 원본 테스트 파일 바이트를 보존했다. SKIP2는 기존 모바일 중복 제외다. 서버를 preview=1로 재시작한 별도 Phase6/7 제한 실행은24 PASS(exit0)이며 전체/상세 성공으로 해석하지 않았다.
- 설치 Chrome155/Chromium에서 기본·preview14폭 overflow0·시각적 clipping 없음·긴 카드320/768 1열/1024/1920 2열·네비/메뉴/active·focus/Escape/touch·reduce/IO 미지원/constructor/observe예외/noJS를 검사했다. PNG를 도구로 직접 열어320/390/768/1440/1920 기본·390 메뉴focus·320 긴카드·preview390/1440을 육안 검토하고 Phase6 모바일 PNG와 비교했다. 자동 조작/DOM 검사와 수동 이미지 판독을 구분했다.
- Firefox/WebKit 실제 launch는 실행 파일 부재로 실패·미검증. Playwright MCP는 profile 점유 오류로 CLI 대체. 설치/프로필 초기화 없음. VoiceOver/실제200%zoom/실기기·production 성능은 미검증으로 기록했다.
- 개발 script18개 로컬 gzip 합856339bytes·자체 enhancement gzip2612bytes, 초기800ms non-recent-input layout-shift0, 홈 font/img요청0·console/pageerror/request실패0, title/lang/noindex/canonical부재를 관측했다. React 렌더 프로파일·production 번들 예산/Lighthouse/최종 SEO 달성은 주장하지 않았다. strict npm build는 승인 필수 콘텐츠4항목 부재로 preflight BLOCKED(exit1).
- 루트TASKS·docs/TASKS에 범위별 판정을 추가했다. T0701~05 기존 본문·수용 기준·체크박스/전체0/5와 콘텐츠/상세/export/배포 게이트 유지. Phase8 미착수, commit/push/배포 없음. 증거와 세부 한계는 [Phase7-A 보고서](phase7-evidence/REPORT.md), 시각 기록은 [검수 보고서](visual-validation/2026-10-25-phase7-a/REPORT.md)에 저장했다.

## 2026-10-25 — 실제 콘텐츠 수령·공개 승인 및 Experience/Skills 부분 연결

- 사용자 제공 Experience·Skills·FIVLO/Deokhugam/Findex를 사실/근거(사용자 진술)/미확인으로 정리했다. 사용자 답변 “제공한 문구·프로젝트명·GitHub 링크 공개 승인”과 측정 자료 “없어”를 [승인 기록](content-intake/2026-10-25/approval.json)에 남겼다. 독립 사실 감사와 공개 승인을 구분했다.
- 승인 문구로 Experience1·Skills5분류를 src/content에 연결하고 버전·필드 승인/근거 경로·정확한 DTO SHA receipt를 부여했다. 프로젝트 기반 경험을 회사 재직으로 추정하지 않았고 미공개 프로젝트 참조/가짜 slug는 넣지 않았다. profile·projects는 원래 비어 있으며 gate/type/validator/상세/export 정책을 변경하지 않았다.
- 세 프로젝트의 기간/팀/직무/구현·Deokhugam 원인/수정 사용자 진술을 [콘텐츠 장부](content-intake/2026-10-25/CONTENT.md)에 보관했다. 수치47초→3.2초는 근거 미확보로 공개 성과에서 보류했다. FIVLO/Deokhugam GitHub 공개 페이지 조회, Findex 제공URL 비로그인404 관측. 코드/개인 기여·성과 검증으로 확대하지 않았다.
- 테스트 수정: 실제 데이터와 별개 empty fixture의 기존4차단 검사 유지, 승인 부분 콘텐츠·미확인 숫자 비노출·남은 profile/projects 차단 검사 추가. 실제 H3 등장/남은 preview 빈 섹션 수에 맞춰 Phase7 계층 검사를 데이터 변화에 대응하도록 보강했다. 기존 P5-R01 assertion/파일 보존.
- 최종 lint/typecheck exit0·단위14 PASS. 전체 E2E34 PASS/2 FAIL/2 SKIP(exit1), 실패는 기존 상세 기대404·실제500. strict build는 이제profile/projects 부재2항목으로 exit1. 첫 회차 서버충돌/HMR 실패 로그는 보존하고 로컬 서버 단일 재시작 후 재검증했다.
- 390/1440 실제 Experience/Skills section PNG4개를 이미지 도구로 열어 검토했고 HTML/DOM 관측에서 overflow0·미확인 수치/내부 receipt 노출0을 확인했다. 기존 Chromium320~1920/키보드/대비/fallback/fixture 회귀도 재실행. 시각 검수는 [보고서](visual-validation/2026-10-25-content-intake/REPORT.md)에 기록했다. 타엔진/보조공학/실기기/preview 재실행·production 성능은 이번 완료로 주장하지 않았다.
- CONTENT_SPEC·루트TASKS·docs/TASKS를 수령/부분 승인 상태로 갱신했다. T0203/T0205·실제 상세/정적export·전체Phase7/G-RELEASE 차단과 기존 수용 기준은 유지, Phase8·commit/push/배포 없음. 현재 증거는 content-intake/2026-10-25/evidence에 저장했다.

## 2026-10-25 — Hero/About/Contact 실제 문구·이메일 연결

- 사용자가 제공한 Hero/About/Contact와 명시한 이메일을 profile 승인 receipt로 연결했다. 표기명 이유호·GitHub·leeyuho123@naver.com, 제공 문구를 유지했고 기존 CTA label/href도 유지했다. Header/Footer도 기존 profile 연동으로 실제 이름이 표시된다.
- 제공 Contact 소개 문구를 위한 optional contact.intro를 타입·런타임 allowlist·서버 컴포넌트에 함께 반영했다. 필수 연락 수단·필드별 승인/근거/digest·production gate를 유지했다. 새 수치/회사/프로젝트 사실을 만들지 않았다.
- 최종 lint/typecheck PASS·단위15 PASS, 전체 E2E34 PASS/2 FAIL/2 SKIP. 기존 상세404 기대/500 실제 실패를 유지했다. 초기 fixture가 실제 profile을 상속하던 조건 오류는 명시적 null로 보정했고 로그 보존. 타입 검사의 .next 중복 생성물4개는 원본과 byte 동일/ignored 확인 후 증거로 보존하고 중복만 제거해 재검사 PASS.
- npm build는 이제 projects: required 한 항목으로 BLOCKED. 실제 profile 콘텐츠 누락은 해소됐지만 상세 필수 정보/P5-R01·Export/전체Phase7·배포 조건은 남는다. 320/390/768/1440 실제 DOM/href/overflow0 assertion·대표 section PNG를 저장하고 모바일 화면을 직접 육안 검토했다.
- CONTENT_SPEC/COMPONENT_SPEC·TASKS·docs/TASKS 갱신. 승인/검증/초기 오류·측정 한계는 [프로필 보고서](content-intake/2026-10-25/PROFILE.md)에 기록했다. 기존 변경 보존, commit/push/Phase8/배포 없음.

## 2026-10-25 — Phase7-B FIVLO 상세 콘텐츠 준비·검증

- 기존 계약·수령/프로필 장부 및 실제 Git 변경을 확인하고 보존했다. 로컬 FIVLO 소스와 공개 원격 HEAD dbd5073 일치 확인. Job/두 Step·JPA Reader·Processor/Writer·트랜잭션 매니저·스케줄러·Redis 토큰·Flyway·Docker·테스트를 정적 조사했다. 실행/개인 기여 감사로 확대하지 않았다.
- [FIVLO 검토본 v1](content-intake/2026-10-25/FIVLO.md)에 Overview/역할/기술 과제/구현/검증/Trade-offs/회고를 기존 필드로 매핑했다. 사용자 직접 확인 사실과 코드 사실·기술 해석/새 문구 공개 pending을 분리했다. 현재 Chunk 상수와 과거 실험값을 구분했고 근거 없는 수치 성과는 공개하지 않았다. DB 불일치와 Actions 파일 미발견도 명시했다.
- 필수 역할/결정 주체·실제 회고 및 신규 문구 공개 승인 부족으로 UI 연결을 보류했다. 공개 DTO/slug·앱·모델·게이트를 변경하지 않았다. 다른 프로젝트 미공개 유지.
- lint/typecheck PASS·단위15 PASS·공개 개발 데이터 오류0/params0. build는 projects: required로 BLOCKED. 전체 Playwright34 PASS/2 FAIL/기존2 SKIP(exit1), P5-R01 기대404/실제500 유지. sandbox EPERM 초기 로그 보존 후 권한을 받아 재실행했다.
- Playwright MCP 두 폭 DOM/PNG 확인 및 이미지 육안 검토. /projects/fivlo/ 직접500·빈 params 오류 관측. 승인 연결 후 재검증은 미실행임을 분리했다. git diff --check PASS. [검증 결과와 한계](content-intake/2026-10-25/FIVLO_VALIDATION.md), [화면 기록](visual-validation/2026-10-25-fivlo/REPORT.md). 전체Phase7-B 완료·Phase8 진입·배포 없음.

## 2026-11-01 — Murmur 중심 포트폴리오 페이지 완성

사용자 요청의 Notion 프로필·연결된 Murmur 상세를 읽고 실제 프로젝트1개를 연결했다. Hero/대표 작업/About/Experience/Skills/Contact, 한국어 타이포와 저대비 격자, 모바일 헤더, 이메일 우선 연락 동선과 시스템 일러스트를 구현했다. 상세에는 역할·아키텍처·판단3개·구현·기존 검증 기록·한계·AI 개발 도구 활용·회고를 연결했다. 실제 앱 캡처가 아닌 일러스트임을 명시했다.

실제 Murmur 정적 route 생성으로 빈 params의 기존 차단을 해소했다. 사용자 제공 콘텐츠와 공개 DTO/digest/allowlist 검증은 유지했다. 노션의 다른 프로젝트를 추가하지 않았으며 기존 변경사항·자료를 보존했다.

검증: validate:content/strict build/export·lint·typecheck PASS, 단위/route15 PASS, 최종 production 정적 사이트 E2E39 PASS/중복 검사3 SKIP/0 FAIL. 실제 상세200·reload·홈 왕복·unknown404, 320~1440 상세와320~1920 홈·중단점·키보드/메뉴·reduce/JS off/observer 장애·대비 검사를 수행했다. Production에서 드러난 prefetch 취소 요청과 observer 장애를 수정하고 전체 재검증했다. 중복 생성 타입 사본은 증거로 보존 후 캐시에서 제거해 tsc를 통과시켰다.

모바일 navigation Lighthouse 홈/상세 접근성100·BestPractices100, 의도적noindex로SEO60. 별도390px/CPU4x/Slow4G trace3회 LCP 중앙값 홈1813ms/상세1692ms, CLS모두0. 실제 Provider/실기기/실사용INP 또는 Lighthouse performance 점수 달성으로 확대하지 않는다.

[전체 검증 보고서](visual-validation/2026-11-01-murmur/REPORT.md) · [콘텐츠 근거](content-intake/2026-11-01/MURMUR.md). 도메인·검색 공개·실호스트·공유용 래스터OG·공개용 앱 캡처·보조공학/교차엔진 잔여는 docs/TASKS.md에서 관리한다. 원격 배포·commit/push·패키지 설치·Murmur 코드 변경은 하지 않았다.


## 2026-11-01 — GitHub Actions CI/CD 구성

.github/workflows/ci-cd.yml 추가: main PR/push 품질 검사(lint/typecheck/단위 테스트/build/Chrome E2E), 성공한 main 실행만 production environment에서 Vercel CLI 65.9.0 pull/build/prebuilt 배포. contents:read 권한, PR 배포 secret 분리, timeout/concurrency 적용. vercel.json으로 Git 자동 배포를 비활성화하고 npm run build를 명시했다. docs/DEPLOYMENT.md에 최초 연결/secret/브랜치 보호/무료 운영/공개 검증 절차를 기록했다.

검증: lint PASS, 단위/라우트15 PASS, 타입 검사 최초 incremental 캐시 오류 후 incremental 비활성 검사 및 npm run typecheck 재실행 PASS. YAML/JSON 파싱·git diff --check PASS. 로컬 기존 3000번 서버 재사용 E2E39 PASS/3 SKIP. CI=true 실행은 기존 서버 포트 충돌로 미실행; 깨끗한 runner 자체 검증은 아님. 빌드는 콘텐츠 게이트 통과 후 기존 .next/build/chunks 2 scandir 시스템 오류(-11)로 FAIL. 기존 서버/캐시는 유지했다. E2E가 덮어쓴 이번 실행의 기존 증거 파일은 원복하고 새 생성 파일을 제거했다. 계정 secret 등록·원격 Actions·실제 Vercel 배포는 수행하지 않았다.


## 2026-11-01 — CI 정적 export E2E 대상 수정

CI 로그에서 next dev가 미승인 상세 URL에 HTTP500을 반환해 404 assertion이 실패함을 확인했다. CI/E2E_STATIC=1에서 scripts/serve-export.py로 out/과 404.html을 제공하도록 Playwright 설정을 변경했다. CI는 앞 단계 빌드 산출물을 사용하고 기존 서버 재사용을 금지한다. 404 assertion·generateStaticParams·공개 콘텐츠는 유지했다. Phase5/6 CI 증거를 test-results로 분리했다.

검증: 변경 설정 ESLint·tsc --noEmit --incremental false PASS. 기존 out/을 별도3005 포트로 제공해 desktop/mobile 미승인404 및 상세 진입·reload·홈 복귀 4개 PASS. 임시 config 제거. 전체42개/원격CI 미실행. 전체 lint는 기존 test-results 중복 디렉터리 scandir(-11), 신규 build는 기존 .next/build/chunks 2 scandir(-11)로 실패. 기존 서버/캐시 유지. 새 빌드 산출물 검증은 아님.


## 2026-11-02 — "Ink & Paper" UI 리디자인 (레퍼런스: portfolio.ysk9926.site)

레퍼런스 HTML/CSS를 정적으로 수집해 색·배경·섹션 제목·카드·경력·연락 패턴을 분석하고 docs/DESIGN_SPEC.md 10절에 결정을 기록했다. globals.css 전면 재작성(토큰·섹션 톤·pill 버튼·paper-card·sticky header), Hero 중앙 정렬, `~/path` 섹션 제목, Murmur 다크 시스템 비주얼, About 카드 그리드, 경력 accent-bar 카드, Skills 카드, Contact 터미널 링크 카드로 변경했다. 콘텐츠·섹션 순서·JS enhancement 연동 클래스는 유지했다.

검증: 사용자 승인 후 `npm ci` + Playwright Chromium 설치. typecheck/lint/unit15/build PASS. E2E 1차 39 PASS/3 SKIP, 2차 38 PASS/1 FAIL(기존 dev 404→500 문제, 변경 전 코드로도 재현)/3 SKIP. E2E가 덮어쓴 docs/visual-validation/2026-11-01-murmur 증거는 원복했고 새 스크린샷은 docs/visual-validation/2026-11-02-redesign/에 보관했다.


## 2026-11-02 — 색상 복원(포레스트 그린) + 컴포넌트별 모션

ink/블랙 팔레트를 이전 딥그린·웜페이퍼 팔레트로 복원하고, HomeEnhancement를 subtree 애니메이션 카운트 방식으로 확장해 Hero·섹션 제목·Projects·About·Experience·Tech Stack·Contact에 1회성 진입 모션과 hover 상호작용을 추가했다(DESIGN_SPEC 10.1).

검증: typecheck/lint/unit15/build PASS. E2E 전체 38 PASS / 3 SKIP / 1 FAIL(기존 dev 404→500, mobile). 1차 실행에서 Murmur 상세 링크 클릭 실패 1건(28px 이동 중 클릭 빗나감)을 확인해 이동 거리 축소·CTA 고정으로 수정, murmur+phase6 4회 반복 병렬 실행 60 PASS / 4 SKIP. 중간 프레임 캡처로 모션 렌더링, 종료 후 motion 클래스 0개 확인. 스크린샷·녹화(webm)는 docs/visual-validation/2026-11-02-redesign/.


## 2026-11-02 — CI 실패 수정: 카드 테두리 전환 타이밍

GitHub Actions(커밋 3d9862a)에서 phase6 "isolated cards" 테스트 실패: hover 180ms 후 테두리가 160ms 전환 도중 값(rgba(49,93,57,.83))이라 focus-within 값과 불일치. .paper-card의 border-color 전환을 제거해 상태 색을 즉시 바꾸고, 상승·그림자 전환만 유지했다.

검증: lint/typecheck PASS. 해당 테스트 12회 반복×2 프로젝트, 8 workers 24 PASS. 전체 E2E 38 PASS / 3 SKIP / 1 FAIL(기존 dev 서버 404→500, CI 정적 export에서는 통과하는 항목). 원격 CI 재실행은 push 이후 확인 필요.

## 2026-11-02 — 모션 다양화 (레퍼런스 런타임 관찰 기반)

heavyrain39·ysk9926을 실제 Chrome에서 열어 로드·스크롤·hover 애니메이션을 측정하고(REFERENCE_ANALYSIS §8), clip 와이프·스프링 이징·터미널 타이핑·포인터 스포트라이트·카드 하단선·칩 물결·헤더 스크롤 상태/진행선·1회성 ping/nudge·flip-up·title-rise를 추가했다(DESIGN_SPEC 10.2). 변경: globals.css 모션 블록, HomeEnhancement(헤더 data-scrolled, 카드 --px/--py).

검증: lint/typecheck/unit/build PASS. CI와 같은 정적 export 모드(로컬 Python 부재로 serve-export.py와 동일 동작의 Node 서버를 세션 임시 config로 사용) 전체 E2E 39 PASS / 3 SKIP / 0 FAIL. phase6(모션) 5회 반복 60 PASS. 녹화 중 animationstart 로그로 섹션별 새 애니메이션 재생, 종료 후 motion 클래스 0개, 헤더 data-scrolled 확인. E2E가 덮어쓴 2026-11-01-murmur 증거는 원복. 증거: docs/visual-validation/2026-11-02-motion-v2/. 원격 CI는 push 후 확인 필요.
## 2026-11-04 — Kimi K3.1 Pro 블로그 모션 재해석

Kimi 블로그를 Chrome DevTools MCP로 열어 CSS 키프레임·상태 클래스·canvas를 수집하고(REFERENCE_ANALYSIS §9), 투명도 원칙을 지키는 범위에서 제목 등장·자간 수축, 히어로 이름 문자 롤링+밑줄, 데스크톱 카드 펼침, 스크롤 버튼 빛줄기(3회), primary CTA 화살표 교체, 섹션 먹 번짐 장식을 추가했다(DESIGN_SPEC 10.3). 변경: globals.css, HomeEnhancement.tsx, PortfolioSections.tsx(ink 레이어·data-roll), ActionLink.tsx(primary 화살표).

검증: typecheck/lint/unit 15/build PASS. 로컬 dev 서버 E2E 전체 39 PASS / 3 SKIP / 0 FAIL(첫 실행에서 phase5 404→500 기존 dev 문제 1건과 phase7:54 병렬 부하 타임아웃 1건 발생, 단독 실행 11.3s PASS·변경 전 10.5s, 재실행 전체 PASS). CTA 수정 후 phase6+murmur 2회 반복 30 PASS / 2 SKIP. 브라우저 확인: animationstart 로그로 char-roll·underline-draw·hint-shine·make-room·heading-emerge·cards-spread·ink-enter/leave 재생, 롤링 중간 프레임 캡처, 종료 후 롤링 레이어 제거, 접근성 트리 이름 "이유호" 유지, CTA hover 최종 transform 0, 500px 폭 가로 넘침 없음. E2E가 덮어쓴 기존 증거 파일은 원복. 증거: docs/visual-validation/2026-11-04-kimi-motion/.
미검증: CI 정적 export 모드 E2E(로컬 Python 부재), 카드 펼침 중간 프레임 캡처(일시정지 시점 맞추지 못해 이벤트 로그로만 확인), Safari/Firefox의 SVG 마스크 렌더링.

## 2026-11-04 — 스크롤 반복 재생 + 전체화면 인트로 커버

진입 모션을 "완전히 벗어났다 다시 들어오면 재생"으로 바꾸고, Kimi 히어로처럼 첫 화면을 SVG 시스템 맵 + 이름 커버로 만들어 스크롤 시 고정·확대·소멸하며 포트폴리오가 위로 올라오게 했다(DESIGN_SPEC 10.4). 변경: HomeEnhancement(반복 IO, 커버 진행률·헤더 상태), IntroCover.tsx 신규, page.tsx, globals.css, phase6 모션 테스트 계약 변경, intro.spec.ts 신규.

검증: typecheck/lint/unit 15/build PASS. 브라우저(1280×800): 스크롤 0/0.25/0.5/0.75/1 화면에서 `--cover-p` 0/.33/.67/1/1, 커버 top 0 고정, 히어로 top 801→601→401→201→1, 헤더 투명→복귀. 이벤트 로그로 Skills 제목 1회 재생→머무는 동안 추가 없음→이탈 후 재진입 시 2회, 맨 위 복귀 시 커버 진입 모션 재생 확인. 390×844 모바일 가로 넘침 0. E2E 전체(workers 2) 43 PASS / 3 SKIP / 0 FAIL, 이후 CSS 수정 뒤 intro+phase6+murmur 2회 반복 38 PASS / 2 SKIP. 기본 병렬 워커 실행에서는 다중 뷰포트 테스트 2건(phase6 responsive, phase7 320–1920)이 dev 서버 부하로 30s 타임아웃 — 단독 실행 9.3s(변경 전 8.0s)·13.3s로 PASS. E2E가 덮어쓴 기존 증거는 원복. 증거: docs/visual-validation/2026-11-04-intro-cover/.
미검증: CI 정적 export 모드, Safari·Firefox(sticky·background-clip:text), 실기기 iOS 주소창 높이 변화.

## 2026-11-18 — Open Source 섹션(ECC 기여 4건) + Hero 성과 배지

ECC(`affaan-m/ECC`) 기여를 정적 콘텐츠로 추가했다. PR 4건(#3926·#3921·#3920·#3919)은 GitHub에서 MERGED·base main·작성자 yuhoyuho를 확인했고, 변경 파일과 본문을 공개 문구와 대조했다([입력 기록](content-intake/2026-11-18/ECC.md)). 변경: 콘텐츠 계약(types·schema·validate·public-selectors)에 `contributions` 추가, `src/content/contributions.ts`(receipt digest 생성), `OpenSource` 섹션과 `ContributionCard`, Hero 배지, 헤더/모바일 메뉴 항목, `ActionLink` 새 탭 ↗, globals.css, 단위 테스트 3건, E2E 계약 갱신(섹션 7·h2 6·메뉴 순서·intro 섹션 수), 신규 `open-source.spec.ts`(4 테스트), render-fixture 합성 기여.

검증:
- typecheck·lint PASS(최초 lint 1건 `no-html-link-for-pages` → 섹션 id 상수 공유로 해결). unit 18/18 PASS. `validate:content` PASS.
- `npm run build`: 1회차는 정적 생성 완료 후 Next CLI 보안 권고(SecurityFatalError)로 exit 1, 재실행 exit 0(콘텐츠 게이트·TypeScript·정적 생성 4/4). `out/index.html`에 `#open-source` 포함.
- E2E(Chrome, workers 2), 정적 export(`out/`, 세션 임시 Node 서버 3200): 50 PASS / 4 SKIP / 0 FAIL. 이 중 `127.0.0.1:3000`을 직접 쓰는 2개 테스트(intro:31, phase5:59 × 2 프로젝트)는 3000을 다른 로컬 앱이 점유해 URL만 3200으로 바꾼 임시 사본으로 실행해 PASS.
- 같은 E2E를 dev 서버(3100)로 돌리면 phase7 접근성·로딩 테스트 4건이 Next dev 오버레이(보안 권고 대화상자·geist 폰트) 때문에 실패하며, 이번 변경과는 무관하다. intro:4의 섹션 수 6 단정은 이 실행에서 발견해 7로 갱신했다.
- 브라우저 직접 확인(1440·768·390): 배치·줄바꿈·sticky 요약·메뉴 공간·앵커 이동·포커스 링·모션 재생/정리·콘솔 0건. 발견한 3건(↗ 단독 줄바꿈, h4 굵기, 데스크톱 좌측 빈 공간)은 수정 후 재확인. 보고서·스크린샷: docs/visual-validation/2026-11-18-open-source/.
- E2E가 덮어쓴 `2026-11-01-murmur` 증거 6개는 원복했다. phase5/6/7 증거는 scratchpad로 우회해 기존 파일(미추적 `docs/phase5-evidence/detail-http-*.json` 포함)을 건드리지 않았다.

미검증: 원격 CI·Vercel 배포, Safari·Firefox·실기기, 외부 GitHub 링크를 실제 새 탭으로 여는 동작(href·target만 검사).

## 2026-11-18 — 스타트업 백엔드 디자인 레퍼런스 조사

사용자 지정 ego-browser로 현재 로컬 화면·코드·Git 상태와 공개 사이트 8곳을 조사했다. Paco / Resend / Inngest / Upstash / Mitchell Hashimoto를 추천 후보로 선정하고, Lee Rob / Brandur / Convex는 보조 후보 또는 낮은 우선순위로 분리했다. 관찰과 판단은 REFERENCE_ANALYSIS §10, 미구현 디자인 제안은 DESIGN_SPEC §11, 남은 구현 항목은 TASKS에 기록했다.

실제 확인: 데스크톱 1440×900, 주요 후보 4곳과 로컬 모바일 390×844 스크린샷·DOM·계산 스타일 수집. Paco 링크 hover/Tab focus, Resend Java SDK 탭의 선택·코드 교체를 확인했다. 스크린샷을 직접 열어 초기 모션 프레임을 발견한 뒤 주요 데스크톱 캡처는 안정 상태로 다시 저장했다. 증거: `docs/reference-evidence/2026-11-18-backend-clean/`의 PNG·JSON. 브라우저 작업 후 임시 TaskSpace를 종료했다.

제한: 이번 세션에는 REA/Playwright MCP가 등록되어 있지 않아 ego-browser로 관찰했고, 번들 분석·전체 상호작용·전체 애니메이션 시간선·다중 브라우저·실기기는 검증하지 않았다. 앱 소스·콘텐츠·패키지·기존 미추적 phase5 증거는 변경하지 않았다. 앱 구현이 없는 조사 작업이므로 빌드·테스트는 실행하지 않았다.

## 2026-11-18 — Backend Clean 재구성 + StayGate 추가

[계획](REDESIGN_IMPLEMENTATION_PLAN.md)의 R1–R9를 구현했다(DESIGN_SPEC §12).

- R1 테스트 위생: 하드코딩 `127.0.0.1:3000` 2곳 → baseURL, Murmur 증거 경로 `MURMUR_EVIDENCE_DIR`.
- R2 콘텐츠: StayGate 레코드 추가(비공개 `yuhoyuho/vacatio` main `c6b8521`의 PLAN·ADR·실험 리포트 02·테스트로 확인, [입력 기록](content-intake/2026-11-18/STAYGATE.md)), 카드 selector에 문제·설계 판단·검증 근거 파생, 내부 앵커 허용 목록에서 `skills` 제거. Hero CTA 라벨 변경(“프로젝트 보기”/“연락하기”, receipt 재생성).
- R3 실행 흐름: `flows.ts` + `ProjectFlow`. Murmur는 비공개 저장소 dev `3f14637`과 코드 대조([기록](content-intake/2026-11-18/MURMUR_FLOW.md)), 공개 문구 인용을 단위 테스트로 대조(문구 변경 시 실패하는 것 1회 확인).
- R4–R8 화면: IntroCover·MurmurVisual 삭제, 라이트·다크 토큰과 ThemeToggle, Hero 통합, 섹션 6개·메뉴 4개, About+Stack, 모션 축소, HomeEnhancement 277→약 160줄, globals.css 655→약 330줄, 상세 페이지 토큰화.
- 계획과 다른 점: R4–R8은 CSS·컴포넌트가 맞물려 한 번에 구현하고 단계별 완료 조건을 마지막에 함께 확인했다.

검증:
- typecheck·lint PASS, unit 21/21, `validate:content` PASS, `npm run build` 1회차 Next 보안 권고로 exit 1 → 재실행 exit 0(기존과 같은 동작, 업그레이드하지 않음). 정적 경로 `/`, `/projects/staygate/`, `/projects/murmur/`.
- E2E(Chrome, workers 2, 정적 export·세션 임시 Node 서버 3200, 증거는 scratchpad로): **62 PASS / 4 SKIP / 0 FAIL**. 신규 `hero.spec`(첫 화면 위치·정렬·근거 링크·페이지 끝 메뉴 상태·reduce/no-JS), `theme.spec`(OS·전환·유지·첫 페인트·저장소 차단·no-JS), 대비·터치 대상 테스트를 라이트·다크 각각 실행.
- 화면 검증: [보고서](visual-validation/2026-11-18-backend-clean/REPORT.md). 발견 4건(V1–V4)을 수정 후 재확인, 콘솔 0건.
- 추적 중인 기존 증거(`docs/phase*-evidence`, `docs/visual-validation/2026-11-01-murmur` 등)와 미추적 `docs/phase5-evidence/detail-http-*.json`은 변경하지 않았다.

미검증: Safari·Firefox·실기기, 원격 CI·Vercel 배포, StayGate·Murmur 저장소 테스트 재실행(코드·문서 읽기만 함).

### 2026-11-18 — 커밋·push와 원격 CI

- `67bc4fd`(레퍼런스 조사 기록), `6155a8a`(재구성 구현)를 main에 push. 첫 GitHub Actions 실행 [44249648589](https://github.com/yuhoyuho/portpolio/actions/runs/44249648589)은 Quality checks 실패(58 PASS / 4 FAIL, phase7 대비·터치 대상), 배포는 건너뜀.
  - 원인 1: Linux CI 대체 폰트에서 Open Source 저장소 제목 링크가 42px(로컬 Windows 44px). 인라인 padding .5em → .7em.
  - 원인 2: 상태 표본 루프가 테마 버튼까지 눌러 light 실행이 다크 색으로 측정됨. 루프에서 버튼 제외(theme.spec이 크기·동작 검사).
- 수정 `3b93a3c` push 후 실행 [44250471635](https://github.com/yuhoyuho/portpolio/actions/runs/44250471635): **Quality checks 성공(정적 export E2E 포함), Deploy production 성공.**
- 미검증: 배포된 production 화면의 직접 확인(브라우저로 열어 보지 않음).

## 2026-11-21 — 프로젝트 카드 “자세히 보기” 접기

요청: 배포 사이트의 프로젝트별 설명이 길어 카드에는 2~3줄 요약만 두고 나머지는 “자세히 보기”로 펼치기. 결정: 성과 한 줄은 접힌 상태에도 노출, 실행 흐름 도식은 접힌 영역 안(계획 추천안, 사용자 진행 승인).

- `ProjectCard.tsx`: 헤더에 `outcomeSummary` 한 줄 추가, `.project-body`(4행 + ProjectFlow)를 네이티브 `<details class="project-more">`로 감쌈. summary는 `action action-secondary` 스타일, “자세히 보기 ↓” / “접기 ↑”(화살표는 CSS `::before`, aria-hidden), sr-only로 프로젝트명 포함.
- `globals.css`: `.project-outcome`, `.project-more*` 규칙 추가. 회전 transform 화살표는 작은 크기에서 어색하게 보여 문자 교체로 바꿨다.
- 콘텐츠(`src/content/projects.ts`)와 승인 receipt는 변경하지 않았다. StayGate 요약은 1440px에서 2줄, 390px에서 5줄이다.
- 테스트: 신규 `tests/e2e/project-disclosure.spec.ts`(기본 닫힘, 클릭·Enter로 펼침/닫힘, no-JS, 44px, 접근 이름). 기존 hero·open-source·phase5·phase6·phase7 스펙의 범위 없는 `summary`/`details` 선택자가 카드 details까지 잡아 strict mode로 실패해 `.mobile-nav`로 한정했다.

검증(로컬):
- lint·typecheck PASS, unit 21/21, `npm run build` PASS(1회차는 기존과 같은 Next 보안 권고로 exit 1, 재실행 exit 0, 업그레이드하지 않음).
- E2E(Chrome, `CI=true` 정적 export, 증거 경로는 모두 `test-results/`): **68 PASS / 4 SKIP / 0 FAIL**.
- 화면: 1440 라이트·390 다크에서 카드 닫힘/열림과 토글 버튼을 캡처해 직접 확인.
- 첫 E2E 실행이 기본 경로로 `docs/phase*-evidence`, `docs/visual-validation`을 덮어써 HEAD로 되돌리고 새로 생긴 JSON 4개를 삭제했다(이번 실행 산출물만).

미검증: Safari·Firefox의 find-in-page 자동 펼침, 실기기, 배포된 production 화면의 직접 확인.

### 2026-11-21 — 커밋·push와 원격 CI

- `0584012` main push 후 GitHub Actions [44896730310](https://github.com/yuhoyuho/portpolio/actions/runs/44896730310): **Quality checks 성공(정적 export E2E 포함), Deploy production 성공.**

## 2026-11-28 — 화면별 UI 레퍼런스 조사와 개선 계획 작성

- ego-browser로 기존 정적 export의 홈 6개 섹션, 프로젝트 상세 2개, 404를 열었다. 390×844에서 메뉴 이동·카드 토글·테마 전환·상세 목차와 404 복귀를 확인했다.
- 화면별 외부 레퍼런스를 직접 열고 비교 캡처, URL, 재현 경로와 측정값을 [REFERENCE_ANALYSIS §11](REFERENCE_ANALYSIS.md#11-2026-11-28--화면별-ui-개선-레퍼런스)에 기록했다. 화면 변경안과 구현 우선순위를 [DESIGN_SPEC §13](DESIGN_SPEC.md#13-2026-11-28-화면별-ui-개선안)에 작성했다.

## 2026-11-28 — 화면별 UI 개선 구현 및 검증

- Hero를 압축하고 모바일 첫 화면에 StayGate 제목이 보이도록 조정했다. 프로젝트 상세 링크를 네이티브 펼침 버튼 위에 두고, 카드·상세 상단에 공통 데이터의 처리 흐름을 표시한다.
- StayGate의 실험 조건·확정·수렴·p95 목표 미달과 Murmur의 로컬 테스트·출시 전 상태를 상세 상단에 배치했다. 경로와 본문 앵커를 확인했고, 모바일 목차를 키보드로 누르면 해당 본문이 포커스를 받는다.
- ECC 기여 유형, 경험 주제, 스택 활용처를 정리했다. 이메일에 우선순위를 주고 404에 프로젝트 목록 복귀를 추가했다.
- lint·typecheck·콘텐츠 게이트·정적 빌드 성공, 단위·라우트 21개 통과, 정적 E2E 68개 통과 및 중복 뷰포트 검사 4개 건너뜀. 두 테마와 4개 폭에서 화면과 조작을 확인했다. [화면 검증 보고서](visual-validation/2026-11-28-ui/REPORT.md)


## 2026-12-04 — 각진 모서리·단정한 톤 정리 (레퍼런스: gunwoo-platform-portfolio.vercel.app)

- 레퍼런스 실측(Chrome DevTools, 1440×900): 모든 요소 border-radius 0, 그림자 없음, 1px 구분선과 섹션 배경 교차, 제목 weight 600·음수 자간, 사각 단색 버튼(12×22px, 14px/600).
- `globals.css`만 변경: radius 토큰(card·control·pill)과 하드코딩 반경(10px·6px)을 0으로. 원형 상태 점만 유지.
- 초록 틴트 패널(`--tint`)을 무채색으로 바꿔 흐름 패널·About 사례·배지를 단정하게 정리. 상태 배지는 채움 pill → 1px 테두리 사각 태그.
- 제목 weight 700→600, 자간 축소. 섹션 제목 최대 2.375rem, 제목-콘텐츠 간격 32px.
- primary 버튼을 accent 채움 → 텍스트색 단색(다크에서 밝은 버튼)으로, hover 시 accent. 버튼 좌우 padding 22px, 글자 14px.

검증(로컬):
- lint·typecheck PASS, unit 21/21, `npm run build` PASS(1회차 Next 보안 권고로 exit 1, 재실행 exit 0, 업그레이드하지 않음).
- dev 서버에서 홈(다크·라이트, 1440)과 `/projects/staygate/` 확인: 계산된 border-radius가 0이 아닌 요소는 `status-dot`(50%)뿐, 가로 오버플로 없음.

미검증: Playwright E2E 미실행, 모바일 390 폭 스크린샷 비교 미실시(창 최소폭 때문에 500px에서 오버플로만 확인).

## 2026-12-04 — 프로젝트 내용 최신화와 진행 단계·드로잉 모션

근거: [content-intake/2026-12-04/PROJECTS.md](content-intake/2026-12-04/PROJECTS.md)

- StayGate(`main` 9a92815, PR #1–#7): Phase 3 모델 B 탐지·운영자 API, Phase 4 객실 배정·도어락 권한, Phase 5 요금 버전·가격 배치(Spring Batch), EC2 4대 재측정(전파 지연 미달 확정, 병목 Mongo CPU)을 반영. 제약·판단 3→5개, 지표 3→5개.
- Murmur(`~/Desktop/murmur` dev fa43629): 기억 대체·중복 병합, 요약 경계, 요청 제한, 캐릭터 이미지 연결을 구현에 추가. 검증 기록 Backend 284→329개.
- 레퍼런스(진입 시 그려지는 도식·기간 막대) 재해석:
  - 카드·상세 헤더에 **진행 단계 트랙** 추가(`progress.ts`, `ProjectProgress.tsx`). 완료=잉크, 진행 중=accent, 예정=점선. 완료일은 PR 병합일·커밋일.
  - 핵심 흐름과 진행 트랙이 화면에 들어오면 **선·점·막대가 순서대로 그려짐**(`motion-draw`, 기존 IntersectionObserver 재사용). 텍스트 투명도 불변, reduced-motion·JS 없음에서는 정적.
  - StayGate 상세 검증 요약을 4개 수치 + 전파 지연 미달 문구로 교체.

검증(로컬):
- lint·typecheck·콘텐츠 게이트 PASS, unit 22/22(진행 트랙 순서 테스트 추가), `npm run build` PASS.
- E2E(Chrome, `CI=true` 정적 export, 증거는 `test-results/evidence-2026-12-04/`): **68 PASS / 4 SKIP / 0 FAIL**. 첫 실행 4건 실패는 이전 빌드의 `out/`을 서빙한 탓이었고, 재빌드 후 통과.
- dev 서버 1440: 홈(라이트) StayGate 카드, StayGate 상세(다크) 캡처 확인. 드로잉은 진입 시 하위 애니메이션 15개가 실행되고 종료 후 클래스가 제거됨을 스크립트로 확인.

미검증: 실기기, Safari·Firefox, 390 폭 스크린샷 비교(E2E 폭 검사로 가로 넘침만 확인).

## 2026-12-09 — StayGate 내용 v2 (Phase 0–6 완료 반영, 트러블슈팅 추가)

- 근거: 공개 저장소 `yuhoyuho/vacatio` main `6f58285`(README, 실험 리포트 01–06, ADR), 로컬 drafts, Notion 트러블슈팅 DB(TS-1–28), `gh pr list`(Phase 6 = PR #8·#9, #9 병합 2026-12-07 KST). 상세는 [content-intake/2026-12-09/STAYGATE.md](content-intake/2026-12-09/STAYGATE.md).
- 원격 `feat/we-trade-about-top`의 2026-12-04 최신화(Phase 0–5, 진행 트랙·드로잉 모션·각진 UI) 위에 다시 적용했다. 화면 구조·모션은 원격 것을 그대로 쓰고, "StayGate에 ‘달성’이라는 말을 쓰지 않는다" 규칙도 유지했다.
- 콘텐츠: StayGate 레코드를 Phase 0–6 완료 기준으로 다시 썼다. 해결할 문제 3, 설계 판단 4, 핵심 구현 7(“영역 — 설명”), 트러블슈팅 6, 측정값 5(초과 확정 0 · 선확정 판매 미탐지 0 · 도어락 73초 · 배치 재시작 요금 중복 0 · EC2 2초 안 전파 85% 미달). receipt `user-requested-2026-12-09-staygate-v2`. profile `about.backendFocus`를 완료형으로 바꾸고 digest만 다시 계산했다.
- 스키마: `PublicProject.troubleshooting?`(title·symptom·cause·solution·result)와 allowlist·필수값 검사 추가.
- UI(상세): 트러블슈팅 섹션(목차·주요 목차 링크는 사례가 있을 때만), 핵심 구현 영역 라벨, StayGate 아키텍처(Murmur와 같은 데이터 구조), 상단 검증 요약을 새 지표 4개 + 전파 지연 미달로 교체. 진행 트랙은 Phase 6 완료(12.07), Phase 7(선택)을 진행 중 단계로 표시. 애니메이션 규칙은 바꾸지 않았다.
- 실행 흐름(flows.ts): StayGate 인용 경로를 새 레코드에 맞추고 "쓰기 충돌 재시도 소진 → 503" 분기를 추가했다.

검증(로컬):
- typecheck·lint PASS, unit 23/23, `validate:content` PASS, `npm run build` PASS(1회차 Next 보안 권고로 exit 1, 재실행 exit 0, 업그레이드하지 않음).
- E2E: 정적 export(out/)를 로컬 Node 서버로 띄워 **68 PASS / 4 SKIP / 0 FAIL**(`scripts/serve-export.py`는 python3 대신 scratch 서버 사용).
- 1440·390, 라이트·다크에서 상세 상단·개요·트러블슈팅 캡처 확인(증거는 저장소 밖 scratchpad).

미검증: 실기기, Safari·Firefox, 배포본.

## 2026-12-10 — 버튼·링크 문구 정리와 GitHub 기여 그래프 추가

- 문구 교체:
  - Hero: 프로젝트 보기·연락하기 → View Projects·Contact. profile.ts receipt digest를 다시 계산함.
  - Footer 상단으로 → Top, 모바일 메뉴 → Menu, 건너뛰기 링크 → Skip to content.
  - 카드 상세 링크 → View Details. 화면에 보이지 않는 프로젝트명(`ActionLink`의 새 `context` 속성)으로 카드끼리 구분함.
  - 카드의 설계·검증 펼치기/접기 → More/Less.
  - 상세 페이지: 홈/프로젝트 → Home/Projects, 프로젝트 목록으로 → All Projects.
  - Contact 이메일 보내기 → Email.
  - 404: 문구를 존댓말로 바꾸고 버튼은 View Projects·Home.
- GitHub 섹션(`#github`):
  - `<main>`의 마지막, Contact 다음에 있음.
  - `next build` 때 공개 페이지 `github.com/users/<계정>/contributions`를 읽어 정적 HTML로 넣음. 계정은 Contact의 GitHub 링크에서 읽음.
  - 가져오지 못하면 경고만 남기고 섹션을 숨김. 빌드는 실패시키지 않음.
  - 배포한 시점의 데이터라 다음 배포 전까지는 갱신되지 않음.
  - 모바일에서는 가로 스크롤이 최신 주부터 보임.
- 검증:
  - lint, typecheck 오류 0.
  - unit 26/26 통과. 파서 테스트 3개 추가, 합성 마크업 사용.
  - build 통과. 빌드 도중 Next 보안 권고 메시지로 멈춰 재실행했고, 업그레이드는 하지 않음.
  - 정적 export 대상 e2e 68 passed / 4 skipped. 섹션 순서와 h2 개수 기대값에 github를 반영함.
  - 1440·390 라이트·다크 스크린샷 확인. 문서 가로 넘침 없음.

## 2026-12-12 — 채용 포트폴리오 StayGate 보완·TripRush 추가

- 원격 포트폴리오 `main` `b0bf873`에서 구성한 About, WE-TRADE와 GitHub 기여 그래프 위에 변경을 반영했다.
- StayGate는 원격의 트러블슈팅 6건에 중앙 승인 초과 확정의 조건, EC2 전파율 71.3~84.6%와 목표 미달, MongoDB 병목을 반영했다. 선택 과제 Phase 7은 예정으로 표시했다.
- TripRush를 개인·팀 프로젝트 그룹과 `/projects/triprush/`에 추가했다. 숙소 상세·가격 재확인 계약과 제휴사 장애 정책, 개발 검증 도구 테스트 54건을 반영했다. 제품은 Phase 0이다.
- 콘텐츠 게이트·lint·typecheck·정적 빌드 통과, 단위 27건 및 Chrome E2E 70건 통과(4건 건너뜀). 모바일과 데스크톱 화면을 확인했다. [화면 검증 보고서](visual-validation/2026-12-12-application/REPORT.md)

## 2026-12-13 — AI 문체로 읽히는 포트폴리오 문구 수정

- 레퍼런스: 영어 위키백과 「Signs of AI writing」, 큐리어스 「ChatGPT로 쓴 티 나는 표현 6가지」, 디지털마케터 「AI 말투 교정법」. 슬로건과 은유, "~을 넘어"·"~하는 순간"·"A가 아니라 B" 대조, "~를 통해" 번역투, 교훈조 회고, 상투적인 마무리를 수정 대상으로 정했다.
- 히어로 헤드라인·소개, About 소개·일하는 방식 3개, Contact 소개, Murmur 요약·목적·성과·회고, StayGate 결정 이유·트러블슈팅 제목·결과·회고, WE-TRADE 회고 1개, OG 설명을 고쳤다. 수치·기간·범위 같은 사실은 바꾸지 않았다. 변경한 레코드는 digest를 다시 계산하고 version에 `tone` 표시를 붙였다.
- 콘텐츠 게이트, lint, typecheck, 단위 27건, 정적 빌드를 통과했다. E2E는 65~66건 통과, 4건 건너뜀. phase7 4건(접근성 :9, 개발 로딩 :68 데스크톱·모바일)은 dev 서버의 `generateStaticParams` 오류로 실패한다. 변경 전 코드에서도 phase7이 실패하는 것(14건)을 확인했다. open-source 레이아웃 1건은 한 번 실패했고 다시 실행하니 통과했다. 정적 export 화면에서 히어로와 Murmur 상세를 직접 확인했다.

## 2026-12-13 — 글자 크기와 줄바꿈 정리

- 360·390·768·1024·1440px에서 홈과 상세 4개 페이지의 줄바꿈을 측정했다. 제목·라벨은 `text-wrap: balance`로, 문단·목록은 `text-wrap: pretty`로 마지막 줄에 한두 단어만 남지 않게 했다. 마지막 줄이 너무 짧은 텍스트는 391곳에서 219곳으로 줄었다. 남은 것은 대부분 진행 단계·연락처처럼 원래 여러 줄인 요소와 긴 문단이다.
- 히어로 제목은 줄마다 따로 균형을 맞춘다. 데스크톱 최대 크기를 70px에서 56px로 줄여, 모바일은 `외부 연동이 실패해도 / 데이터가 맞는 / 서버를 만듭니다.`, 768px 이상은 두 줄로 보인다.
- 상세 페이지 기술 스택에서 `Testcontainer/s`처럼 이름 중간이 끊기고 `·`가 줄 앞에 오던 문제를 고쳤다. 기술명을 한 덩어리로 묶고 열 폭을 13rem으로 넓혔다. 담당 범위 라벨과 홈 Stack 분류 열(11.5rem)도 같이 정리했다.
- 12px였던 한글 라벨(상세 항목명, 트러블슈팅 라벨, 흐름 캡션, 상태 표시)을 13px로 키웠다. 숫자 인덱스와 날짜는 12px로 두었다.
- lint, typecheck, 단위 27건 통과. 정적 export 기준 E2E(`E2E_STATIC=1`) 70건 통과, 4건 건너뜀. dev 서버 모드에서는 미승인 URL이 500을 반환하는 등 결과가 실행할 때마다 달라서 정적 모드 결과를 기준으로 삼았다. ego-browser로 홈·상세의 390·1440px 화면을 직접 확인했다.

## 2026-12-16 — ECC PR #4124 추가

- `src/content/contributions.ts`에 병합된 PR #4124(Stop 훅의 타입 오류 전달 수정, 실행 코드)를 맨 앞에 추가하고 카드 요약을 5건 기준으로 고쳤다. receipt digest와 승인 경로를 다시 생성했다. 근거: [content-intake/2026-12-16/ECC.md](content-intake/2026-12-16/ECC.md).
- 테스트 기대값을 5건으로 갱신했다(unit, `open-source.spec.ts`). `phase5.spec.ts`의 `Top` 링크 locator는 PR 제목의 "Stop"과 부분 일치해 exact 매칭으로 바꿨다.
- 검증:
  - validate:content, lint, typecheck 통과. unit 27/27 통과(main의 #4·#5 반영 후 재실행).
  - build 통과. 첫 실행은 Next 보안 권고 메시지로 멈춰 재실행했고, 업그레이드는 하지 않음.
  - dev 서버가 같은 권고로 기동되지 않아 정적 export를 로컬 Node 서버로 띄워 e2e 실행: 70 passed / 4 skipped.
  - 1440 폭 Open Source 섹션 스크린샷 확인.

## 2026-12-21 — TripRush 콘텐츠 최신화 (Phase 0 → Phase 0–6 완료)

- 공개 저장소 yuhoyuho/TripRush origin/main `3db5901`의 README, 성능 비교 보고서, Phase 1–6 실험 기록을 확인하고, Phase 0 설계 기준이던 TripRush 레코드를 다시 썼다. 구현 결과, 장애 대응·캐시·병렬 조회의 측정 근거, 트러블슈팅 3건, 지표 4개, 검증 조건·한계, GitHub 링크를 반영했다. receipt는 새 digest로 다시 계산했다.
- 진행 단계를 Phase 0–6 완료(커밋 날짜 기준)로 바꾸고, 흐름도에 DB 장애·서킷 OPEN 분기를 더했다. 상세 페이지 구성도, README 프로젝트 줄, 사이트 description도 함께 갱신했다.
- 검증: `validate:content` 통과, 단위 테스트 27/27, `typecheck`·`lint`·`build` 통과, TripRush E2E 포함 project-disclosure 8/8 통과. 정적 빌드 상세 페이지를 1440·390px로 렌더링해 확인했다.
- 전체 E2E 중 phase6/phase7 테스트 6건이 실패했다. Next.js 16.4.3 dev 서버가 페이지에 넣는 보안 경고 오버레이(`aria-labelledby` 대상 없음, 추가 리소스) 때문이며, 이번 변경과는 관련이 없다.

## 2026-12-21 — Murmur 비공개 전환과 상세 본문 폭 수정

- 요청에 따라 Murmur 프로젝트 레코드와 진행 단계·흐름도·구성도, Murmur만 근거로 둔 기술 항목 2개(AI Systems, Mobile)를 공개 콘텐츠에서 제거했다. README와 사이트 description에서도 뺐고, 공개 경로는 staygate·triprush·we-trade 3개다.
- 상세 본문 문단의 `max-width:65ch`를 제거했다. 한글에서 65ch가 약 490px이라 본문 영역(46rem)보다 좁게 줄바꿈되던 문제다. 1160px·390px 렌더링에서 문단이 본문 폭을 채우는 것을 확인했다.
- 검증: `validate:content`, 단위 테스트 27/27, `typecheck`·`lint`·`build` 통과. 정적 export 기준 E2E 69 passed / 3 skipped(임시 서버가 404.html 본문을 보내지 않아 실패한 phase5 404 검사 2건은 404 페이지를 보내도록 고친 뒤 재실행해 통과). dev 서버에서는 생성되지 않은 slug가 500을 반환해 404 검사는 정적 export로만 확인했다.

## 2026-12-21 — TripRush 설계 판단 상세화 (v3)

- 근거: 공개 저장소 `yuhoyuho/TripRush` origin/main `3db5901`의 PROJECT_PLAN 2·3·7·8·13절, `docs/ARCHITECTURE.md`, `CACHE_POLICY.md`, `RESILIENCE_POLICY.md`, `DOMAIN_RULES.md`, ADR-0002·0004·0006.
- 설계 판단을 4개에서 8개로 늘렸다. Modular Monolith 선택, offer에만 헥사고날 적용, Redis 대신 Caffeine, 부분 응답, 가격 재확인, 장애 대응 조합 순서, HTTP 클라이언트 구성, 병렬 조회 기본 순차를 다룬다. 결정 항목에 선택 필드 `alternatives`(검토한 대안)·`tradeoff`(감수한 비용)·`revisit`(재검토 조건)를 추가했고, 대안은 저장소 기록에 있는 것만 넣었다. 원격 캐시로 바꿔도 지연이 줄지 않는다는 추정은 본문에 미측정이라고 밝혔다.
- 구현 항목에 모듈 경계 검사(위반 픽스처)와 캐시 계측을 추가했다. 상세 아키텍처 스케치에 모듈별 내부 구조(계층형·헥사고날)를 표시했다. `flows.ts`의 TripRush 인용 경로를 바뀐 결정 순서에 맞췄다. receipt는 새 값으로 다시 생성했다(`user-requested-2026-12-21-triprush-v3`).
- 검증: `validate:content`, `typecheck`, `lint`, 단위 27/27, `build` 통과. E2E `project-detail`·`project-disclosure`·`project-scenarios` 16/16 통과(dev 서버). dev 서버에서 1440·390 폭의 TripRush 상세를 렌더링해 결정 8개, 대안 17개, 가로 넘침 없음을 확인하고 캐시 결정과 아키텍처 스케치 스크린샷을 눈으로 확인했다. 전체 E2E와 정적 export 기준 E2E는 이번에 실행하지 않았다(로컬 Python이 Store 스텁이라 `serve-export.py`를 실행할 수 없음).

## 2026-12-26 — 다크 리디자인과 전체 문구 윤문

- main `aaa8398`에서 `feat/dark-redesign` 브랜치를 만들고 사용자가 고른 다크 시안을 홈, 상세, 404에 적용했다. 결정은 [DESIGN_SPEC §14](DESIGN_SPEC.md)에 적었다. 라이트 테마와 테마 버튼, 모바일 메뉴 펼침, 홈 카드의 More/Less를 제거했다.
- humanize-korean 2.5.4 heavy 경로로 화면 문구 372개를 검토하고 41개를 고쳤다. 게이트: 문자 변경률 0.5%, 수치·인용 이상 없음, 서법 소실 0. 시제나 뜻이 달라진 제안은 원문에 맞게 되돌렸다. 짧은 라벨은 직접 훑어보았다. receipt digest와 흐름도 인용을 맞췄다.
- 홈 문구의 수치가 승인 기록과 같은지 검사하는 단위 테스트를 추가했다. 없어진 화면의 E2E(theme, project-disclosure)는 지우고 project-card와 색·굵기 검사를 추가했다.
- 검증: `validate:content`, `lint`, `typecheck`, 단위 28/28, `build` 통과. 정적 export E2E 56 passed / 2 skipped(데스크톱 전용 검사의 모바일 실행). [화면 검증 보고서](visual-validation/2026-12-26-dark/REPORT.md).
- `next build`는 Next.js 16.4.3 보안 취약점 안내로 첫 실행이 멈추고 재실행하면 통과한다. 업그레이드는 하지 않았다.

## 2026-12-29 — Next.js 16.5.3 보안 업그레이드

- `next`와 `eslint-config-next`를 16.4.3에서 16.5.3으로 올리고 `npm audit fix`로 하위 의존성(`cross-spawn`, `minimatch`, `semver`, `typescript-eslint` 등)을 갱신했다. `npm audit`는 0건이다. 앱 코드와 `next.config.ts`는 바꾸지 않았다.
- 검증: `lint`, `typecheck`, 단위 28/28, `build` 통과. 보안 안내로 첫 빌드가 멈추던 문제가 사라졌다. 정적 export E2E 56 passed / 2 skipped(로컬 python3 부재로 `serve-export.py`와 같은 동작의 임시 Node 서버 사용). `next dev`에서 홈과 상세 3개가 200을 반환했고, 1440px 홈 캡처를 눈으로 확인했다.
- 16.5.3의 `next dev`는 `AGENTS.md`에 업그레이드 안내 지침 블록(`nextjs-agent-upgrade`)을 추가한다. 이번 커밋에는 넣지 않았다.

## 2026-12-29 — UI/UX 고도화

- `feat/ui-polish` 브랜치에서 홈, 상세 3개, 공통 컴포넌트의 화면과 모션을 고쳤다. 결정은 [DESIGN_SPEC §15](DESIGN_SPEC.md)에 적었다. 새 의존성은 없고 `src/content`의 승인 기록, 경로, 메타데이터는 바꾸지 않았다.
- StayGate 장애 선택, TripRush 지연 그래프 확대, WE-TRADE 전송 순서 재생을 넣고 실험 측정값과 동작 설명용 그림을 구분해 표시했다. 화면에 새로 인용한 수치도 승인 기록과 같은지 단위 테스트로 검사한다.
- 검증: `lint`, `typecheck`, 단위 28/28, `build` 통과. 정적 export E2E 66 passed / 2 skipped. 다섯 폭에서 실제 조작과 콘솔·네트워크 확인, Lighthouse 전후 비교. [화면 검증 보고서](visual-validation/2026-12-29-ui-polish/REPORT.md).
- 추가 검증: Firefox와 WebKit에서 E2E와 다섯 폭 조작, Chrome 200%·400% 확대, 접근성 트리, 터치 반응 속도를 확인했다. WebKit E2E 7건은 Tab으로 링크에 이동하지 않는 엔진 동작 때문에 실패하며 변경 전도 같다. 글자만 200%로 키울 때의 줄 나뉨과 라벨 잘림을 고쳤다.
- 모바일 LCP는 홈 148ms, StayGate 65ms 느려졌고 TBT는 줄었다.

## 2026-12-29 — 여러 페이지 구조와 히어로 개편

- 한 페이지 홈을 `/`, `/projects/`, `/projects/[slug]/`, `/projects/open-source/`, `/experience/`, `/tech/`, `/about/`, `/contact/`로 나누고 사용자 시안(다크 네이비·바이올렛)을 적용했다. 결정은 [DESIGN_SPEC §16](DESIGN_SPEC.md)에 적었다. 새 의존성은 없다.
- 히어로에 WebGL2 파티클 웨이브, 프로젝트마다 직접 렌더링한 장면 이미지, 페이지 전환과 등장 모션을 넣었다. 배경 움직임은 버튼으로 멈출 수 있다.
- 승인 기록 중 바꾼 것은 홈 제목("채널은 8개, 방은 하나. / 초과 예약은 0건."), 소개 문장, 버튼 두 개의 이름·주소다. 제목과 소개는 사용자가 StayGate 중심으로 골랐고 버튼은 시안을 따랐으며 receipt를 갱신했다. 프로젝트 기록과 수치는 바꾸지 않았다. 시안의 99.9%, 131ms, "Aegis AI Security"는 근거 기록이 없어 쓰지 않았다.
- 한 페이지 구조를 검사하던 E2E(`hero`, `phase5–7`, `project-card`)를 페이지별 검사로 바꿨다. CI 설정에서 쓰지 않는 `PHASE5/6/7_EVIDENCE_DIR` 세 줄을 지웠다.
- 검증: `validate:content`, `lint`, `typecheck`, 단위 30/30, `build` 통과. E2E는 Chrome·GPU 없는 Chrome·Firefox 각 108 통과, WebKit 105 통과와 엔진 제약 3건. 히어로 60 FPS(1440·1920), 링크 310개 정상, Lighthouse 접근성 100. [화면 검증 보고서](visual-validation/2026-12-29-multipage/REPORT.md).
- 모바일 LCP는 홈 1.1초에서 1.7초, StayGate 1.1초에서 2.0초로 늘었다.

## 2026-12-29 — 화면 문구 2차 윤문

- `feat/copy-polish` 브랜치에서 화면에 나오는 한글 문구 726개를 모두 검토하고 40개를 고쳤다. 18자 이상 415개는 humanize-korean 2.5.4 heavy 경로(진단, 윤문, 원문 대조)로, 짧은 라벨 311개는 직접 읽어서 봤다. 게이트: 문자 변경률 0.6%, 수치·인용 이상 없음, 서법 소실 0.
- 주로 고친 것은 "및"으로 이은 명사 나열, 습관처럼 붙은 "실제로", "A하지 않고 B" 구호, "~하는 조건"으로 끝나는 제목이다. 한계와 목표 미달 고지는 그대로 두었다.
- 기록과 어긋난 두 곳을 바로잡았다. StayGate 요약의 전파율 84.6%에 EC2 측정값이라는 조건을 넣었고, TripRush 장애 대응 판단에 빠져 있던 최종 p95 8.1ms를 넣었다. 새 수치는 없다.
- 바뀐 기록의 receipt를 갱신했다. 추적하지 않는 `pdf/`의 PDF 포트폴리오 문구는 대상이 아니다.
- 검증: `validate:content`, `lint`, `typecheck`, 단위 30/30, `build` 통과. 정적 export E2E 108 passed / 12 skipped. Windows에서 `serve-export.py`로 돌리면 동시 접속이 거절돼 44건이 실패했고, 같은 동작의 임시 Node 서버로 바꾸자 모두 통과했다.
