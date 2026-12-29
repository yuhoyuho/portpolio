import type { Content } from '../lib/content/types.ts';
export const experiences: Content['experiences'] = [
  {
    "value": {
      "id": "project-based-backend-2025",
      "organizationLabel": "프로젝트 기반 개발 경험",
      "period": {
        "start": {
          "year": 2025,
          "month": 7
        },
        "current": false,
        "end": {
          "year": 2025,
          "month": 11
        }
      },
      "position": "Backend Developer",
      "responsibilities": [
        "Spring 백엔드 개발을 중심으로 루틴 관리 애플리케이션, 독서 커뮤니티, 주가 분석 서비스 개발에 참여했습니다. 인증과 외부 API 연동, 배치 처리, 데이터베이스 마이그레이션, 배포 자동화, 모니터링을 구현했습니다.",
        "백엔드 API와 인증: JWT 인증, 소셜 로그인, Redis 기반 Refresh Token 관리 기능 구현",
        "데이터 처리: Spring Batch로 대용량 데이터 처리, 외부 OpenAPI 데이터 연동",
        "배포 자동화: Docker, AWS EC2, GitHub Actions로 배포 환경과 CI/CD 파이프라인 구축",
        "데이터베이스 관리: Flyway로 데이터베이스 스키마 버전 관리",
        "모니터링과 장애 대응: MDC 로그 관리, Prometheus·Grafana로 배치 실행 지표 시각화, 설정 오류 해결"
      ]
    },
    "receipt": {
      "digest": "02d0497ecdd1938afe9585074a26d20608eefe2e087d1e930acfba0abcd48299",
      "approvedPaths": [
        "id",
        "organizationLabel",
        "period.start.year",
        "period.start.month",
        "period.current",
        "period.end.year",
        "period.end.month",
        "position",
        "responsibilities.0",
        "responsibilities.1",
        "responsibilities.2",
        "responsibilities.3",
        "responsibilities.4",
        "responsibilities.5"
      ],
      "evidencePaths": [
        "id",
        "organizationLabel",
        "period.start.year",
        "period.start.month",
        "period.current",
        "period.end.year",
        "period.end.month",
        "position",
        "responsibilities.0",
        "responsibilities.1",
        "responsibilities.2",
        "responsibilities.3",
        "responsibilities.4",
        "responsibilities.5"
      ],
      "version": "user-approved-2026-10-25-experience-skills-v1+dark-humanize-2026-12-26+humanize-2026-12-29"
    }
  }
];
