# 이유호 — Backend Developer Portfolio

Java·Spring 기반 백엔드 개발자 이유호의 개인 포트폴리오입니다. 프로젝트마다 **무엇을 보장하고, 어떤 조건에서 검증했고, 어디까지 못 했는지**를 같은 형식으로 보여 주는 데 초점을 둡니다.

**배포:** https://yuhoyuho-portfolio.vercel.app

## 주요 내용

| 섹션 | 내용 |
| --- | --- |
| Hero | 한 줄 소개와 주요 작업 바로가기 |
| Projects | **WE-TRADE** — 수입솔루션의 ERP 전표 연계 실무 프로젝트<br>**StayGate** — 여러 판매 채널의 숙박 재고를 맞추는 정합성 엔진 (Kotlin · Spring Boot · MongoDB)<br>**TripRush** — 제휴사 장애에도 버티는 숙소 상세·가격 재확인 API (Phase 0–6 완료, Java · Spring Boot · MySQL)<br>**Murmur** — 기억과 관계가 이어지는 AI 캐릭터 채팅 앱 (Java · Spring Boot · React Native) |
| Open Source | 병합된 외부 저장소 기여 |
| Experience · About · Contact | 경력, 기술 스택과 활용처, 연락처 |
| GitHub | 빌드 시점의 공개 기여 그래프 |

각 프로젝트는 `/projects/<slug>/` 상세 페이지에서 해결할 문제 → 제약과 판단 → 핵심 구현 또는 상세 설계 → 검증과 결과 → 회고 순서로 읽힙니다. 측정값에는 측정 시점·환경·방법·목표를 함께 적고, 목표에 못 미친 결과도 그대로 공개합니다.

## 디자인

직접 설계한 편집형 레이아웃입니다.

- 각진 모서리, 1px 구분선, 무채색 바탕에 의미 있는 곳(상태·포커스·진행 중)에만 녹색 강조
- 라이트·다크 테마 (시스템 설정 기본, 수동 전환 가능)
- 프로젝트 카드의 **핵심 흐름**과 **진행 단계 트랙**은 화면에 들어올 때 선·점·막대가 순서대로 그려짐
- 모션은 위치·크기 변화만 쓰고 텍스트 투명도는 바꾸지 않음. `prefers-reduced-motion`과 JavaScript 없는 환경에서는 정적으로 표시

## 기술 스택

- Next.js 16 (App Router, 정적 export) · React 19 · TypeScript
- Tailwind CSS 4 (토큰과 컴포넌트 스타일은 `src/app/globals.css`)
- 테스트: Node test runner(콘텐츠·라우트) · Playwright(E2E, 데스크톱·모바일)
- 배포: GitHub Actions → Vercel production

## 구조

```text
src/
  app/                  라우트(홈, /projects/[slug], 404)와 전역 스타일
  components/
    sections/           홈 섹션
    projects/           카드·상세, 핵심 흐름(flows.ts), 진행 단계(progress.ts)
    enhancements/       선택적 모션·내비게이션(없어도 내용은 그대로 보임)
  content/              공개 콘텐츠 레코드(profile, projects, experience, skills, contributions)
  lib/content/          스키마·검증·공개 셀렉터
scripts/                콘텐츠 검증, 정적 export 서버
tests/                  단위 테스트, tests/e2e
docs/                   설계·근거·진행 기록
```

### 콘텐츠 공개 규칙

`src/content/`의 모든 레코드는 `{ value, receipt }` 형태입니다. `receipt`에는 공개를 승인한 필드 목록과 값의 SHA-256 digest가 들어 있어, 승인 후 문구가 바뀌거나 승인되지 않은 필드가 섞이면 `npm run build`가 실패합니다. 내용의 출처는 `docs/content-intake/<날짜>/`에 기록합니다.

## 실행

Node 24(`.nvmrc`: 24.22.1)가 필요합니다.

```bash
npm ci
npm run dev            # http://localhost:3000
```

`.env.example`을 `.env.local`로 복사하면 개발 모드에서만 미입력 필드를 표시합니다. production 빌드에는 영향이 없습니다.

## 검사와 빌드

```bash
npm run lint
npm run typecheck
npm test               # 콘텐츠·라우트 단위 테스트
npm run test:e2e       # Playwright (설치된 Chrome 사용)
npm run build          # 콘텐츠 검증 + 정적 export(out/)
```

- `CI=true npm run test:e2e`는 `out/`을 정적으로 서빙해 검사합니다. 먼저 `npm run build`를 실행해야 최신 화면이 검사됩니다.
- E2E 일부는 증거 파일을 `docs/` 아래에 씁니다. 로컬 확인용 실행에서는 `MURMUR_EVIDENCE_DIR`, `OSS_EVIDENCE_DIR`, `PHASE5_EVIDENCE_DIR`, `PHASE6_EVIDENCE_DIR`, `PHASE7_EVIDENCE_DIR`를 `test-results/` 아래로 지정하세요.
- 정적 export라 `next start`로는 실행하지 않습니다.

## CI/CD

`.github/workflows/ci-cd.yml`이 `main` PR·push마다 품질 검사를 돌리고, `main` push가 통과하면 Vercel production에 배포합니다. `vercel.json`이 Vercel Git 자동 배포를 끄므로 배포는 Actions로만 일어납니다. 최초 연결과 secrets 설정은 [배포 가이드](docs/DEPLOYMENT.md)를 참고하세요.

## 문서

| 문서 | 내용 |
| --- | --- |
| [AGENTS.md](AGENTS.md) | 작업 지침 |
| [DESIGN_SPEC](docs/DESIGN_SPEC.md) | 디자인·구현 결정 |
| [CONTENT_SPEC](docs/CONTENT_SPEC.md) | 콘텐츠 공개 기준 |
| [ARCHITECTURE](docs/ARCHITECTURE.md) | 구조와 데이터 흐름 |
| [PROGRESS](docs/PROGRESS.md) | 완료 작업과 검증 결과 |
| [TASKS](docs/TASKS.md) | 남은 작업 |
| [content-intake](docs/content-intake/) | 공개 콘텐츠의 출처 기록 |
