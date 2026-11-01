# GitHub Actions + Vercel 배포

## 동작

`.github/workflows/ci-cd.yml`은 main 대상 PR과 main push에서 Node 24로 설치, lint, 타입 검사, 단위/라우트 테스트, production 정적 빌드, Chrome E2E를 실행한다. CI의 E2E는 앞 단계에서 빌드한 out/을 Python 3 정적 서버로 제공해 검사한다. 없는 URL은 out/404.html과 HTTP 404로 응답한다. 로컬에서도 npm run build 후 E2E_STATIC=1 npm run test:e2e로 동일 모드를 실행한다. 3000번 포트가 비어 있어야 한다. 실제 Vercel 라우팅 검증은 별도다.

main 검사 성공 후 production job만 Vercel에 연결해 같은 커밋을 `vercel build --prod`로 빌드하고 `deploy --prebuilt --prod`로 배포한다. 로컬 검증 빌드와 Vercel production 설정 빌드는 각각 수행한다. PR에는 배포 비밀값을 전달하지 않고 Preview 배포도 생성하지 않는다. main에서 Actions 수동 실행으로도 전체 검사 후 배포할 수 있다.

`vercel.json`의 `git.deploymentEnabled: false`는 Vercel Git 자동 배포를 비활성화한다. Git 연결 직후 첫 Import 배포가 발생할 수 있으므로 CI/CD 연결 완료 판정은 Actions의 실제 성공 이후에 한다. 진행 중인 main 작업은 취소하지 않고 순서대로 실행해 production 배포가 겹치지 않도록 한다. GitHub concurrency 대기 작업은 최신 작업으로 교체될 수 있다.

## 최초 연결 순서

1. Vercel 개인 Hobby 계정에서 기존 GitHub 저장소 `yuhoyuho/portpolio`를 Import한다. Framework는 Next.js, 루트는 `./`, Node는 24.x, Build Command는 `npm run build`로 설정한다. Output Directory는 자동 설정을 유지한다.
2. Vercel 프로젝트 Settings에서 Project ID와 소유 계정/팀 ID를 확인한다. CLI `vercel link`를 사용했다면 로컬 `.vercel/project.json`의 `projectId`와 `orgId`에서도 확인할 수 있다. `.vercel/`은 커밋하지 않는다.
3. Vercel Account Settings → Tokens에서 해당 계정/팀에 접근 가능한 토큰을 생성한다. 토큰은 채팅이나 코드에 기록하지 않는다.
4. GitHub 저장소 Settings → Environments에서 `production`을 만들고 배포 브랜치를 main으로 제한한다. 자동 배포를 원하면 별도 수동 승인 규칙을 추가하지 않는다.
5. 해당 environment의 Secrets에 아래 세 값을 등록한다.

| Secret | 값 |
|---|---|
| `VERCEL_TOKEN` | Vercel에서 생성한 토큰 |
| `VERCEL_ORG_ID` | 소유 계정/팀의 orgId |
| `VERCEL_PROJECT_ID` | 배포 대상 projectId |

6. 변경사항을 검토해 커밋하고 push한다. GitHub Actions에서 `CI/CD`의 `Quality checks`와 `Deploy production` 성공을 확인한다. 토큰 미등록 상태에서는 검사 후 배포 단계가 명확한 오류로 중단된다.
7. GitHub 브랜치 보호 또는 Ruleset에서 main의 PR 병합과 `Quality checks` 성공을 필수로 설정한다. 사용 가능한 보호 기능은 저장소 공개 여부와 GitHub 플랜에 따라 확인한다. 워크플로 파일만으로 direct push를 차단하지는 않는다.
8. Vercel Production 도메인을 시크릿 창에서 열고 로그인 없이 접근, 메인/상세 직접 접근과 새로고침, unknown URL 404, 모바일/링크를 검증한다. Production 도메인의 Deployment Protection도 확인한다.

## 무료 운영과 남은 확인

Vercel Hobby와 기본 vercel.app 도메인을 사용한다. Supabase는 현재 필요 없다. GitHub Actions의 private 저장소 실행 시간/저장 공간 등 무료 한도를 확인하고 유료 초과 사용을 활성화하지 않는다. Hobby도 사용량 제한과 개인·비상업 용도 조건이 있다.

토큰이 만료되면 environment secret을 교체한다. 배포 실패 시 마지막 정상 production 배포는 유지되며 Vercel에서 이전 배포로 rollback할 수 있다. 실제 계정 연결, Actions 실행, 도메인 접근 및 rollback은 별도 검증 대상이다. 검색 색인은 현재 noindex이며 접속 공개 여부와 별개다.

공식 문서: [Vercel GitHub Actions](https://vercel.com/kb/guide/how-can-i-use-github-actions-with-vercel), [Git 자동 배포 설정](https://vercel.com/docs/project-configuration/git-configuration), [GitHub Node.js CI](https://docs.github.com/en/actions/tutorials/build-and-test-code/nodejs), [Hobby](https://vercel.com/docs/plans/hobby).
