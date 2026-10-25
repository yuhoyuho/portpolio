# 프로젝트 작업 지침

## 개발 원칙
- 작업 전에 실제 코드, 파일 구조, Git 상태와 관련 지침을 확인한다.
- 검증된 사실, 추측, 미확인 사항을 명확히 구분한다. 근거 없이 분석 결과나 완료 상태를 작성하지 않는다.
- 게임 관련 기능은 현재 구현하지 않는다. 추후 포트폴리오 완성 후 추가한다.
- https://heavyrain39.github.io/portfolio/ 의 디자인과 인터랙션을 참고하되 개인 브랜딩으로 재해석한다.
- Next.js, TypeScript, Tailwind CSS 기반으로 개발한다.
- 불필요한 추상화와 과도한 라이브러리 도입을 피한다.
- 작업 단위를 작게 유지하고 변경 목적을 분명히 한다.
- 변경 후 실제 검증을 수행한다. 실행하지 못한 검증과 그 이유를 기록한다.
- 완료한 작업만 docs/PROGRESS.md에 기록한다. 예정 작업은 docs/TASKS.md에서 관리한다.
- Git의 기존 변경사항을 임의로 삭제하거나 되돌리지 않는다.

## 프로젝트 Skill
- 레퍼런스 분석 요청: .agents/skills/reference-analysis/SKILL.md를 읽고 적용한다.
- 구현 화면 및 인터랙션 검증 요청: .agents/skills/visual-validation/SKILL.md를 읽고 적용한다.
- 준비 작업만 요청된 경우 사이트 분석, 프로젝트 생성, 패키지 설치, UI 구현을 시작하지 않는다.

## 문서
- 관찰과 근거: docs/REFERENCE_ANALYSIS.md
- 개인 브랜딩 및 구현 결정: docs/DESIGN_SPEC.md
- 미완료 작업과 검증 계획: docs/TASKS.md
- 완료 내역과 검증 결과: docs/PROGRESS.md

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
