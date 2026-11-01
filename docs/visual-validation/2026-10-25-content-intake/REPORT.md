# 승인 콘텐츠 부분 연결 검수 — 2026-10-25

대상 `http://127.0.0.1:3000/`, 개발 서버·preview 미설정, Chrome155/channel chrome/headless, 기존 dirty checkout + 승인 Experience/Skills 데이터·관련 테스트 변경. visual-validation 스킬 적용. MCP profile 제한은 직전 Phase7-A에서 확인된 오류이며 이번에는 CLI 재사용, MCP 성공 주장 없음.

자동: 전체 E2E34 PASS/2 FAIL/2 SKIP. 기존320~1920 반응형·키보드/포커스·상태 대비·reduce/noJS/IO 예외·격리 긴 fixture를 재실행했다. 실제 콘텐츠390/1440 별도 DOM/HTML 관측에서 가로넘침0·숫자 성과/내부 receipt 버전 노출0.

수동:390/1440의 Experience/Skills section PNG4개를 이미지 도구로 열어 기간/직무·한국어 본문/기술명 줄바꿈·분류/섹션 계층·화면폭을 검토했다. Phase7-A의 빈 섹션과 다른 점은 승인 실자료 표시라는 의도된 차이다. 새 디자인/픽셀 diff/레퍼런스 분석은 하지 않았다. 원래 섹션 순서·톤/타이포 프레임은 유지했다.

기존 P5-R01은 `/projects/not-approved/` 기대404·실제500으로 미해결이며 전체 E2E FAIL 유지. 첫 회차 개발 서버충돌/HMR 오류는 서버 재시작 후 재검증했으며 최종 홈 console/request 검사 PASS. 초기/최종 로그를 모두 장부에 보존했다. 앱 UI 구조·상세 정책 변경 없음.

Firefox/WebKit·스크린리더·실기기·실제zoom·preview 재실행·실제 상세/Export/production 성능은 미검증/차단. 실제 프로젝트 상세 필수 정보가 남아 카드/slug는 아직 공개하지 않았다.

[상세 사실/승인/검증 장부](../../content-intake/2026-10-25/CONTENT.md) · [390 Experience](../../content-intake/2026-10-25/evidence/experience-390.png) · [390 Skills](../../content-intake/2026-10-25/evidence/skills-390.png) · [1440 Experience](../../content-intake/2026-10-25/evidence/experience-1440.png) · [1440 Skills](../../content-intake/2026-10-25/evidence/skills-1440.png)
