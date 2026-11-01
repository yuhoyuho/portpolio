# Murmur 중심 포트폴리오 구현계획

작성: 2026-11-01. 현재 상태: 페이지 구현·정적 export·실제 화면 검증 완료. 아래는 원래 계획이며 상세 실행 결과와 공개 준비 잔여는 [검증 보고서](visual-validation/2026-11-01-murmur/REPORT.md) 및 [현재 작업 목록](TASKS.md)을 따른다. 현재 사용자 요청에서 프로젝트 범위는 Murmur 하나다. 기존 FIVLO/Deokhugam/Findex 자료는 보존하되 이번 공개 프로젝트 구성에 포함하지 않는다.

## 1. 목표와 완료 기준

채용 담당자는 첫 화면에서 이름·백엔드 직무·대표 프로젝트를 파악하고, 기술 면접관은 Murmur 상세에서 문제·판단·실제 담당 범위·코드 근거·검증 한계를 확인할 수 있어야 한다.

- 홈과 `/projects/murmur/`를 완성한다. 프로젝트 하나를 대표 사례로 크게 배치하며 빈 카드로 개수를 채우지 않는다.
- 기술명 나열보다 실제 문제 해결 사례 2~3개를 중심으로 설명한다.
- 실제 프로젝트 상세 200, 새로고침, 홈 왕복, 미존재 경로 404, production 정적 export까지 검증한다.
- 최종 화면·접근성·성능 결과와 미검증 항목을 기록한다. 공개 배포는 별도 실행 단계다.

## 2. 조사한 현재 상태

이번 계획은 포트폴리오 코드와 Murmur 로컬 checkout을 읽어 작성했다. 앱이나 테스트는 이번에 실행하지 않았다.

