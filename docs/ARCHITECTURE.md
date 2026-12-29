# 기술 아키텍처 — Phase 3

작성일: 2026-10-24 KST. T0304 설계 결정 기록. 앱·패키지·설정 파일은 생성하지 않았다. 아래 경로는 미래 파일 구조다. A01/A02 승인으로 T0301/T0305 DONE, Phase 4 기반 착수 조건 충족. 승인 범위와 미승인 예외는 [TASKS.md](../TASKS.md) Phase 3을 따른다. 이번 실행에서는 구현하지 않는다.

> **2026-12-29 갱신.** 한 페이지 홈을 여러 페이지로 나눴다. 아래 §2·§3의 "여섯 섹션", `/#projects` 복귀 링크, `components/sections` 중심 구조는 당시 설계 기록이다. 현재 구조는 다음과 같다.
>
> - 라우트: `/`, `/projects/`, `/projects/[slug]/`, `/projects/open-source/`, `/experience/`, `/tech/`, `/about/`, `/contact/`, 404. 모두 정적 export이며 페이지별 메타데이터는 `src/lib/metadata.ts`가 만든다.
> - 콘텐츠의 내부 링크는 `src/lib/content/validate.ts`의 `pages` 목록에 있는 주소만 허용한다.
> - Client Component: `SiteNav`(현재 위치·모바일 메뉴), `SiteMotion`(선택적 모션), `HeroWave`(WebGL2), `ProjectGrid`(분류), `SectionTabs`(목차), 상세의 조작 패널. 본문은 모두 서버에서 렌더링한다.
> - 새 런타임 의존성은 없다. 페이지 전환은 React 19.3의 `ViewTransition`을 쓴다.
> - Windows에서 빌드하면 Next.js 16.5.3이 링크 미리 불러오기 파일(`__next.*.txt`)을 폴더로 나눠 저장해 로컬에서만 404가 난다. `scripts/serve-export.py`가 이 경로를 보정한다. Linux 빌드는 해당하지 않는다. 같은 버전으로 배포된 사이트에서 점으로 이은 이름이 200으로 응답하는 것을 확인했다(2026-12-29).

## 1. 기술 결정과 대안

| ADR | 선택 | 근거·대안·제약 |
| --- | --- | --- |
| 01 렌더링 | Next.js App Router + TypeScript strict, Server Component 기본 | 프로젝트 요구와 일치. 일반 SPA보다 정적 본문·메타데이터 관리에 적합. 작은 사이트에 빌드 도구 비용은 있지만 별도 API 없음 |
| 02 배포 산출물 | output:export, trailingSlash:true 정적 HTML | 개인 콘텐츠는 빌드 시 결정 가능. SSR/ISR·런타임 서버 불필요. 새 콘텐츠는 재빌드 필요. GitHub Pages 하위 경로는 basePath/자산 URL 검증 추가 |
| 03 호스팅 | 정적 호스트에 독립적인 out 산출물; Vercel 우선 제안 | GitHub Pages도 가능. 계정/도메인·공개 URL은 미정이고 T0801에서 사용자 결정. Phase 4는 도메인 없이 가능, 배포 전 metadataBase/basePath 확정 |
| 04 스타일 | Tailwind CSS v4 계열 + CSS semantic 변수 | 토큰과 utility 연결, 별도 UI kit 없음. v3 도입 시 설정 매핑 방식 재기록. 정확한 안정 버전·Node 호환·lockfile은 T0401 승인 실행 시 공식 문서로 확인 |
| 05 모션 | CSS + 작은 IntersectionObserver enhancement | 현 효과에 CSS로 충분. Motion은 useReducedMotion 등 지원하나 bundle/client 경계 비용이 추가됨. 복잡한 전환이 승인될 때만 Motion 재평가, 현재 설치 제외 |
| 06 아이콘 | Lucide React 필요한 아이콘만 named import | 일관된 18/20/24px SVG, stroke1.75. 텍스트 링크 우선, 장식 aria-hidden. 동적 전체 아이콘 import 금지. 브랜드 로고 대용으로 쓰지 않음 |
| 07 콘텐츠 | 승인된 로컬 TypeScript 데이터 + 순수 selector | MDX/CMS 대비 필드·필수성 검사 단순. 풍부한 임의 HTML 필요 없음. 콘텐츠 변경은 Git/재빌드. private 원문을 앱에 import하지 않음 |
| 08 검증 | TypeScript·ESLint·production build·Playwright | 빌드 검사와 실제 사용자 흐름 분리. 런타임 DB·CMS·Redux/Zustand·메일 서버·로그인·분석 SDK 없음 |

