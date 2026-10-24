# 작업 목록 및 잔여 조사

진척의 단일 기준은 [루트 TASKS.md](../TASKS.md)다. 이 파일은 잔여 질문·차단 항목·예정 작업을 관리한다.

## Phase 1 종료 (2026-10-24)

T0101~T0106 DONE(6/6). [분석 보고서](REFERENCE_ANALYSIS.md) 7절에 작업별 수용 기준 검증을 기록했다. REA 우선으로 공개 번들을 분석한 뒤 Playwright로 대조했다. 원본 전체 복원 완료라는 뜻은 아니다.

## 차단 및 미검증 항목

| ID | 상태 | 잔여 항목 / 해제 조건 |
| --- | --- | --- |
| B01 | BLOCKED | REA vendor 번들 worker heap 소진 및 semantic graph 한도/동적 호출. 전체 호출 그래프를 요구할 때 해당 파일만 지원 예산으로 좁혀 추가 분석. 핵심 페이지 함수·시각 후보 분석 근거는 확보됨 |
| B02 | BLOCKED | Wakaru recovery는 현 macOS에서 unavailable. 원본 이름/모듈 복원이 필요하면 Linux x64 + 제공된 Wakaru/prlimit 환경 필요. 무단 설치하지 않음 |
| D01 | BLOCKED | 후보 채택·개인 브랜딩·실제 경력/프로젝트/연락처는 사용자 정보 및 Phase 2/3 승인 필요. 임의 결정 금지 |
| U01/U02 | 미확인 | exact 패키지 버전/원본 TypeScript/빌드 설정/소스맵, inline JS 전체 자동 분석 |
| U03 | 미검증 | 모든 reduced-motion 경로·대비·보조공학·키보드 순서·태블릿 및 breakpoint 경계. 구현 시 독자 명세로 검증 |
| U04 | 미검증 | 404 도착·외부 링크/영상 재생·발송·AUTO 시간 경계 및 query 우선순위. 현재 분석을 전수 정상 판정으로 읽지 않음 |

## 이후 예정 작업 (착수하지 않음)

- [ ] 사용자 요청 후 Phase 2: 실제 타깃·메시지·콘텐츠 및 공개 범위 승인
- [ ] Phase 3: 개인 브랜딩 디자인/기술/모션·접근성 명세 확정
- [ ] 승인된 범위에서 Next.js/TypeScript/Tailwind 앱 구성 및 구현
- [ ] 구현 후 visual-validation Skill로 화면·상호작용 검증

현재 앱 구현은 없다. lint/typecheck/build를 실행할 package.json이나 스크립트가 없다.
