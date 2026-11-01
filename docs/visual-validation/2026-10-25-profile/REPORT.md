# 실제 Profile 콘텐츠 화면 검수 — 2026-10-25

대상 http://127.0.0.1:3000/, 개발 서버/preview 미설정, 기존 dirty checkout + profile/Contact optional intro/테스트 변경. 기존 visual-validation CLI 절차를 재사용했다. MCP profile 점유는 직전 검증의 알려진 제한이며 이번 MCP 성공을 주장하지 않는다.

자동: Chromium 전체 E2E34 PASS/2 FAIL/2 SKIP. 별도320/390/768/1440에서 header 이름·Hero/About/Contact문구·GitHub/mailto href·overflow0을 검사했다. 실제 이메일 앱 실행/발송은 하지 않았다.

수동:390 Hero/About/Contact section PNG3개를 이미지 도구로 열어 긴 headline/소개·이름·이메일 줄바꿈/조작 영역을 검토했다. 기존 승인 톤/프레임 내 콘텐츠 변화다. 심각한 가로넘침/잘림은 관찰되지 않았다. 1440 PNG도 저장했으나 별도 수동 육안 검토 완료로 주장하지 않는다.

P5-R01 실제 상세 기대404/500 재현, 전체 FAIL 유지. 실제 이미지·보조공학/다른 엔진·실기기·preview·production 성능/Export는 이번 범위 미검증/차단이다. 내용/승인/원시 검사와 초기 실패는 [프로필 보고서](../../content-intake/2026-10-25/PROFILE.md) 참조.
