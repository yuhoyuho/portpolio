# 이유호 — Backend Developer Portfolio

Java·Spring 기반 백엔드 개발자 이유호의 개인 포트폴리오입니다. 프로젝트마다 **무엇을 보장하고, 어떤 조건에서 검증했고, 어디까지 못 했는지**를 같은 형식으로 보여 주는 데 초점을 둡니다.

**배포:** https://yuhoyuho-portfolio.vercel.app

## 주요 내용

| 페이지 | 내용 |
| --- | --- |
| `/` | 첫 화면(반응형 파티클 웨이브), 핵심 결과 그래프, 프로젝트 미리보기, 경험·오픈소스 요약 |
| `/projects/` | 프로젝트 목록과 분류 |
| `/projects/<slug>/` | **StayGate** — 여러 판매 채널의 숙박 재고를 맞추는 정합성 엔진 (Kotlin · Spring Boot · MongoDB)<br>**TripRush** — 숙소 상세·가격 재확인 API<br>**WE-TRADE** — 수입솔루션의 ERP 전표 연계 실무 프로젝트 |
| `/projects/open-source/` | 병합된 외부 저장소 기여 |
| `/experience/` · `/tech/` · `/about/` · `/contact/` | 이력과 GitHub 기여 그래프, 기술과 쓴 방식, 소개, 연락처 |

각 프로젝트는 `/projects/<slug>/` 상세 페이지에서 개요 → 문제 정의 → 아키텍처 → 기술 선택 → 문제 해결 → 검증과 성과 → 한계와 개선점 → 기술 스택 순서로 읽힙니다. 측정값에는 측정 시점·환경·방법·목표를 함께 적고, 목표에 못 미친 결과도 그대로 공개합니다.

## 디자인

거의 검은 네이비 바탕에 바이올렛 하나를 강조색으로 쓰는 다크 화면입니다. 결정과 이유는 [DESIGN_SPEC §16](docs/DESIGN_SPEC.md)에 있습니다.

- 첫 화면의 파티클 웨이브는 의존성 없이 WebGL2로 그립니다. 화면 밖에서는 멈추고, 동작 줄이기 설정이나 WebGL2가 없는 환경에서는 정지 화면으로 대체합니다
- 프로젝트 이미지는 `scripts/scenes`의 GLSL로 직접 렌더링했습니다
- 그래프는 측정값과 동작 설명용 그림을 구분해 표시하고, 목표에 못 미친 값도 그대로 적습니다
- `prefers-reduced-motion`과 JavaScript가 없는 환경에서도 모든 내용과 메뉴를 쓸 수 있습니다

## 기술 스택

- Next.js 16 (App Router, 정적 export) · React 19 · TypeScript
- Tailwind CSS 4 (토큰은 `src/app/styles/base.css`, 영역별 스타일은 `src/app/styles/`)
- 테스트: Node test runner(콘텐츠·라우트) · Playwright(E2E, 데스크톱·모바일)
- 배포: GitHub Actions → Vercel production

## 구조

```text
src/
  app/                  페이지와 404, 영역별 스타일(styles/)
  components/
    layout/             헤더·모바일 메뉴·푸터, 페이지 틀, 메뉴 목록(nav.ts)
    home/               홈 구역
    hero/               파티클 웨이브(WebGL2)
    projects/           카드·상세, 분류(catalog.ts), 인용 수치(features.ts), 핵심 흐름(flows.ts)
    open-source/        PR 목록
    motion/             스크롤 등장과 버튼 반응(없어도 내용은 그대로 보임)
  content/              공개 콘텐츠 레코드(profile, projects, experience, skills, contributions)
  lib/                  콘텐츠 검증·공개 셀렉터, 페이지 메타데이터
scripts/                콘텐츠 검증, 정적 export 서버, 장면 이미지 렌더링(scenes/)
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
- E2E 일부는 증거 파일을 `docs/` 아래에 씁니다. 로컬 확인용 실행에서는 `OSS_EVIDENCE_DIR`, `PHASE5_EVIDENCE_DIR`, `PHASE6_EVIDENCE_DIR`, `PHASE7_EVIDENCE_DIR`를 `test-results/` 아래로 지정하세요.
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