정적 내보내기의 [지원 범위/이미지 제약](https://nextjs.org/docs/app/guides/static-exports), [Server/Client 경계](https://nextjs.org/docs/app/getting-started/server-and-client-components), [Lucide 개별 SVG import](https://lucide.dev/guide/react)를 공식 문서에서 확인했다. 버전 호환성 실증이나 실제 빌드 성공을 의미하지 않는다.

## 2. 라우트와 정적 생성

- `/`: 승인된 여섯 섹션, 모든 본문 서버 렌더.
- `/projects/[slug]/`: 승인된 프로젝트별 상세. slug는 공개용 영문 소문자/숫자/하이픈, 정규식 `^[a-z0-9]+(?:-[a-z0-9]+)*$`, 전역 고유. 비공개 회사 식별자 사용 금지, 승인 후 변경 시 리다이렉트는 호스트 지원 방식 검토.
- `generateStaticParams`는 공개 검증을 통과한 프로젝트만 열거한다. 공개 selector를 page/metadata/sitemap과 공유한다. 알려지지 않은 slug는 생성하지 않고 not-found; 런타임 fallback 없음. 지원 버전에서 dynamicParams=false 명시 및 실제 export 동작 확인.
- detailRef는 상세 id를 가리키고 id→slug 매핑으로 링크를 만든다. 공개 상세가 없는 카드는 공개 목록에서 제외한다. 카드 필수 detailRef 정책과 맞춘 강화 제안이다. 검증 구조는 A02 기반 범위에 포함되지만 개별 프로젝트의 실제 게시 승인은 별도다.
- `/404`에 대응하는 not-found는 정적 설명과 홈/프로젝트 복귀 링크만 제공한다. 게임 없음. 정적 호스트에서 실제 404 HTTP 응답·직접 상세 URL 새로고침을 검사한다.
- 상세 뒤로 가기는 browser history 의존 버튼 대신 `/#projects` 링크. breadcrumb “홈 → 프로젝트명”, 상세 목차는 해당 제목 anchor. 다음/이전 프로젝트는 초기 범위 제외.

[generateStaticParams](https://nextjs.org/docs/app/api-reference/functions/generate-static-params)로 빌드 시 경로를 생성한다. 경로 생성과 콘텐츠 공개 필터를 다른 목록으로 관리하지 않는다.

## 3. 미래 파일 구조·책임

```text
src/app/layout.tsx                 # ko, metadata 공통값, Header/Footer
src/app/page.tsx                   # 6섹션 합성 (Server)
src/app/projects/[slug]/page.tsx   # 정적 params, 상세, generateMetadata
src/app/not-found.tsx
src/app/robots.ts, sitemap.ts      # 공개 URL만 빌드 생성
src/app/globals.css                # semantic token·타이포·scope
src/components/layout/             # Header, Footer, Container
src/components/sections/           # Hero, About, Experience, Projects, Skills, Contact
src/components/projects/          # ProjectCard, ProjectDetail, RoleList, EvidenceSummary
src/components/ui/                # SectionHeading, ActionLink, Badge, EmptyState
src/components/projects/          # ProjectCard, ProjectDetail, ProjectFlow + flows.ts (2026-11-18)
src/components/layout/            # Header, Footer, Container, ThemeToggle (2026-11-18)
src/components/enhancements/      # RevealEnhancement.client.tsx (필요 시)
src/content/                      # profile.ts, experience.ts, projects.ts, skills.ts
src/lib/content/                  # types.ts, validate.ts, public-selectors.ts
src/lib/seo.ts                     # 공개 데이터만 받는 metadata builder
public/images/                    # 승인된 자산만
scripts/                          # 콘텐츠/공개 산출물 검증
tests/                            # content 검증·E2E·visual
```

루트 layout을 client로 바꾸지 않는다. Header/native details·프로젝트 카드·목차·푸터는 Server. optional RevealEnhancement만 Client이며 container selector/ID 등 최소 prop만 전달한다. 데이터 조회·공개 판단은 Client에서 하지 않는다. mobile details는 JS 없이 동작하며 anchor 선택 시 자동 닫기·Escape focus 복귀만 필요할 경우 작은 enhancement로 추가한다. 전역 Provider 없음.

## 4. 콘텐츠 타입과 공개 경계

논리 계약의 단일 기준은 [CONTENT_SPEC.md](CONTENT_SPEC.md) 7~9절이다. 아래는 그 계약을 구현할 기술 형태이며 별도 축약 계약이 아니다.

```ts
type FieldState = 'known' | 'missing' | 'notApplicable' | 'withheld' | 'notPerformed';
type Approval = 'pending' | 'approved' | 'private';
type EditorialState = 'draft' | 'review' | 'approved' | 'withheld';
type RoleState = 'direct' | 'shared' | 'none' | 'unknown';
type VerificationState = 'performed' | 'notPerformed' | 'unknown';
type PublicRole = { status: Exclude<RoleState, 'unknown'>; description: string };
type PublicProject = {
  id: string; slug: string; publicTitle: string;
  summary: string; roleSummary: string;
  overview: { purpose: string; audience: string; periodLabel: string; teamSize?: string };
  roles: Record<'frontend'|'backend'|'database'|'integration', PublicRole>;
  stack: { name: string; usage: string; version?: string }[];
  problem: string[];
  constraintsAndDecisions: { constraint: string; decision: string; owner: string; reason: string }[];
  implementation: string[];
  verification: { status: Exclude<VerificationState,'unknown'>; method?: string;
    conditions?: string; observations?: string; limitations: string };
  outcome: string; retrospective: string[];
  metrics?: { value: number; unit: string; measuredAt: string; environment: string;
    method: string; baseline: string; sourceLabel: string }[];
  links?: { label: string; href: string }[];
  media?: { src: string; alt: string; width: number; height: number; caption?: string }[];
};
type PublicProjectCard = Pick<PublicProject,
  'id'|'slug'|'publicTitle'|'summary'|'roleSummary'|'stack'> & {
  detailRef: string; outcomeSummary: string; thumbnail?: NonNullable<PublicProject['media']>[number];
  period?: string; tags?: string[];
};
```

카드 outcomeSummary는 승인된 상세 결과의 요약, detailRef=id. 카드/상세 수치·역할을 별도 사실로 복사하지 않는다. summary·roleSummary·outcomeSummary도 사용자 승인된 편집 요약이다. diagram은 승인된 media 또는 동일한 대체 설명을 가진 구조화 블록으로 표현한다. 임의 HTML/실행 코드·MDX 없음. 기간은 원래 연/월 정밀도·재직중 플래그를 구조화해 표시하며 오늘 날짜로 자동 추정하지 않는다.

profile은 Hero(displayName/role/headline/intro/primaryCTA/secondaryCTA), About(intro/fullstackContext/backendFocus), Contact(channels), 선택 resumeLink를 가진다. Experience는 id/organizationLabel/period/position/responsibilities/projectIds?, Skills는 id/name/usageContext/evidenceRefs/category?를 가진다. 공개 타입에도 필요한 근거 설명·검증 한계는 남지만 내부 evidence/disclosure 원문은 없다.

내부 편집 레코드는 `id, values, fieldStatus, evidence, disclosure, editorialState`를 필드 경로별로 기록한다. 레코드 approved만으로 통과하지 않고 필수 필드 known·근거 확인·필드/자산별 disclosure approved를 검사한다. 역할 unknown 실패; performed는 method/conditions/observations/limitations 필수, notPerformed는 실제 미실시 승인 문구와 한계 필수. metrics는 전체 측정 필드가 충족돼야 포함한다. 참고/근거 id가 private 사례를 가리키면 공개 사용 맥락 문구로 별도 승인받는다.

**편집→공개 과정:** 내부 docs/편집 자료 검토 → 사용자 승인 버전 기록 → allowlist로 공개 DTO 작성 → 타입/내용 validator → Server selectors → HTML/RSC/metadata. TypeScript 타입이나 CSS 숨김만으로 비공개가 제거됐다고 판단하지 않는다. 앱이 소비하는 src/content에는 공개 가능한 값만 들어간다. 내부 문서·reference-evidence는 public 폴더/배포 out으로 복사하지 않는다.

공개 validator는 필수값, 고유 ID/slug, 참조 무결성, CTA 대상, URL scheme(http/https/mailto 허용 범위), 필수 공개 승인 연결, 자산 존재/크기/alt, TODO 표식, 미완성 값, 수치 근거를 검사한다. 기존 승인 이후 변경은 재검토한다. 성능 수치를 자동 사실 판정하거나 사실성을 코드로 증명한다고 주장하지 않는다.

## 5. 빈 상태·미리보기

현재 실자료는 없으므로 공개 프로젝트 배열은 비어 있다. 이를 샘플 성과로 채우지 않는다. T0403에서는 타입/validator와 명시적 내부 placeholder 구조만 만들 수 있다. 개발 검토 모드는 NODE_ENV=development + 명시적 local flag로만 켜고 섹션별 “자료 미입력”/필드 이름을 보인다. production에서는 이 경로·데이터를 import하지 않고, placeholder marker가 out/JS/RSC에 남으면 실패한다. noindex는 공개 방지 수단이 아니다.

production 릴리스 모드는 여섯 필수 섹션, 최소1개 공개 상세 연결 프로젝트, 실제 연락1개 이상과 필수 필드를 검사해 부족 시 빌드를 실패시킨다. 기반 검증용 production 빌드는 별도 승인된 로컬 테스트 모드에서만 콘텐츠 필수성 검사 제외를 허용하며, 공개 승인 검사는 유지하고 배포 대상으로 취급하지 않는다. 모드·결과를 기록하고 릴리스 명령은 항상 엄격 검사한다. 이 예외는 이번 A02의 일반 기반 승인에 포함됐다고 간주하지 않는다. 필수 콘텐츠 검사 우회용 별도 모드는 미승인으로 보류하며, Phase 4에서는 실자료가 없는 빈 기반을 검증하는 구조와 최종 릴리스 검사를 구분하되 우회 모드를 자동 추가하지 않는다.

## 6. 자산·SEO

정적 export는 기본 런타임 Image Optimizer를 사용할 수 없으므로 승인 이미지를 사전 WebP/AVIF(필요 시 JPEG fallback)로 변환한다. 크기 variant 480/960/1440px 중 원본 이하만, width/height·sizes·srcset 지정한 picture/img를 기본으로 한다. next/image를 쓰면 unoptimized 또는 검증된 custom loader를 명시해야 하며 기본 loader에 의존하지 않는다. Hero 텍스트 LCP를 우선하며 모든 이미지 lazy가 기본, 실제 LCP 이미지가 생길 때만 eager/fetchpriority 선택. 프로젝트 이미지 없는 카드는 텍스트 카드.

시스템 폰트 기본 네트워크0. 커스텀 폰트 도입은 DESIGN_SPEC/예산 변경 승인 후. 레퍼런스 자산 재사용 없음.

root metadata: 승인 표기명 + Backend Developer 제목, 실제 소개 기반 description, lang=ko, favicon/OG 이미지 승인본. 상세 generateMetadata는 공개 selector의 제목·요약·승인된 이미지 또는 공통 OG를 사용한다. [Metadata API](https://nextjs.org/docs/app/getting-started/metadata-and-og-images)로 정의하고 각 상세 canonical/OG URL·sitemap은 승인된 site origin/basePath에서 만든다. 도메인 미확정 시 localhost를 canonical로 배포하지 않는다. draft/private slug는 metadata/sitemap에 넣지 않는다. staging/noindex와 release/index 정책을 분리하고 최종 도메인에서 확인한다. 구조화 데이터는 승인된 Person/CreativeWork 사실만 가능하며 초기 필수 아님.

## 7. 검증·남은 결정

정적 export의 호스트 하위 경로, 404 응답, 직접 상세 접속, 자산 URL은 배포 환경 선택 후 실증해야 한다. 테스트 체계는 [TEST_PLAN.md](TEST_PLAN.md), 작업별 의존성은 루트 TASKS.md가 소유한다. exact 버전·호스팅 계정·도메인은 미정이며 추정값을 확정으로 쓰지 않는다. T0304는 선택/대안/제약을 기록한 설계 완료이고 구현 승인·성능 달성·배포 환경 검증 완료가 아니다.


## 8. A02 범위 기록 — 2026-10-24

승인: App Router/TS/Tailwind·Server Component·정적 export·CSS/필요 최소 observer·토큰/공통 UI·타입/검증·미입력/미승인/private 처리·실자료 없이 동작하는 기반. 기존 설계와 일치한다. 완성형 6섹션/상세 화면·고급 인터랙션은 후속 작업이며 이번 기반 승인으로 구현하지 않는다.

Lucide는 설계 대안 기록을 유지하되 이번 명시 기술 목록에 없으므로 의존성 도입 승인으로 확대하지 않는다. 텍스트 공통 UI로 기반 진행 가능하다. 호스팅/도메인·실제 공개 콘텐츠·배포·커스텀 폰트·별도 production 검사 우회 예외는 미승인이다. exact 패키지/Node 버전은 T0401 실행 시 확인한다. G-IMPLEMENT READY는 위 기반에만 적용하고 앱 실행/빌드 검증 완료를 의미하지 않는다.
