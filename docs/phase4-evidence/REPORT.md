# Phase 4 실행 결과 — 2026-10-24 KST

## 판정

| 태스크 | 상태 | 실제 근거 |
| --- | --- | --- |
| T0401 초기화 | DONE | 루트에 수동 초기화, 기존 파일 보존, npm install exit0, dev Ready 및 HTTP200, 버전 고정/lockfile |
| T0402 디자인·레이아웃 | DONE | semantic CSS/역상 scope/간격/타이포/반응형/포커스/reduce, Server Layout·Header/Footer·공통 UI, 12개 폭 골격 검증 |
| T0403 콘텐츠 타입 | DONE | 공개 DTO와 편집 타입 분리, 빈 실제 데이터, runtime allowlist/필드 승인·근거·digest·필수/참조 검사, 단위8개 PASS |
| T0404 검증 기반 | BLOCKED | scripts/Playwright 구성 완료, lint/typecheck/단위/E2E PASS. 엄격 production export는 실제 필수 자료 부족으로 차단, 전체 완료 처리하지 않음 |

Phase 4 전체 게이트는 미충족. Phase 5 자동 착수하지 않음. 실제 자료/공개 승인의 T0203/T0205와 필수 콘텐츠가 필요하다. production 우회 모드는 추가하지 않았다.

## 생성 구조

```text
src/app/                         layout, page(기반 골격), not-found, globals.css
src/components/layout/           Container, Header, Footer
src/components/ui/               SectionHeading, ActionLink/Button, Badge, EmptyState
src/components/projects/         ProjectCard
src/content/                     profile(null), experience/projects/skills(빈 배열), index
src/lib/content/                 types, schema, validate, public-selectors
scripts/                         validate-content.ts, inspect-foundation.mjs
tests/                           content.test.ts, e2e/foundation.spec.ts
next.config.ts                   output:export, trailingSlash, unoptimized 이미지
postcss.config.mjs                Tailwind v4
eslint.config.mjs, tsconfig.json, playwright.config.ts
package.json, package-lock.json, .nvmrc, .env.example
```

완성형 6섹션·상세 라우트/화면·고급 모션·실제 콘텐츠는 없다. 현재 Header는 연결된 섹션이 없어 navItems=[]로 구성하여 깨진 앵커를 만들지 않는다. Header의 native details 기반은 구현했지만 실제 항목을 연결한 메뉴 회귀는 후속 검증이다. ProjectCard는 공개 selector의 DTO만 받는 기반이며 현재 홈에 가짜 카드를 표시하지 않는다.

상세가 없는 Phase 4에 빈 `[slug]` 라우트를 만들지 않았다. selectStaticProjectParams()는 공개 프로젝트만 반환하며 현재 []임을 테스트했다. Phase 5에서 generateStaticParams/dynamicParams=false와 연결하고 실제 공개 slug/unknown URL의 export를 재검증해야 한다. 현재 /unknown/ 404는 개발 서버 결과이며 정적 호스트 검증이 아니다.

## 설치 환경과 패키지

Node24.22.1, npm11.19.1, macOS arm64. Next engines >=20.9.0 충족, 프로젝트는 Node24 계열로 제한. 정확 버전은 package.json/lockfile과 packages.txt 참조.

- 런타임: next16.4.3, react/react-dom19.3.1 — App Router/Server Component.
- 스타일: tailwindcss/@tailwindcss/postcss4.3.3 — 승인된 CSS semantic 토큰과 utility 연결.
- 타입: typescript6.0.3, @types/node26.6.5, @types/react 및 @types/react-dom19.3.0.
- lint: eslint9.39.5, eslint-config-next16.4.3. 설치 시 ESLint9 지원 종료 경고가 있었다. Next 권장 설정과 현재 lint 실증을 기록하며 향후 호환 major 갱신 검토는 별도다.
- E2E: @playwright/test1.64.1 — T0404 필수. 새 브라우저 다운로드 없이 설치된 Chrome155.0.8059.85 사용.
- Node 내장 test runner 사용. 별도 단위 테스트 라이브러리 없음.
- Lucide/Motion/CMS/상태 관리/커스텀 폰트 추가 없음.

npm install: 362개 전이 패키지 설치, audit 취약점0. unrs-resolver postinstall에 npm allowScripts 경고가 있었으나 lint/dev/compile 실제 실행 성공. package-lock-only 재실행 exit0. 모든 직접 의존성 exact 고정.

