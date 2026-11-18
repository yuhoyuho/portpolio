# 개인 개발자 포트폴리오

실제 개발 전 Codex 작업 환경을 준비하는 프로젝트다.

참고 사이트: https://heavyrain39.github.io/portfolio/

디자인과 비게임 인터랙션을 개인 브랜딩으로 재해석한다. 개발 기술은 Next.js, TypeScript, Tailwind CSS이며 게임 기능은 구현하지 않는다.

## 현재 상태
2026-11-18 기준: 정적 export 포트폴리오. 홈은 Hero → Projects(StayGate·Murmur) → Open Source(ECC) → Experience → About(Stack 포함) → Contact, 라이트·다크 테마 선택, 프로젝트 상세 `/projects/staygate/`·`/projects/murmur/`. 디자인 결정은 [DESIGN_SPEC §12](docs/DESIGN_SPEC.md), 구현 계획은 [REDESIGN_IMPLEMENTATION_PLAN](docs/REDESIGN_IMPLEMENTATION_PLAN.md), 검증 결과는 [PROGRESS](docs/PROGRESS.md)를 따른다. 아래 Phase 1·환경 점검 절은 당시 기록이다.

Node24.22.1 사용. `npm ci` 후 `npm run dev`로 실행한다. 내부 미입력 표시가 필요하면 `.env.example`을 `.env.local`로 복사한다. 이 설정은 development에서만 동작한다.

`npm run lint`, `npm run typecheck`, `npm test`, `npm run test:e2e`로 검사한다. E2E는 설치된 Chrome을 사용한다. `npm run build`는 승인된 실제 필수 콘텐츠 없이는 의도적으로 실패하며 우회 모드는 없다. 정적 export 배포에는 전체 콘텐츠·공개 승인과 실제 빌드 성공이 필요하다. `next start`는 정적 export 실행 명령이 아니다.

검증/패키지/구조는 [Phase 4 실행 보고서](docs/phase4-evidence/REPORT.md) 참조.

## 문서
- [프로젝트 지침](AGENTS.md)
- [레퍼런스 분석](docs/REFERENCE_ANALYSIS.md)
- [디자인 명세](docs/DESIGN_SPEC.md)
- [마스터 작업 및 진척](TASKS.md)
- [잔여 질문 및 예정 작업](docs/TASKS.md)
- [완료 및 검증 기록](docs/PROGRESS.md)

## 프로젝트 Skill
- `.agents/skills/reference-analysis/SKILL.md`: REA MCP와 Playwright MCP를 통한 레퍼런스 분석
- `.agents/skills/visual-validation/SKILL.md`: Playwright MCP를 통한 구현 결과 검증

프로젝트 루트의 `.agents/skills/<name>/SKILL.md` 구조를 사용하며 각 파일의 YAML frontmatter에 name과 구체적인 선택 조건을 담은 description을 둔다. 현재 대화의 Skill 목록에 새 Skill이 즉시 반영됐는지는 별도 확인이 필요하다. AGENTS.md에도 목적별 경로를 명시해 직접 읽고 적용할 수 있게 했다.

## 환경 점검 (2026-10-24)
- Playwright MCP: 도구 25개 등록 확인, `browser_tabs`의 목록 조회 호출 성공 (`about:blank`). 사이트 탐색은 수행하지 않음.
- REA MCP: 도구 207개 등록 확인. 브라우저 대상 연결 및 분석 실행은 미검증. 후속 분석 시 실제 CDP 연결 정보를 확인해야 함.
- 문서 및 Skill의 검사 결과와 Git 초기화 결과는 docs/PROGRESS.md에 기록한다.

## Phase 1 분석 (2026-10-24)
- REA 6.7.0: binary_session, analyze_javascript_application, inspect_analysis_view, export_evidence_bundle, capture_browser_scenario 실제 호출.
- 공개 리소스와 REA Evidence·스크린샷은 docs/reference-evidence/2026-10-24/에 보관. 기존 환경 점검은 당시 기록이며 현재 검증 결과는 docs/REFERENCE_ANALYSIS.md와 docs/PROGRESS.md 참조.


## CI/CD와 배포

GitHub Actions에서 main PR/push 품질 검사 후 main만 Vercel production으로 배포한다. 최초 Vercel 프로젝트 연결과 GitHub secrets 설정은 [배포 가이드](docs/DEPLOYMENT.md)를 따른다. vercel.json이 Vercel Git 자동 배포를 비활성화하므로 계정 연결 전에는 Actions 배포가 실패할 수 있다.