| 구분 | 확인 내용 | 근거 |
| --- | --- | --- |
| 포트폴리오 | Next.js/React/TypeScript/Tailwind, 정적 export, 홈/상세 골격 존재 | package.json, next.config.ts, src/app |
| 콘텐츠 | 프로필·경험·기술 데이터 존재, projects 배열은 비어 있음 | src/content/*.ts |
| 탐색 | 홈 6개 섹션과 고정 nav 목록. 프로젝트 부재와 UI가 연결되지 않음 | src/app/layout.tsx, page.tsx, PortfolioSections.tsx |
| 기존 결함 기록 | 빈 정적 params 관련 상세 HTTP500, production 콘텐츠 검사 차단 | docs/TASKS.md 및 기존 검증 보고서. 이번 재현 아님 |
| Murmur 기술 | Java21/Spring Boot/PostgreSQL, React Native/Expo | backend/build.gradle.kts, mobile/package.json |
| 중복 요청 | conversation 소유권 조회·FOR UPDATE, idempotency 비교, 활성 생성 검사 코드 존재 | PrimaryChatPersistence.prepare |
| AI 기반 | 생성 스트림, 기억, 대화 요약, OpenAI 어댑터 코드 존재 | GenerationStreamService, MemoryService, ConversationSummaryService, OpenAIProvider |
| 검증 기록 | Phase17은 CONDITIONAL_PASS, 실제 OpenAI 검증 DEFERRED | murmur/docs/phase17/REPORT.md, VERIFICATION.md |

Murmur 읽기 기준 HEAD는 `3f14637`이며 dirty 변경도 존재한다. 개인 기여·기간·팀 규모·공개 URL·출시 여부·운영 수치는 미확인이다. README의 초기 상태 설명은 최신 구현/Phase17 기록과 다르므로 단독 근거로 사용하지 않는다. 기존 검증 보고서의 PASS는 이번 재실행 결과가 아니다.

레퍼런스는 https://heavyrain39.github.io/portfolio/ 이다. 이전 턴의 실페이지 관찰과 docs/REFERENCE_ANALYSIS.md를 재사용한다. 큰 타이포, 여백, 모노 메타, 선과 섹션 리듬을 개인 브랜딩으로 해석한다. 포트폴리오 내부 게임은 구현하지 않으며 Murmur는 프로젝트 사례로 소개한다.

## 3. 정보 구조와 화면 방향

### 홈

제안 순서: Hero → 대표 프로젝트 Murmur → About → Experience → Skills → Contact.

기존 문서의 섹션 순서와 번호를 함께 갱신한다. 제목만 옮기고 내비게이션·테스트·문서 순서를 따로 두지 않는다.

- Hero: 이유호 / Backend Developer / 짧은 핵심 메시지 / 소개 / Murmur 보기 / 연락하기. 기존 긴 headline은 의미를 보존해 편집 초안을 만든다. 새 전문성 주장은 근거 확인 후 반영한다.
- Murmur: 한 줄 제품 설명, 실제 화면, 개인 역할 요약, 핵심 기술 3~5개, 사례 요약, 상세 링크. 데스크톱도 단일 대표 레이아웃을 사용하며 두 열 카드의 빈 공간을 만들지 않는다.
- About: 개발 관점과 경험을 짧게 연결한다. Hero와 같은 문장을 반복하지 않는다.
- Experience: 기존 프로젝트 기반 경험을 회사 경력으로 바꾸지 않는다. 이전 경험을 Murmur의 성과나 기술로 옮겨 적지 않는다.
- Skills: 기술명 → 사용 맥락 → 근거 링크. Murmur 근거와 기존 경험 근거를 구별하고, 점수·퍼센트·가상 숙련도는 쓰지 않는다.
- Contact: 이메일을 주요 행동, GitHub를 보조 행동으로 배치한다. 이력서가 준비되면 선택 링크로 추가하며 부재가 완성을 막지 않는다.

### Murmur 상세

1. 제목·제품 소개·실제 개발 상태·기간·담당 범위·공개 링크
2. 대표 화면 2~3개와 사용자 흐름 설명
3. 모바일 → API → DB / AI provider의 시스템 구성도
4. 핵심 문제 해결 사례 2~3개
5. 검증 방법·환경·관찰 결과·한계
6. 회고·남은 과제·홈 복귀

사례 공통 형식은 상황 → 실패 조건 → 선택한 방법 → 대안과 trade-off → 코드/테스트 근거 → 결과와 한계다. 상세의 요약·역할·결과는 홈과 같은 데이터를 사용한다. 데스크톱 목차, 모바일 상단 목차를 제공하고 긴 도식은 화면 폭에 맞게 단순화하거나 별도 확대 경로를 둔다.

### 사례 후보와 선정 조건

| 후보 | 조사할 질문 | 필요한 근거 |
| --- | --- | --- |
| 메시지 중복·동시성·재연결 | 재전송/동시 요청을 어떻게 구분하며 답장이 어디까지 복원되는가? | persistence/stream 코드, 실패 및 재시도 테스트, 재현 기록 |
| 장기 기억·대화 요약 | 컨텍스트를 어떻게 제한하고 사용자별 기억을 격리하는가? | memory/summary/prompt 경로, DB migration, 테스트 |
| AI 장애·관측 | provider 실패·usage 누락·감사 저장 실패가 답장에 어떤 영향을 주는가? | adapter/observability 코드, fixture 검사, Phase17 기록 |

후보는 구현 존재만 확인한 상태다. 사용자 기여와 설명 가능한 판단을 확인한 뒤 우선 두 개를 선정한다. 수치가 없으면 동작 검증으로 설명한다. Fake 응답 latency를 실제 OpenAI 성능이나 개선율로 게시하지 않는다.

### 시각·인터랙션

- 어두운 Hero/Contact, 밝은 본문, 초록 강조를 유지한다. Hero 격자 대비를 낮춘다.
- 긴 한국어 headline의 크기·폭·행간을 조정한다. 이름·직무·메시지의 시각적 역할을 구분한다.
- 본문은 읽기 폭을 제한하고 제목·메타·본문·주요 링크 위계를 통일한다.
- 헤더는 초기에는 일반 흐름으로 유지한다. 모바일 이름/메뉴를 한 줄에 두고 현재 위치·포커스를 명확하게 한다.
- 기존 native details 메뉴와 최소 JS enhancement를 재사용한다. hover에 필수 내용을 숨기지 않는다.
- 짧은 비반복 등장 효과만 사용하고 reduced-motion 및 JS 미실행에서 모든 내용을 읽을 수 있게 한다.
- 외부 폰트·애니메이션 라이브러리·테마 전환은 1차 완성에 필수로 추가하지 않는다.

## 4. 구현 순서와 작업별 완료 조건

| 순서 | 작업과 주요 파일 | 완료 조건 |
| --- | --- | --- |
| P01 | Murmur 근거/콘텐츠 초안: docs/content-intake 내 신규 문서 | 기능·개인 기여·검증·미확인 분리, 사례 두 개 선정, 기간/역할/링크 확인 목록 작성 |
| P02 | 화면 설계와 문서 정합성: DESIGN_SPEC, CONTENT_SPEC, COMPONENT_SPEC, TEST_PLAN | 홈/상세의 desktop/mobile 배치와 상태, 섹션 순서·번호·CTA 일치 |
| P03 | Murmur 데이터 연결: src/content/projects.ts, 기존 receipt/validator/selector | 사실에 근거한 실제 레코드 1개, 공개 DTO 충족, 미확인 내용을 임의 확정하지 않음 |
| P04 | 홈 리디자인: globals.css, Header, PortfolioSections, ProjectCard, page/layout | 대표 사례 1개에 맞는 배치, 긴 제목/모바일 메뉴 정상, 모든 CTA 유효 |
| P05 | 상세 완성: ProjectDetail, projects/[slug]/page.tsx, public 자산 | 실제 Murmur 상세·목차·도식·이미지·근거·회고, 홈 내용과 일치 |
| P06 | 모션/접근성 마감: HomeEnhancement, 공통 UI | 키보드·메뉴 포커스·현재 위치·reduced-motion·JS off 정상 |
| P07 | 실제 데이터로 품질 검증과 결함 수정 | 아래 필수 검사 통과, 기존 상세 실패 해소를 재현 결과로 확인 |
| P08 | 공개 준비: metadata/OG/favicon/robots/sitemap, 호스트 설정 | 실제 제목·설명·도메인 반영, export 산출물 검사, 배포 가능한 상태 |

의존성: P01 → P02/P03 → P04/P05 → P06 → P07 → P08. 각 작업은 작은 변경 단위로 진행하고, 화면/동작 변경 전에 설치된 Next.js 로컬 가이드를 읽는다. 새 타입·프레임워크·추상화는 기존 계약으로 표현할 수 없는 실제 필요가 확인될 때만 도입한다.

Murmur 저장소는 이번 작업에서 읽기만 한다. 데모를 위해 API key를 포트폴리오에 연결하지 않는다. 정적 스크린샷·짧은 사용자 조작 영상 등 실제 자산으로 소개하며 실제 provider/데모 상태를 표시한다. 캡처에는 테스트 계정과 공개 가능한 데이터만 쓴다.

## 5. 검증 계획

- 기본 명령: `npm run validate:content`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run test:e2e`, `npm run build`.
- 라우트: 홈 → Murmur → 홈, `/projects/murmur/` 직접 새로고침, unknown slug 404. production export와 정적 서버에서도 확인한다. 기존 HTTP500이 프로젝트 추가만으로 해결된다고 가정하지 않는다.
- 실제 화면: 320/390/768/1024/1440px에서 Hero, 메뉴, 대표 프로젝트, 상세, Contact 검토. visual-validation 스킬 적용 및 증거 저장.
- 접근성: 키보드 순서/메뉴 Escape/포커스 복귀, 200% 확대, 텍스트·컨트롤 대비, 이미지 alt, reduced-motion, JS off, 가능 환경에서 VoiceOver 및 교차 브라우저.
- 자산: 모든 이미지200, 크기 예약, lazy loading, 도식의 모바일 가독성, 링크 목적지 검사.
- production 성능: 홈/상세 Lighthouse 각 3회, 중앙값 및 환경 기록. 목표 performance90 이상, accessibility95 이상, LCP2.5초 이하, CLS0.1 이하. 실측 전 달성 주장 금지.
- 산출물: HTML/JS/metadata/자산에 내부 경로·미공개 자료·테스트 데이터가 포함되지 않는지 확인.
- SEO: 도메인 확정 후 canonical/OG/sitemap/robots를 정합성 있게 변경한다. 현재 noindex를 무작정 먼저 해제하지 않는다.

불가능한 검사는 사유와 대체 검사의 한계를 남긴다. 테스트를 삭제하거나 실패 기대값을 완화해서 완료 처리하지 않는다. Murmur의 기존 테스트 결과와 포트폴리오 자체 테스트 결과를 섞지 않는다.

## 6. 미확인 입력과 진행 원칙

공개 콘텐츠 확정에 필요한 항목: Murmur 개발 기간·팀 규모·본인 담당과 AI 도구 활용 범위·직접 내린 결정·공개 GitHub/실행 주소·스크린샷 사용 범위·실제 provider 검증/출시 상태·회고. 로컬 폴더 접근 가능성을 공개 URL 존재로 해석하지 않는다.

입력 대기와 무관한 레이아웃·공통 UI·검증 준비는 진행할 수 있다. 기존 receipt와 공개 검사에 필요한 내용 확인은 구체적인 검토본을 만든 뒤 한 번에 받는다. 과거 문서의 단계별 실행 요청 문구 때문에 이번 범위 작업마다 재승인을 요청하지 않는다. 실제 배포는 별도 요청 시 진행한다.

## 7. 문서 관리와 이번 변경 범위

- 계획 작성 턴에는 계획 문서와 docs/TASKS.md 연결만 작성했다. 이후 사용자의 페이지 완성 요청으로 포트폴리오 소스를 구현했으며, 패키지·Murmur 소스는 수정하지 않았다.
- 기존 프로젝트 자료와 dirty 변경은 보존한다.
- 구현 시 docs/TASKS.md에는 남은 작업, docs/PROGRESS.md에는 실제 완료/검증만 기록한다. 루트 TASKS.md의 진척과 맞춘다.
- 과거 보고서는 이력으로 보존하고 최신 상태 요약에서 현재 판단을 명확히 한다. 계획 체크박스를 구현 완료로 표시하지 않는다.