공식 근거: [Next 설치](https://nextjs.org/docs/app/getting-started/installation), [정적 export](https://nextjs.org/docs/app/guides/static-exports), [Tailwind Next 설정](https://tailwindcss.com/docs/installation/framework-guides/nextjs). npm registry 버전/engines와 설치된 Next 내장 installation/server-client/static-exports 문서도 대조했다.

## 실행 결과

| 명령 | exit | 결과/로그 |
| --- | --- | --- |
| npm install | 0 | 설치 완료; 위 경고 기록 |
| npm install --package-lock-only | 0 | install.txt |
| npm run dev -- --hostname 127.0.0.1 | 실행 성공 | Ready152ms, http://127.0.0.1:3000 HTTP200 |
| npm run lint | 0 | lint.txt, 최종 오류/경고0 |
| npm run typecheck | 0 | typecheck.txt |
| npm test | 0 | test.txt, 8/8 |
| npm run test:e2e | 0 | e2e.txt, desktop/mobile 2/2 |
| node scripts/inspect-foundation.mjs | 0 | visual.txt, measurements.json 및 PNG |
| npm run build | 1 | build.txt, CONTENT_GATE_BLOCKED |
| npx next build | 1 | direct-build.txt, 컴파일·타입 PASS 후 prerender 콘텐츠 게이트 차단 |
| git diff --check | 0 | 최종 실행 기록 |

최초 lint는 a 홈 링크 오류/설정·이미지 경고가 있었고 Link·Image(unoptimized)·named config로 수정했다. 최초 E2E는 headless shell 미설치로 실패하여 설치된 Chrome 채널로 수정 후2/2 통과했다. MCP browser_navigate는 프로필 점유 오류로 실패, 반복 점유 해제 없이 Playwright CLI를 대체 사용했다. 최초 화면 수집의 favicon404는 빈 data SVG 아이콘 메타데이터로 해결 후 home 오류/실패 요청0을 재검증했다. 개인 로고/OG 자산을 생성한 것은 아니다.

production 차단: 승인된 Hero/About/Contact profile 없음, Experience/Projects/Skills 없음. npm preflight와 RootLayout production guard 양쪽이 동일 정책을 적용한다. 직접 next build도 우회되지 않았다. export 완료/out 배포 가능으로 보고하지 않는다. 정적 경로 생성·배포 산출물 유출·호스트 basePath/직접 상세 새로고침 검사는 콘텐츠 확보 후 가능하다.

## 데이터 공개 경계

src/content에는 공개값만 허용하고 미입력은 null/[]로 둔다. 편집 레코드 타입은 구현했지만 원문/초안/private 데이터를 앱에 넣는 저장소는 만들지 않았다. 공개값 receipt는 exact JSON digest·승인 field path·확인 근거/편집 검토 path·버전을 요구하며, 레코드/필드 pending이나 내부 키는 runtime schema가 거부한다. 이 receipt는 사용자 승인 후 수동 작성할 검토 기록이며 암호학적으로 사용자 신원/사실성을 증명하지 않는다. 실제 편집→DTO 작성은 사용자 자료를 검토하고 allowlist로 옮기는 과정이 필요하다.

검사 범위: 누락 필드/unknown 역할/검증 조건·한계, notPerformed 정직한 문구, 중복ID/slug, 공개 프로젝트 참조, 링크 scheme/앵커, 자산 파일·크기·alt, 수치 측정 필드, TODO/placeholder, 임의 extra/private 속성, 승인 후 값 변경. 선택값 생략·수치0은 missing으로 바꾸지 않는다. private 프로젝트를 가리키는 Skill은 승인된 statement 설명으로 다시 작성해야 한다.

EmptyState는 NODE_ENV=development 및 LOCAL_CONTENT_PREVIEW=1 둘 다 있어야 보인다. `.env.example`은 자동 활성화하지 않으며 필요 시 로컬 env로 복사한다. production placeholder 출력 분기는 비활성이고 빌드 자체도 필수 자료 전까지 실패한다. 산출물 전체 유출 스캔 성공은 아직 주장할 수 없다.

## 보존 및 변경

기존 .agents/문서/Git 변경을 삭제·되돌리지 않았다. 앱·설정·테스트·증거 신규 생성, TASKS.md/docs/TASKS.md/docs/PROGRESS.md/README.md 갱신. next dev가 AGENTS.md에 관리 블록을 자동 추가한 것을 generate-agent-files.js에서 확인했고 기존 지침 원문은 보존했다. Phase 3 기존 설계/승인 내용은 수정하지 않았다. commit/push/배포 없음.
