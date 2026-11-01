# FIVLO 상세 콘텐츠 검토본 v1

상태: **review / 공개 BLOCKED**. Phase 7-B 중 FIVLO만 대상. 아래 새 문장은 공개 승인이 아니다. `src/content`나 `public`에 초안을 넣지 않았다. 기존 DTO·8블록·필수 역할·승인 receipt·정적 Export 게이트를 유지한다.

## 근거와 조사 범위

- U1: 이번 사용자 요청의 기본 정보와 Spring Batch 경험 직접 확인 진술. 사실 확인과 새 편집 문구의 공개 승인을 구분한다.
- U0: [기존 수령 장부](CONTENT.md), [기존 승인](approval.json). 기존 제공 표현·명칭·링크 승인만 승계한다.
- C1: 로컬 `/Users/lyh/Desktop/fivlo/fivlo_backend`, HEAD `dbd5073bdcdef82d2a7aeb33508cb6785bd13fa8`, `git status --short` 출력 없음. 공개 원격 `git ls-remote https://github.com/yuhoyuho/fivlo_backend.git HEAD`와 일치. 최초 sandbox DNS 실패 후 승인된 재조회 성공. 파일 정적 조사이며 앱 실행·DB 처리·기여도 감사가 아니다. 2025년 실험 소스와 현재 HEAD가 같다는 증거는 없다.
- T1: [Spring Batch 공식 Chunk 설명](https://docs.spring.io/spring-batch/reference/step/chunk-oriented-processing.html). 처리 구조의 일반론만 참조한다. 조회 문서는 6.0.6이며 프로젝트 의존성은 Boot 3.5.4 관리 하의 Batch다. 버전별 동작·복구 성공을 증명하지 않는다.

코드 근거 링크는 모두 위 커밋에 고정한다. 이하 경로는 저장소 루트 기준이다.

| 항목 | 정적 확인 사실 / 한계 |
| --- | --- |
| Job/Step | [BatchConfig.java](https://github.com/yuhoyuho/fivlo_backend/blob/dbd5073bdcdef82d2a7aeb33508cb6785bd13fa8/src/main/java/com/fivlo/fivlo_backend/config/BatchConfig.java) `userManagementJob`이 `deactivateUserStep` → `hardDeleteUserStep` 순서로 연결됨 |
| Reader | 두 `@StepScope` `JpaPagingItemReader`. DEACTIVATED + deactivatedAt 1년 이전, DELETED + updatedAt 3년 이전 조건을 각각 조회. 실제 대상 건수·누락 없는 처리·실험 데이터 종류는 미확인 |
| Processor/Writer | 첫 Processor가 DELETED로 상태 변경, Writer가 `userRepository.saveAll`. 두 번째 Processor는 로그 후 객체 반환, Writer는 `deleteAllInBatch`. 메서드 존재를 쿼리 최적화 성과로 해석하지 않음 |
| Chunk/트랜잭션 | 현재 코드 `CHUNK_SIZE = 1000`, Reader pageSize에도 같은 상수, Step의 `chunk(CHUNK_SIZE, transactionManager)`에 주입된 `PlatformTransactionManager` 전달. 이것은 현재 설정일 뿐 과거 실험값·최적값이 아님. 격리수준·전파속성·실제 커밋 횟수·복구 검증 미확인 |
| 실행 | [UserManagementScheduler.java](https://github.com/yuhoyuho/fivlo_backend/blob/dbd5073bdcdef82d2a7aeb33508cb6785bd13fa8/src/main/java/com/fivlo/fivlo_backend/common/scheduler/UserManagementScheduler.java) cron `0 0 4 * * *`, runTime 파라미터로 JobLauncher 호출. Application에 EnableScheduling. 시간대·운영 실행 이력·자동 실행과의 중복 여부 미검증 |
| 테스트/측정 | src/test의 contextLoads 및 Testcontainers 구성 확인. 추적 파일 목록에서 Batch 전용 테스트·Chunk별 시간/CPU 기록 찾지 못함. PerformanceMetricsController는 AI/캐시/세션 통계용이며 Batch 실험 근거로 사용하지 않음. 저장소 전체 이력·외부 문서는 조사하지 않아 자료 부재를 단정하지 않음 |
| Redis 인증 | RefreshEntity의 RedisHash·TTL, RefreshRepository, UserService.reissue의 JWT 검사/저장 토큰 비교/갱신 및 logout 삭제 확인. 실제 로그인 성공·보안 적합성·개인 담당 범위는 증명하지 않음 |
| Flyway/DB | build.gradle의 PostgreSQL 드라이버·Flyway PostgreSQL 모듈, application.properties의 Flyway 활성화/경로/validate 설정, V1~V8 migration 및 V5 PostGIS 확인. 제공 스택 MySQL과 불일치. 실제 당시 DB/전환 이력 사용자 확인 필요 |
| Docker/CI/CD | Dockerfile의 Gradle/JDK17 빌드→JRE17 실행, build -x test, compose의 PostgreSQL/PostGIS·Redis 확인. 현재 추적 파일에 .github/workflows 없음. EC2/GitHub Actions 구축은 U0/U1 진술이며 코드 검증 완료로 표시하지 않음 |

## 기존 상세 계약에 매핑한 초안

아래 인용문은 검토용 문장이다. **신규 코드 설명·설계 해석·성과 해석·회고는 모두 공개 pending**이며, 기존 승인 사실과 결합했다고 승인된 문장으로 바꾸지 않는다.

### Overview → overview / summary

> FIVLO는 사용자의 루틴과 일정을 관리하고 AI 기반 맞춤 일정 추천 기능을 제공하는 애플리케이션입니다. 2025.07부터 2025.09까지 Backend 2명, Frontend 1명으로 구성된 3인 팀에서 Backend Developer로 참여했습니다.

근거 U0/U1. audience 후보: “루틴과 일정을 관리하려는 사용자”. 기존 제공 사실의 편집 표현. 명칭·기간·팀·직무·소개는 승인 범위이나 이 검토본 전체 승인을 의미하지 않는다.

### Role & Responsibilities → roleSummary / roles

> 백엔드 개발자로 참여했으며 Spring Batch 관련 개발을 전반적으로 담당했습니다. 약 10만 건을 대상으로 Chunk 크기를 바꾸며 처리 시간과 CPU 사용률을 비교하는 실험을 진행했습니다.

근거 U1. backend 설명에 사용할 수 있으나 전반 담당을 단독 설계/단독 구현으로 확대하지 않는다. backend direct/shared와 frontend/database/integration 상태·설명은 미확인이다. JWT·Redis·Gemini·외부 API/Firebase·Flyway·배포는 프로젝트 구현 목록과 개인 담당 범위를 별도로 확인한다. 팀 구성으로 Frontend none을 만들지 않는다.

### Technical Challenge → problem / constraintsAndDecisions

> 데이터 규모 때문에 Spring Batch가 반드시 필요하다고 판단한 것은 아닙니다. Spring Batch의 처리 구조를 직접 경험하고 학습하기 위해 도입했고, Chunk 크기에 따라 처리 시간과 CPU 사용률이 어떻게 달라지는지 비교했습니다.

근거 U1. problem은 운영 장애나 병목이 아닌 학습·실험 과제다. decision 후보는 “Spring Batch로 Chunk 처리 구조를 구현하고 크기별 실험 진행”, reason은 “처리 구조 경험과 학습”. 실제 의사결정 owner와 팀 합의·제약은 미확인으로 남긴다. 사용자 담당 진술을 최종 도입 결정권으로 바꾸지 않는다.

### Design & Implementation → implementation

> 현재 저장소의 계정 관리 Job은 상태 변경 Step 이후 영구 삭제 Step을 실행하도록 구성되어 있습니다. 각 Step은 JpaPagingItemReader로 조건에 맞는 사용자를 읽고, Processor로 항목을 처리한 뒤 Writer에 전달합니다. 상태 변경 Writer는 saveAll을, 영구 삭제 Writer는 deleteAllInBatch를 호출합니다. 두 Step은 Chunk 설정에 트랜잭션 매니저를 전달합니다.

근거 C1. **코드 설명 신규 편집 pending**. 현재 코드 흐름과 약 10만 건 실험이 동일 작업이었는지는 미확인. 공개 초안에는 구체 Chunk 값·최적값·쿼리 최적화·병렬 처리 성과를 넣지 않았다. Reader가 조회 조건을 Writer에서 변경하는 구조의 정합성은 실행 검증하지 않았으므로 누락 없이 처리했다고 주장하지 않는다.

### Validation → verification / outcome / outcomeSummary

> 약 10만 건의 데이터를 처리하는 실험에서 Chunk 크기를 변경하며 처리 시간과 CPU 사용률을 비교했습니다. 현재 측정 기록이 없어 수치별 차이, 최적 설정 및 성능 개선율을 검증할 수 없습니다.

근거 U1. verification.status 후보는 performed(실험 수행 진술). method=Chunk 변경 후 처리 시간·CPU 사용률 비교. conditions=약 10만 건, 하드웨어/DB/데이터 종류/시점/반복 횟수/측정 도구는 미확인. observations는 비교를 수행했다는 사실까지이며 특정 크기에서 CPU나 시간이 줄었다고 쓰지 않는다. limitations=측정 기록·정확한 설정값·재현 조건 미확보. outcome 후보 “Chunk 처리 구조를 구현하고 크기별 측정을 경험했으며 정량 효과는 현재 검증하지 못했습니다.” outcomeSummary 후보 “Chunk 크기별 처리 시간·CPU 비교 경험, 정량 효과 검증 자료 없음.” 신규 결과 요약은 공개 pending. metrics는 생성하지 않는다.

### Trade-offs → constraintsAndDecisions / implementation에 포함할 검토 문구

> Chunk 처리는 읽기·가공·쓰기 책임과 트랜잭션 경계를 명시적으로 나누는 구조를 제공합니다. 반면 Job·Step·실행 메타데이터·트랜잭션 설정을 관리하는 복잡도가 추가됩니다. Chunk 크기는 커밋 빈도와 한 번에 보유하는 데이터 및 실패 시 재처리 범위에 영향을 줄 수 있으므로 실제 환경에서 비교해야 합니다.

근거 T1 및 기술적 해석, **실제 프로젝트 관찰 결과 아님 / 공개 pending**. 큰 Chunk가 반드시 빠르거나 CPU를 줄인다고 쓰지 않는다. 장애 복구/재시작 기능을 활용·검증했다는 주장도 하지 않는다. 별도 새 DTO/블록은 만들지 않고 승인 후 기존 판단·구현 필드에 배치한다.

### Retrospective → retrospective

> 다음에 배치 기술 도입을 판단할 때는 데이터 규모뿐 아니라 처리 주기, 장애 복구 요구사항, 운영 복잡도를 함께 검토하려고 합니다. 실험 결과를 설명하고 재현할 수 있도록 설정값·측정 환경·실행별 기록도 함께 남기려 합니다.

**편집 제안 / 실제 사용자 회고 미확인 / 공개 pending**. 사용자가 실제 배운 점이라고 단정하지 않고 별도 확인·문구 승인을 받는다. 장애 복구를 수행했다거나 측정 기록 체계를 이미 개선했다는 뜻이 아니다.

## 필드별 공개 판정과 연결 계획

| 필드 | 사실/승인 상태 | 연결 판정 |
| --- | --- | --- |
| id/publicTitle/overview 기본 정보·GitHub | U0/U1, 기존 제공 사실 승인 | 단독 공개 상세가 성립하지 않아 레코드 보류 |
| roles | Batch 전반 담당 U1 확인, 네 영역 status/설명 미완성 | BLOCKED, unknown을 none/direct/shared로 추정 금지 |
| stack | 주요 기술 U0/U1, DB 불일치·개인 범위 확인 필요 | 상세 사용 목적 확정 전 보류 |
| problem/constraintsAndDecisions | 학습 도입 U1, owner 미확인·새 설계 해석 pending | BLOCKED |
| implementation | C1 정적 사실, 실험과 연결 관계·개인 경계 미확인, 새 문장 pending | BLOCKED |
| verification/outcome/outcomeSummary | U1 실험 수행, 기록 없음, 신규 결과 해석 pending | BLOCKED, 수치/최적값 공개 금지 |
| retrospective | 실제 경험 확인 없음, 신규 편집 제안 | BLOCKED |
| metrics | 이전 시간·개선율의 측정 근거 없음 | 공개 제외, 기존 내부 M01만 보존 |

현재 `projects=[]` 유지. 카드·상세·metadata·generateStaticParams에 FIVLO 및 다른 두 프로젝트를 추가하지 않는다. 승인 후 기존 PublicProject → selector → ProjectCard/ProjectDetail 경로로만 연결하고 exact DTO digest/approvedPaths/evidencePaths를 생성한다. 부분 승인 사실만으로 필수 상세 게이트를 우회하지 않는다.

## 사용자 확인이 필요한 사항

1. 네 역할 영역의 direct/shared/none와 구체 담당, 도입 결정 주체·팀 합의/제약.
2. 약 10만 건 실험의 대상이 위 계정 관리 Job인지, 현재 코드와 실험 코드의 관계. 기억나는 측정 도구/환경만 제공하면 되고 숫자를 복원할 필요는 없다.
3. MySQL 사용 시기·PostgreSQL 전환 여부, GitHub Actions 구성의 다른 브랜치/저장소 존재 여부. 실제 배포 성공을 코드 존재로 대체하지 않는다.
4. 위 설계·결과 요약·Trade-offs·회고 문장이 실제 경험과 맞는지 및 **FIVLO 검토본 v1 문구의 명시적 공개 승인**. 수정 시 승인 대상 버전도 갱신한다.

검증 결과는 [FIVLO 검증 기록](FIVLO_VALIDATION.md)에 별도 기록한다. Phase 7-B 전체 완료·Phase 8 진입·배포 승인을 의미하지 않는다.
