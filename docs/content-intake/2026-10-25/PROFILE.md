# Hero/About/Contact 연결 — 2026-10-25

출처는 같은 채팅에서 사용자가 제공한 게시 문구와 “이메일은 leeyuho123@naver.com으로 넣어줘”라는 지시다. 표기명 이유호·Backend Developer·Hero 제목/소개·About4문단·Contact소개와 GitHub/이메일을 연결했다. 사실 근거는 사용자 진술이며 외부 실무 감사 결과가 아니다. GitHub 제공 프로필 페이지 조회 가능을 확인했지만 메일 발송은 하지 않았다.

## 반영

- Hero: 제공 headline/intro·표기명, 기존 프로젝트/연락 섹션 CTA 유지.
- About: 인사→개발 경험(ERP·물류/팀 프로젝트)→외부연동/DB/배치/인증/배포 경험→문제 분석/검증 지향 문구를 기존 intro/fullstackContext/backendFocus/workingPrinciples에 원문으로 매핑했다. 새로운 회사명·재직기간·프론트엔드 수행 범위를 생성하지 않았다.
- Contact: 제공 소개, GitHub `https://github.com/yuhoyuho`, 이메일 `mailto:leeyuho123@naver.com`. `공개할 이메일 주소 확인 필요` 표식은 공개 값에 넣지 않았다.
- 소개를 누락하지 않도록 optional contact.intro를 타입·런타임 allowlist·서버 UI에 추가했다. 필드별 승인/근거/digest 검사는 그대로다. [승인 버전](profile-approval.json)은 `user-approved-2026-10-25-profile-v1`이다.

## 검증

- lint/typecheck exit0, 단위15 PASS. optional intro의 승인 경로가 없을 때 거부하는 검사와 실제 이메일을 검사했다. 기존 프로젝트 fixture가 실제 profile을 상속해 release 완성본으로 바뀐 초기 실패는 fixture의 profile=null을 명시하여 원래 “불완전 데이터” 조건을 보존했다. 초기 단위 로그도 남겼다.
- 첫 타입 검사는 `.next/dev/types/routes.d 2.ts`의 중복 LayoutProps로 실패했다. 동일 위치의 `* 2.ts` 생성물4개가 원본과 바이트 동일하고 gitignored임을 확인한 뒤 profile-evidence/generated-duplicates에 .txt로 보존하고 중복 생성물만 제거했다. tsconfig/정책/앱 타입 검사를 우회하지 않았고 재검사 exit0이다.
- 전체 Playwright34 PASS/2 FAIL/2 SKIP(exit1). 실패는 기존 P5-R01 기대404/실제500 desktop/mobile, 기존 assertion 보존. SKIP2도 기존 모바일 중복 제외다.
- npm build exit1, **projects: required 하나**로 strict preflight 차단. profile 누락은 해소됐다. 실제 상세/Export 성공으로 처리하지 않는다.
- 별도 inspect.mjs로320/390/768/1440에서 실제 headline/About/Contact소개·header이름·GitHub·mailto href 및 가로넘침0을 assertion 검사했다. 390/1440 section PNG를 저장하고 모바일 Hero/About/Contact를 이미지 도구로 육안 검토했다. 서버 전송/메일 발송이나 외부 서비스 성공까지 검사한 것은 아니다.
- git diff --check 실행. 기존 production/프로젝트 필수 조건과 Phase7 태스크 완료 기준 유지. 타엔진/VoiceOver/실기기/production Lighthouse/preview 재실행은 이번 범위에서 수행하지 않았다. Phase8/배포 없음.

[단위](profile-evidence/unit.txt) · [타입](profile-evidence/typecheck.txt) · [lint](profile-evidence/lint.txt) · [전체 E2E](profile-evidence/playwright.txt) · [build](profile-evidence/build.txt) · [뷰포트 관측](profile-evidence/profile-ui.json) · [Hero390](profile-evidence/hero-390.png) · [About390](profile-evidence/about-390.png) · [Contact390](profile-evidence/contact-390.png)
