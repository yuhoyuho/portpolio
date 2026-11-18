import type { Content } from '../lib/content/types.ts';
// Merged state, base branch and changed files of each PR were checked on GitHub on 2026-11-18 (docs/content-intake/2026-11-18/ECC.md).
export const contributions: Content['contributions'] = [
  {
    "value": {
      "id": "ecc",
      "shortName": "ECC",
      "repository": {
        "label": "Everything Claude Code",
        "href": "https://github.com/affaan-m/ECC",
        "fullName": "affaan-m/ECC"
      },
      "role": "Open Source Contributor",
      "summary": "PostgreSQL 마이그레이션 가이드의 정확성과 데이터 정합성을 개선하고, 파괴적 SQL 감지와 프로세스 출력 처리를 보완했습니다. 재현 SQL과 회귀 테스트를 포함한 PR 4건이 모두 main에 병합되었습니다.",
      "targetBranch": "main",
      "changes": [
        {
          "number": 3926,
          "title": "프로세스 출력 처리 안정화",
          "summary": "stdout·stderr의 출력 보관량을 제한하고 UTF-8 청크 경계의 문자 깨짐을 수정했으며, 대용량 출력과 스트림 회귀 테스트를 추가했습니다.",
          "kind": "code",
          "status": "merged",
          "href": "https://github.com/affaan-m/ECC/pull/3926"
        },
        {
          "number": 3921,
          "title": "파괴적 SQL 감지 보완",
          "summary": "DROP DATABASE, DROP SCHEMA, ALTER TABLE … DROP COLUMN을 파괴적 명령으로 감지하도록 보완하고 회귀 테스트를 추가했습니다.",
          "kind": "code",
          "status": "merged",
          "href": "https://github.com/affaan-m/ECC/pull/3921"
        },
        {
          "number": 3920,
          "title": "컬럼 변경 과정의 데이터 정합성 개선",
          "summary": "동시 쓰기를 보존하도록 이중 쓰기, 백필, 읽기 전환과 롤백 절차를 보완하고 재현 SQL을 추가했습니다.",
          "kind": "guide",
          "status": "merged",
          "href": "https://github.com/affaan-m/ECC/pull/3920"
        },
        {
          "number": 3919,
          "title": "PostgreSQL 컬럼 추가 가이드 교정",
          "summary": "ADD COLUMN의 잠금, 테이블 재작성, NOT NULL 제약조건 오류를 구분하고 동작을 검증하는 재현 SQL을 추가했습니다.",
          "kind": "guide",
          "status": "merged",
          "href": "https://github.com/affaan-m/ECC/pull/3919"
        }
      ],
      "allChangesLink": {
        "label": "병합된 PR 전체 보기",
        "href": "https://github.com/affaan-m/ECC/pulls?q=is%3Apr+is%3Amerged+author%3Ayuhoyuho"
      }
    },
    "receipt": {
      "digest": "d33ecceb1d3171c75899c05fa409ca708dd054ce292d545df74625edad1e925c",
      "approvedPaths": [
        "id",
        "shortName",
        "repository.label",
        "repository.href",
        "repository.fullName",
        "role",
        "summary",
        "targetBranch",
        "changes.0.number",
        "changes.0.title",
        "changes.0.summary",
        "changes.0.kind",
        "changes.0.status",
        "changes.0.href",
        "changes.1.number",
        "changes.1.title",
        "changes.1.summary",
        "changes.1.kind",
        "changes.1.status",
        "changes.1.href",
        "changes.2.number",
        "changes.2.title",
        "changes.2.summary",
        "changes.2.kind",
        "changes.2.status",
        "changes.2.href",
        "changes.3.number",
        "changes.3.title",
        "changes.3.summary",
        "changes.3.kind",
        "changes.3.status",
        "changes.3.href",
        "allChangesLink.label",
        "allChangesLink.href"
      ],
      "evidencePaths": [
        "id",
        "shortName",
        "repository.label",
        "repository.href",
        "repository.fullName",
        "role",
        "summary",
        "targetBranch",
        "changes.0.number",
        "changes.0.title",
        "changes.0.summary",
        "changes.0.kind",
        "changes.0.status",
        "changes.0.href",
        "changes.1.number",
        "changes.1.title",
        "changes.1.summary",
        "changes.1.kind",
        "changes.1.status",
        "changes.1.href",
        "changes.2.number",
        "changes.2.title",
        "changes.2.summary",
        "changes.2.kind",
        "changes.2.status",
        "changes.2.href",
        "changes.3.number",
        "changes.3.title",
        "changes.3.summary",
        "changes.3.kind",
        "changes.3.status",
        "changes.3.href",
        "allChangesLink.label",
        "allChangesLink.href"
      ],
      "version": "user-requested-ecc-2026-11-18-v1"
    }
  }
];
