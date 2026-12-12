# StayGate·TripRush 채용 포트폴리오 검증

2026-12-12, GitHub `main` `b0bf873`에 이번 콘텐츠 변경을 합친 정적 export를 `http://127.0.0.1:43135`에서 확인했다. Playwright MCP의 Chrome 159.0.8154.58로 데스크톱 1440×900 라이트, 모바일 390×844 다크를 캡처했다. 캡처에서는 모션을 줄였고, 일반 모션·테마·JavaScript 비활성화 조건은 E2E로 확인했다.

## 공고와 프로젝트 근거

사용자가 제공한 GitHub 주소는 저장소 목록이다. 지원 직무는 로컬 TripRush `PROJECT_PLAN.md` 1절에 연결된 G마켓 Product Detail & Travel Engineering 백엔드 엔지니어로 판단했다. 상품 상세·여행 API, 데이터 모델링, 장애 격리·성능 검증, AI 생성 변경의 리뷰를 프로젝트 내용에 반영했다. [G마켓 채용 공고](https://careers.gmarket.com/job_posting/NnRAxoGm), [상세 공고 본문](https://www.wanted.co.kr/wd/401876)

| 프로젝트 | 반영 근거 |
| --- | --- |
| StayGate | 공개 `main` `d6d5ea5`의 README와 실험 01–06을 확인했다. 중앙 승인 초과 확정의 조건, 채널 선확정의 운영자 검토, 로컬·EC2 전파 지연과 MongoDB 병목을 UI에 반영했다. 실험 수치는 기존 리포트에서 인용했다. GitHub `main` 포트폴리오의 트러블슈팅 6건과 [외부 링크 공개 범위](../../content-intake/2026-12-09/STAYGATE.md)를 유지했다. [StayGate README](https://github.com/yuhoyuho/vacatio/blob/d6d5ea5/README.md), [EC2 전파 실험](https://github.com/yuhoyuho/vacatio/blob/d6d5ea5/docs/experiments/03-u0-propagation-failure.md#9-ec2-다중-인스턴스-재측정-phase-6) |
| TripRush | 로컬 `PROJECT_PLAN.md` 3–11절과 `docs/HARNESS.md`를 확인했다. 앱은 Phase 0이고 상세·가격 재확인 계약과 MySQL·장애 대응 설계가 있다. `python3 -m unittest discover -s tests/harness -p 'test_*.py'`로 개발 검증 도구 테스트 54건을 확인했다. 공개 GitHub 저장소는 확인 시 비어 있었다. |

## 화면과 동작

| 화면 | 확인 내용 | 캡처 |
| --- | --- | --- |
| `/` | 최신 배치의 Hero → About → Projects 순서, WE-TRADE 실무 프로젝트 그룹, GitHub 기여 그래프를 확인했다. 개인·팀 프로젝트 그룹은 StayGate → TripRush → Murmur 순서였다. | [1440](home-1440.png) · [390](home-390.png) |
| `/projects/staygate/` | 중앙 승인 초과 확정 0건, 선확정 판매 미탐지 0건, 도어락 수렴 73초, 배치 재시작 후 요금 버전 중복 0건과 전파율 목표 미달을 확인했다. 트러블슈팅은 6건이 표시됐다. | [1440](staygate-1440.png) · [390](staygate-390.png) |
| `/projects/triprush/` | 설계 진행 중, 개발 검증 도구 테스트와 제품 검증 예정 표시. 상세 페이지 이동과 새로고침에서 HTTP 200을 확인했다. 목차에서 상세 설계 제목으로 이동했고 해당 구역에 포커스가 놓였다. | [1440](triprush-1440.png) · [390](triprush-390.png) |

세 페이지 모두 두 뷰포트에서 가로 넘침 0px, 확인 경로에서 콘솔 오류·실패 요청 0건이었다. TripRush 카드의 키보드 Enter·Space 펼침과 접기, 데스크톱 링크 hover 및 키보드 진입, 모바일 터치 에뮬레이션의 펼침과 링크 진입을 확인했다. 비교 기준은 `b0bf873`에서 정의한 홈 섹션 순서와 프로젝트 레이아웃, [12월 9일 StayGate 기록](../../content-intake/2026-12-09/STAYGATE.md)이다.

콘텐츠 게이트·lint·typecheck 통과, 단위 27건 통과, 정적 export Chrome E2E 70건 통과·4건 건너뜀·실패 0건. 모바일 Hero의 CSS 44px 링크가 변환 과정에서 43.99997px로 보고되어 측정 오차 0.001px를 허용한 뒤 전체 E2E를 다시 통과했다. `npm run build`는 Next.js 16.4.3 보안 업그레이드 알림에서 첫 실행이 중단됐고 재실행해 성공했다. StayGate 백엔드 실험, TripRush 제품 테스트, 실제 모바일 기기와 Safari·Firefox, 원격 배포는 검증 범위 밖이었다.
