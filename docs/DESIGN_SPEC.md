# 디자인 명세 — Phase 3

작성일: 2026-10-24 KST. 상태: A01 방향/섹션 구성 승인 반영, T0301 DONE. 세부 토큰·배치·모션은 승인 방향과 일치하는 기반 명세다. 개별 수치 지명 승인이나 실제 화면 검증 완료를 뜻하지 않는다.

## 1. 책임과 디자인 원칙

이 문서는 시각 토큰·배치·상태·모션을 관리한다. 사실과 콘텐츠 필수성은 [CONTENT_SPEC.md](CONTENT_SPEC.md) 7~9절, 기술 경계는 [ARCHITECTURE.md](ARCHITECTURE.md), 컴포넌트 계약은 [COMPONENT_SPEC.md](COMPONENT_SPEC.md), 측정은 [TEST_PLAN.md](TEST_PLAN.md), 진척은 [루트 TASKS.md](../TASKS.md)가 소유한다.

방문자가 10초 안에 Backend Developer 정체성, 실제 풀스택 담당 경험, 검증 가능한 프로젝트로 가는 경로를 파악하도록 한다. 대표 성과는 실제 자료가 없으므로 현재 만들지 않는다. API·DB·트랜잭션·정합성·연동은 강조할 설명 축이며 모두 경험했다는 주장이 아니다.

제안 방향은 **기술 사례를 읽는 편집형 포트폴리오**다. 큰 직무 제목, 좁은 본문 폭, 모노 메타데이터, 번호와 구분선을 사용한다. Hero와 Contact는 어두운 표지, 가운데 네 섹션은 밝은 본문으로 연결한다. 게임 오른쪽 공간은 역할·소개·CTA와 여백으로 대체한다. 능력치, HUD, 가상 터미널 출력, 점수, 가짜 트랜잭션 흐름도는 없다.

## 2. 레퍼런스 근거와 재해석

근거는 [REFERENCE_ANALYSIS.md](REFERENCE_ANALYSIS.md) 3·4·6절이다. 기존 REA 위치 R05/eO·eH·eW·eB·e0 및 보관된 DOM을 재사용하며 REA/Playwright를 재실행하지 않았다. 적용한 portfolio 스킬의 보조 참조는 다른 URL 관찰이므로 이 프로젝트 레퍼런스 실측 근거로 쓰지 않았다.

| 요소 | 원본 측정/코드 해석 | 우리 프로젝트 제안 결정 |
| --- | --- | --- |
| 색 | light #f5f5f0/#1a1a1a, dark 반대 | 별도 팔레트 + 초록 강조, 고정 밝은 본문/어두운 표지 |
| 폰트 | SUIT·Syne·Share Tech Mono | 한국어 시스템 sans + 시스템 mono, 외부 폰트 기본 0개 |
| 제목 | Hero 72/48px, 줄높이 .9 | fluid 40~80px, 줄높이 1.1로 한국어 가독성 확보 |
| 격자 | 8rem, opacity .3 inline | 64px, 얇은 장식선, Hero/Contact에만 적용 |
| 여백 | 섹션 py128px, mobile 좌우24px | py64/80/112px, 좌우20/32/48px |
| 카드 | desktop 2열 목록·가로 카드, mobile 세로 | desktop 2열 텍스트 우선 카드, 선택 이미지 상단 |
| 번호·선 | 섹션 인덱스, scaleX .6s 코드 | 01~06 + 의미 있는 제목 + 정적 구분선 |
| 등장 | Hero .4s, 카드 clip .8s, spring/typing 코드 | 읽기 콘텐츠 visible 유지, 최대 320ms 보조 이동 |
| 제외 | 게임·Audio iframe·반복 회전·타이핑·언어/시간 테마 | 전부 미채택. 프로젝트 전체 목록 즉시 표시, 펼치기 없음 |

원본 시간은 코드 설정과 런타임 표본의 구분을 따른다. 새로운 수치는 원본 실측이 아니다.

## 3. 컬러·semantic token

색상 값은 불투명 sRGB다. page/surface는 밝은 본문 기본값, inverse scope는 Hero·Contact·Footer에 적용한다. 컴포넌트는 직접 hex 대신 역할 토큰을 사용한다.

| CSS 변수 | 기본 light | inverse dark | 용도 |
| --- | --- | --- | --- |
| --bg | #F7F8F5 | #151C19 | 섹션 배경 |
| --surface | #FFFFFF | #202B25 | 카드·컨트롤 |
| --text | #18211B | #F3F6F2 | 제목·본문 |
| --muted | #4C5D52 | #B6C5BA | 본문 보조/메타 |
| --accent | #205C3B | #9DE2B5 | 링크·포커스 |
| --accent-hover | #16452C | #C3F0D1 | 링크 hover |
| --on-accent | #FFFFFF | #151C19 | 주 버튼 글자 |
| --border | #66766B | #819488 | 컨트롤 식별 경계 |
| --divider | #D4DDD5 | #384A3E | 비필수 구분선·격자 |
| --danger | #A32626 | #FFB5B5 | 편집 오류 설명 |
| --disabled-bg | #E4E9E2 | #2D3A31 | 비활성 배경 |

focus는 accent, 2px outline + 3px offset, 그림자와 색만으로 상태를 전달하지 않는다. 장식 divider는 필수 컨트롤 경계를 대체하지 않는다. disabled 글자는 muted, 불투명도 일괄 감소 금지. 색상 대비 계산 결과는 phase3-evidence에 기록하며 실제 합성 화면은 후속 검증한다.

## 4. 타이포그래피·폰트

| 역할 | font / size / line-height / weight |
| --- | --- |
| sans 기본·한국어 제목 | -apple-system, BlinkMacSystemFont, "Segoe UI", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif |
| mono 메타·날짜·번호 | ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; 한국어 fallback은 sans |
| display H1 | clamp(2.5rem, 1.5rem + 4vw, 5rem) / 1.1 / 700, letter-spacing -.035em |
| section H2 | clamp(2rem, 1.5rem + 1.5vw, 3rem) / 1.2 / 700 |
| card H3 | 1.5rem / 1.35 / 650 |
| lead / body | 1.125rem / 1.75 / 400, body 1rem / 1.75 / 400 |
| meta / caption | .875rem / 1.5 / 500, caption 최소 .75rem / 1.5 |

본문 max-inline-size 65ch와 상세 본문 760px 중 작은 폭. 한국어 word-break: keep-all + overflow-wrap: anywhere; URL·기술명은 anywhere. 제목 줄 수 제한·말줄임으로 의미를 숨기지 않는다. 본문 양끝 정렬 금지. 프로젝트 코드만 mono, 코드 블록 최소 14px/1.6. 커스텀 폰트는 기본 미채택; 추후 채택 시 라이선스·한국어 subset·font-display:swap 및 예산 재검토 후 next/font/local 사용.

## 5. 간격·그리드·형태

- 4px 기반 scale: --space-1~12 = 4,8,12,16,20,24,32,40,48,64,80,112px. 문장-보조 8px, 제목-본문 16px, 카드 내부24px, 그룹32px, 섹션 제목-콘텐츠32/48px.
- 컨테이너 max-width 1200px(안쪽 콘텐츠 폭), 좌우 gutter mobile20 / tablet32 / desktop48px. 섹션 수직 padding64/80/112px.
- mobile <48rem(768px): 1열. tablet ≥48rem: 소개/경력 4:8 보조 그리드 가능, 프로젝트는 1열. desktop ≥64rem(1024px): 12열/24px gap, 프로젝트 2열/32px gap. ≥80rem에서도 최대 폭 유지. 48/64/80rem이 우리 breakpoint이며 원본 기본값 복사가 아니다.
- Hero는 min-height: min(760px, 90svh) 제안, height 고정 금지·내용만큼 확장. 320px/확대에서 CTA 아래 잘림 금지.
- border 1px solid border, divider 1px solid divider. radius 0(2026-12-04, 모든 카드·버튼·배지 각진 모서리). 원형 상태 점만 예외. pill·곡면·블러 제외.
- shadow 기본 none, hover 카드에 0 4px 16px rgb(0 0 0 / .08)만 선택 적용. 그림자 없이도 경계 식별. z-index header20, skip-link40; modal 없음.
- overflow-x:hidden으로 문제를 덮지 않는다. grid 자식 min-width:0, 이미지 max-width:100%, 상세 코드·도식만 독립 overflow:auto 허용.

## 6. 페이지 프레임·테마 정책

순서는 Hero(#hero) → About(#about) → Experience(#experience) → Projects(#projects) → Skills(#skills) → Contact(#contact), 바깥 Header/Footer다. 섹션 번호는 01~06이며 접근성 트리에서 장식 번호는 숨기고 제목을 읽는다.

| 영역 | 정보 순서·레이아웃 제안 |
| --- | --- |
| Header | 비고정 일반 흐름. 공개 표기명 홈 링크 + 6개 앵커. ≥768px 한 줄/필요 시 wrap, 좁은 폭은 네이티브 details/summary 메뉴 |
| Hero | 직무 → 공개 표기명/핵심 제목 → 짧은 소개 → 프로젝트/연락 CTA. desktop 8열 주 내용·4열 여백. 확인 안 된 전문 기술 나열 없음 |
| About | 개발 관점·실제 풀스택 맥락 → 확인된 백엔드 관심/기여. 4열 표제/8열 본문 |
| Experience | 회사 공개 표기·기간·직책 → 실제 개인 역할 → 연결 프로젝트. 날짜를 옆 열, mobile 본문 위. 가짜 타임라인 점·기간 금지 |
| Projects | 2열 카드 목록, mobile/tablet 1열. 모든 승인 사례 표시. 개수 부족을 임의 카드로 보완하지 않음 |
| Skills | 분야 제목 → 기술명·실제 사용 맥락·근거 링크. desktop 2열, mobile1열. 퍼센트·등급 없음 |
| Contact | 초대 문구 → 승인된 연락 링크 최소1개 → 선택 외부 링크. 어두운 패널, 숨은 폼 없음 |
| Footer | 공개 표기명·빌드 시 기준 연도·상단 앵커. 장식 문구나 승인 안 된 계정 없음 |

단일 고정 테마를 채택한다. 밝은 본문과 어두운 표지 대비는 항상 동일하며 OS 선호/시각/storage에 따라 바꾸지 않는다. 테마 토글과 theme provider가 필요 없다. dark scope에는 color-scheme:dark, 나머지는 light를 적용한다. 별도 전체 Light/Dark 모드는 이번 범위에서 미채택; 요구가 바뀌면 상태·대비·회귀를 추가한다.

## 7. UI 상태·토큰 연결

| UI | default | hover | focus-visible | disabled |
| --- | --- | --- | --- | --- |
| 주 버튼 링크 | accent/on-accent, min-height44px, px20 | accent-hover/on-accent | 2px accent outline, offset3px | 탐색 불가면 링크 자체 생략 |
| 보조 버튼 | surface/text, border | bg + underline | 동일 ring | 실제 button disabled + 이유 텍스트, event 없음 |
| 본문 링크 | accent + 항상 underline 1px/offset3px | accent-hover + underline2px | ring, underline 유지 | 빈 href/# 대체 금지 |
| 카드 | surface, border, 명시 상세 링크 | border accent, 그림자 선택 | 내부 링크 ring + focus-within accent border | 승인 안 된 카드 공개 제외 |
| 배지 | surface/muted + 명시 텍스트 | 정적, hover 없음 | 비조작 요소 Tab 제외 | 상태를 색만으로 표시 금지 |
| 내비게이션 | text, 44px hit area | underline | ring | 도착점 없으면 공개 빌드 차단 |

정확한 CSS 매핑 초안(문서 예시이며 CSS 파일 생성 아님):

```css
:root { --bg:#F7F8F5; --surface:#FFFFFF; --text:#18211B; --muted:#4C5D52;
  --accent:#205C3B; --accent-hover:#16452C; --on-accent:#FFFFFF; --border:#66766B;
  --divider:#D4DDD5; --danger:#A32626; --disabled-bg:#E4E9E2;
  --font-body:-apple-system,BlinkMacSystemFont,"Segoe UI","Apple SD Gothic Neo","Malgun Gothic",sans-serif;
  --font-meta:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace; }
[data-tone="inverse"] { --bg:#151C19; --surface:#202B25; --text:#F3F6F2;
  --muted:#B6C5BA; --accent:#9DE2B5; --accent-hover:#C3F0D1; --on-accent:#151C19;
  --border:#819488; --divider:#384A3E; --danger:#FFB5B5; --disabled-bg:#2D3A31; }
/* Tailwind v4 채택 시 */
@theme inline {
  --color-page:var(--bg); --color-panel:var(--surface); --color-ink:var(--text);
  --color-muted:var(--muted); --color-accent:var(--accent);
  --color-accent-hover:var(--accent-hover); --color-on-accent:var(--on-accent);
  --color-line:var(--border); --color-divider:var(--divider);
  --color-danger:var(--danger); --color-disabled:var(--disabled-bg);
  --font-sans:var(--font-body); --font-mono:var(--font-meta);
  --radius-control:4px; --radius-card:8px;
}
@theme { --breakpoint-md:48rem; --breakpoint-lg:64rem; --breakpoint-xl:80rem; }
```

예: bg-page/text-ink/border-line, focus-visible:outline-accent. Tailwind v4 [공식 변수 명세](https://tailwindcss.com/docs/theme)에 연결하는 안이다. 실제 버전 고정·생성 utility 검사는 Phase 4에서 수행한다.

## 8. 모션 명세 — T0303

모든 본문·CTA는 SSR부터 opacity1/transform:none이다. 초기 hidden·clip·타이핑 없이 움직임만 얹는다. 공통 easing cubic-bezier(.22,1,.36,1). 사용자 조작을 기다리는 애니메이션은 없다.

| ID / 트리거 | 대상 / 시작→종료 | 시간·반복 | mobile | reduced-motion / 실패 |
| --- | --- | --- | --- | --- |
| M01 첫 paint | Hero 보조 label·CTA, translateY(8px)→0, opacity1 유지 | 240ms, delay0, 1회 | 이동4px/200ms | 이동·animation 없음, 원래 위치 |
| M02 viewport 15% 진입 | 각 섹션 표제/카드, translateY(12px)→0, opacity1 유지 | 320ms, delay0, 요소별1회 | 이동6px/240ms | 즉시 정적 |
| M03 hover/focus-within | 카드 border normal→accent, shadow none→선택 shadow | 160ms ease-out, 상태 진입/복귀만 | hover 없음, 핵심 내용 상시 | 시간0, 색상 즉시 |
| M04 hover/focus-visible | 버튼·링크 색/underline normal→active | 120ms ease-out, 상태 진입/복귀만 | tap 시 상태 피드백 | 시간0, ring 즉시 |
| M05 메뉴 열기/닫기 | native details 콘텐츠와 aria/expanded 의미 | 애니메이션0, 사용자 조작만 | 동일 | 동일, JS 없어도 조작 가능 |
| M06 앵커 클릭 | 해당 섹션으로 이동·제목/위치 확인 | native 즉시, smooth 미채택 | 동일 | 동일 |

M02는 IntersectionObserver로 진입 시 visible 요소에 짧은 CSS keyframe을 붙이는 작은 Client enhancement를 제안한다. 이미 화면 안이거나 사용자가 Tab으로 진입 중인 요소는 모션 생략. observer 미지원·예외·JS 실패·빠른 스크롤·배경 탭 복귀 시 움직임만 빠지고 내용은 남는다. 이미지 따라가기·scale·반복 마크·spring 패널·본문/터미널 타이핑은 미채택. 중첩 부모/자식 모션 중복 금지, 동시 재생 최대4개, stagger 없음.

## 9. 접근성·승인 목록

lang=ko, main 하나, H1 페이지당 하나, 섹션 H2·카드 H3. skip-link는 첫 키보드 항목. 본문 링크는 색 이외 밑줄로 구분한다. 모든 독립 조작 영역 최소44×44px. 내용 순서와 DOM 순서 동일, CSS order로 의미 순서 변경 금지. focus가 테두리/overflow에 잘리지 않도록 여유 확보. 테스트 수용 기준은 TEST_PLAN.md가 소유한다.

2026-10-24 A01 승인 반영: Dark Hero → Light Content → Dark Contact, 편집형/모노·격자/번호/선·승인 순서·독립 상세·백엔드 문제 해결·과한 모션 배제·모바일/reduce·게임 제외가 기존 1~8절과 일치한다. Hero 8:4 여백, 1200px 컨테이너, 녹색 강조 semantic 팔레트, 시스템 폰트, 1/2열 카드, 240~320ms 비반복 이동과 정적 fallback은 위 방향을 구체화하며 실질적 충돌은 없다. 세부값은 기반 구현 명세로 유지하고 사용자 개별 지명 승인과 구분한다. Footer의 inverse tone도 Dark Contact와 이어지는 공통 프레임이다.

A02는 토큰/글로벌 스타일·공통 레이아웃/UI·콘텐츠 타입/검증·빈 상태와 CSS/최소 observer 기반까지 승인됐다. 완성형 섹션/상세 화면과 고급 인터랙션은 Phase 4 범위 밖이다. 선택 카드 그림자는 필수 기능이 아니며 별도 시각 확정으로 간주하지 않는다. 커스텀 폰트·전체 테마 전환·새 고급 효과는 추가 승인 대상이다. 실제 이름·카피·자료·링크·자산은 별도 T0203/T0205이며 이번 승인에 포함되지 않는다. Phase 4는 이번에 시작하지 않는다.

## 2026-11-01 구현 갱신 — Murmur 중심

현재 사용자 요청과 [구현계획](PORTFOLIO_IMPLEMENTATION_PLAN.md)에 따라 홈은 Hero01 → Projects02 → About03 → Experience04 → Skills05 → Contact06으로 변경했다. 기존 Phase3 순서는 과거 명세다. 내비게이션과 테스트도 같은 순서를 사용한다.

대표 프로젝트 한 개는 단일 폭의 이미지 역할 일러스트/설명 2분할 구성, 모바일은 세로 구성이다. 표지는 실제 앱 캡처가 아닌 시스템 구성 일러스트로 명시한다. 기존 경험·기술은 Murmur 성과와 혼동하지 않게 유지하고 Murmur 근거 기술은 상세 링크로 연결한다.

어두운 녹색 표지·밝은 본문·연두 강조, 저대비88px 장식 격자, 시스템 sans/mono, 선과 여백을 사용한다. 커스텀 폰트·새 라이브러리·테마 전환·게임은 추가하지 않았다. 일반 흐름 헤더, 단일 행 모바일 메뉴, 데스크톱 상세 목차, 키보드 포커스·짧은 비반복 모션을 적용한다. 모션과 메뉴 enhancement는 경로 변경에 재연결하며 실패 시 본문은 노출된다.

실제 검증과 한계는 [이번 보고서](visual-validation/2026-11-01-murmur/REPORT.md)를 따른다.

## 10. 2026-11-02 리디자인 — "Ink & Paper"

사용자 요청(2026-11-02): https://portfolio.ysk9926.site/ 를 레퍼런스로 UI를 새로 디자인. 1~8절의 녹색·직각 편집형 토큰 중 아래 항목을 이 절로 대체한다. 콘텐츠·섹션 순서·접근성 규칙(9절)과 모션 제약(8절: opacity 유지, 반복 애니메이션 없음)은 그대로 유지한다.

| 요소 | 레퍼런스 관찰(HTML/CSS 정적 수집, 2026-11-02) | 우리 결정 |
| --- | --- | --- |
| 색 | ink #0c0b0a, paper #f6f3ee, cream #fbfaf7, terracotta accent #d97757 | ink/paper/cream은 차용, 강조색은 개인 브랜딩으로 sage 녹색(light #1D6B47, dark #7FD8A8) |
| 배경 | 섹션별 radial glow + 28px 가로 줄무늬 | 동일 원리(.tone-paper/.tone-cream/.tone-inverse), glow 색만 녹색 |
| 섹션 제목 | 중앙 정렬 mono `~/about` + H2 + 48×4 accent bar | 동일 구성, 경로는 섹션 id 사용 |
| Hero | 중앙 정렬 풀스크린 다크, 인사말 → 이름 → 한 줄 소개 → pill CTA → 스크롤 화살표(bounce 반복) | 동일 배치. 반복 bounce는 8절 제약으로 미채택, hover 이동만 |
| Header | fixed 투명 → 스크롤 시 배경, 링크 underline scaleX | sticky 반투명 ink + blur(스크롤 JS 없음), underline scaleX 300ms |
| 카드 | paper-card: 반투명 흰색 + blur + 1px hairline, radius 16px | 동일. 프로젝트 카드는 hover로 설명을 숨기는 원본 방식 대신 내용 상시 표시 |
| 경력 | 왼쪽 4px accent bar 카드, `$ ls achievements`, `›` 목록 | 동일 원리(`$ ls responsibilities`) |
| 연락 | 다크 섹션 링크 카드 + `$ open …` | 동일 원리, 링크 텍스트는 승인된 label 그대로 |
| 폰트 | Pretendard Variable, IBM Plex Mono(웹폰트) | 웹폰트 로드 없음(테스트 fonts=[] 유지). 로컬 설치 시에만 Pretendard/IBM Plex Mono 사용, 없으면 시스템 폰트 |
| 버튼 | pill, primary 흰색 | pill, primary = 현재 tone의 text 색(다크에서 밝은 버튼), hover 시 accent |

섹션 톤 순서: Hero ink → Projects paper → About cream → Experience paper → Skills cream → Contact ink → Footer ink.

### 10.1 2026-11-02 후속 — 색상 복원과 컴포넌트 모션

사용자 요청: "메인 컬러가 블랙인 것 같다, 색상은 전과 비슷하게" + "컴포넌트별 적절한 애니메이션".

- **색상:** 10절의 ink(#0C0B0A)/terracotta 계열 대신 이전 팔레트로 복원. light: bg #F5F5EF, cream #FAFAF6, text #202920, muted #526052, accent #315E3A, border #74806D, divider #D6DBCF. inverse(Hero·Contact·Footer·Murmur 비주얼·헤더): bg #18241E, surface #23352B, text #F2F4E9, muted #BDCBBB, accent #C4E8A0, divider #354B3D. 레이아웃·구성은 10절 유지. 최소 텍스트 대비 6.08:1(muted/paper), focus ring 3.80:1.
- **모션 원칙(8절 갱신):** opacity는 항상 1. transform/filter/clip-path만 사용, 반복 애니메이션 없음, 진입 시 1회. JS·IntersectionObserver 미지원·reduced-motion이면 정지 상태. HomeEnhancement가 `.section-heading`과 `[data-motion]` 요소에 클래스를 붙이고, 해당 요소 subtree의 CSS 애니메이션이 모두 끝나면 제거(안전 타이머 2.4s). 동시 실행 그룹 최대 4.
- **컴포넌트별 모션:**

| 컴포넌트 | 진입 | hover |
| --- | --- | --- |
| Hero | 6개 요소 70ms 간격 상승 + blur 6→0 (320ms, 모바일 240ms) | 버튼 -2px 상승·그림자 |
| 섹션 제목 | 16px 상승, `~/path` 타이핑(clip), accent bar 가로 드로잉 | — |
| Projects 카드 | 카드 14px 상승, Murmur 궤도 회전 정착, 노드 순차 상승, 본문 슬라이드(CTA 버튼은 고정) | 카드 -4px·accent 테두리, 궤도 회전, ↗ 이동 |
| About | 모노그램 pop(overshoot), 원칙 3줄 순차 슬라이드, 사실 카드 순차 상승 | 모노그램 기울기, 카드 상승 |
| Experience | 카드 상승, 왼쪽 accent rail 세로 드로잉, 담당 업무 순차 슬라이드 | 카드 상승 |
| Tech Stack | 카드 90ms 간격 순차 상승 | 카드 상승, 칩 배경 |
| Contact | 제목→소개→링크 카드 순차 상승 | 링크 카드 상승, `$ open` 강조 |

- 이동 거리 제한: 클릭 가능한 요소를 포함한 블록은 최대 14px(모바일 10px)만 이동하고 CTA 버튼 자체는 슬라이드하지 않는다. 28px일 때 병렬 E2E에서 스크롤 직후 클릭이 버튼을 벗어나는 현상을 확인해 줄였다.

### 10.2 2026-11-02 모션 다양화 (근거: REFERENCE_ANALYSIS §8)
- 원칙 유지: 1회성, 콘텐츠 텍스트 투명도 불변(장식 링·스포트라이트만 opacity 사용), JS·IntersectionObserver 없음 또는 reduced-motion이면 정지. Hero/섹션 제목의 `home-enter`·`section-reveal` 이름·시간·이징은 E2E 계약이라 그대로 둔다.
- 추가 이징: `--spring`(linear() 스프링), `--expo`(.16,1,.3,1).
- Hero: 상태 점 ping 2회, 스크롤 화살표 nudge 1회.
- Projects: Murmur 패널 clip 와이프, `~/murmur/system` 타이핑, 노드·스택 칩 스프링 팝. hover: 하단 강조선, 칩 색 물결, 포인터 스포트라이트·궤도 시차(마우스만).
- About: 모노그램 링 ping, 원칙 번호 스프링, 사실 카드 3D flip-up.
- Experience: 기간·`$ ls responsibilities` 타이핑.
- Tech Stack: 카드 스프링 상승, 분류명 타이핑, 기술명 슬라이드.
- Contact: 제목 기울기 상승(title-rise), 카드 스프링, `$ open` 명령 타이핑.
- Header: 스크롤 시 그림자(`data-scrolled`), CSS scroll-driven 읽기 진행선(`animation-timeline: scroll(root)`, 미지원 브라우저는 표시 안 함).
### 10.3 2026-11-04 Kimi 블로그 모션 재해석 (근거: REFERENCE_ANALYSIS §9)
- 사용자 결정: 콘텐츠 텍스트 투명도 불변 원칙 유지, 문자 롤링은 히어로 이름만, 먹 번짐 장식(H 재해석) 포함. WebGL 히어로(I)는 제외.
- A+C 섹션 제목(h2): `make-room`(letter-spacing .12em→기본, 700ms) + `heading-emerge`(blur 6px·.18em 상승, 1100ms). opacity 없음. `section-reveal` 계약(320ms)은 유지.
- B 히어로 이름 `[data-roll]`: HomeEnhancement가 글자별 위치를 Range로 재고 aria-hidden 오버레이(장식 음절 6개 + 실제 글자)를 900ms·90ms 간격으로 굴린 뒤 제거. 원문은 DOM에 남아 스크린리더·선택에 영향 없음.
- D 히어로 이름 밑줄: 정적 accent 2px 밑줄을 기본 상태로 두고, 진입 시 0%→100%·muted→text 1400ms.
- E 카드 펼침(≥48rem): fact-cards·skills-grid의 짝수 카드가 왼쪽 카드 밑에서 오른쪽으로 펼쳐짐(1100ms, 220ms 지연). 모바일은 기존 상승 모션 유지.
- F 스크롤 버튼: 무한 대신 3회 빛줄기(3.2s), JS·IntersectionObserver 정상 + reduce 아님일 때만 `data-hint`로 시작. 기존 nudge 대체.
- G primary CTA: 화살표 아이콘 추가, hover/focus-visible 시 기존 화살표 퇴장·새 화살표 진입·선 그리기.
- H 먹 번짐: 섹션마다 SVG feTurbulence 마스크(데이터 URI, 1회 래스터화)를 accent 색 6~9% 불투명도로 깔고, 화면 중앙 50% 띠에 들어오면 `entering`(1.4s), 벗어나면 `leaving`(2.4s). 홀/짝 섹션 좌우 교차. 장식만 opacity 사용.
- 안전 타이머: 최소 2.4s 또는 실제 최장 애니메이션 종료+400ms.

### 10.4 2026-11-04 반복 재생 + 전체화면 인트로 커버 (근거: REFERENCE_ANALYSIS §9 추가 측정)
- 사용자 결정: 스크롤 모션은 매 진입마다 반복. 커버 이미지는 개발자 느낌의 직접 제작 SVG, 문구는 기본안(이름 / `Backend Developer — 기억을 잇고, 신뢰를 만드는` / `Scroll to explore`), 헤더는 Kimi처럼 커버 위 투명.
- 반복 규칙: 15% 보이면 재생, 완전히 화면 밖(0%)이 되면 초기화 → 다음 진입 때 재생. 화면 안에 머무는 동안·탭 복귀 시 재생하지 않음. 재생 중 이탈하면 즉시 정리. 동시 4개 제한·포커스 보호·reduce 즉시 정지 유지. 히어로(이름 롤링 포함)도 같은 규칙.
- 커버(`IntroCover`, `<div class="intro">`): 섹션·제목 태그가 아니어서 `main > section` 6개·h1 1개 계약 유지. 헤더 아래로 -header 높이만큼 겹친 100svh 화면.
  - 이미지: 인라인 SVG "시스템 맵" — 서비스 노드 그래프(client·api·auth·db·cache·gateway·worker·sse·ai·memory·queue), 원근 그리드 바닥, 지평선 글로우, 흐린 Java 코드·터미널 로그. 외부 요청 0.
  - JS 정상+reduce 아님일 때 `data-cover`: sticky 고정, `--cover-p`=scrollY/(0.75×화면높이). 이미지 scale 1→1.08·opacity 1→0, 문구 −64px 상승·blur 6px·opacity 감소, p=1이면 `visibility:hidden`. 본문 섹션(z-index 1, 불투명 배경)이 커버 위로 올라옴.
  - 커버 문구 opacity 변경은 히어로 내용의 중복 표시라 투명도 원칙의 예외로 둔다(스크롤 위치로 언제든 되돌릴 수 있음).
  - 진입 모션: 문구 blur 상승 900ms, 커서 4회 깜빡임, Scroll to explore 글자에만 빛줄기 3회(10.3의 히어로 스크롤 버튼 빛줄기는 이쪽으로 이동). 맨 위로 돌아오면 다시 재생.
  - 헤더: `data-over-cover` 동안 배경·테두리·그림자·진행선 숨김, 커버가 사라지면 기존 반투명 바.
  - JS 없음·reduce: 고정·변화 없는 정적 첫 화면, 일반 스크롤.

### 10.5 2026-11-18 Open Source 섹션 + Hero 성과 배지
- 섹션: `tone-paper`(Projects와 같은 작업 영역 톤), 기존 SectionHeading(`~/open-source`, accent bar) 재사용. 섹션이 하나 늘어 `nth-of-type(odd)` 먹 번짐 좌우는 About 이후 섹션에서 반대로 바뀐다(교차 규칙은 유지).
- 카드: 저장소 1개 = `paper-card` 1개. ≥64rem은 요약(0.92fr, sticky) | PR 목록(1.08fr) 2열이고 하단 버튼은 전체 폭. 그보다 좁으면 1열. 카드 자체는 링크가 아니며, 저장소 제목·각 PR·전체 보기가 각각 목적이 드러나는 이름의 링크다(새 탭은 sr-only "(새 탭)"과 시각용 ↗).
- PR 항목: `#번호`(mono), `Merged` 알약(accent-soft), 성격 Badge, h4 제목(700), 설명(muted), text 링크. 핵심 설명은 펼치기나 호버 없이 항상 보인다.
- Hero 배지: 기존 `Currently building · Murmur` 알약과 같은 형태로 나란히 둔다. 링크 높이는 44px이고 알약은 `::before`로 안쪽에 그린다. accent 글자로 주 CTA보다 시각 위계가 낮다. 좁은 폭에서는 두 줄로 가운데 정렬한다.
- 헤더: 메뉴 7개. 링크 `nowrap`, 간격은 48–64rem 16px / ≥64rem 24px(768px에서 133px 여유).
- 모션: 카드 `data-motion="rise"`. 경로 type-in, 요약 slide-in, PR 항목 item-rise 순차(160–400ms), Merged 알약 spring-pop. 텍스트 opacity 불변, reduce·JS 없음이면 정지.

## 11. 2026-11-18 스타트업 백엔드 방향 제안 (미구현)

근거: [REFERENCE_ANALYSIS §10](REFERENCE_ANALYSIS.md#10-2026-11-18--깔끔한-스타트업-백엔드-개발자-레퍼런스). 아래는 레퍼런스 탐색에 따른 제안이다. 기존에 확정·구현된 §10의 디자인이나 모션 계약을 이번 조사만으로 대체하지 않는다.

- 구성: **Paco**의 간결한 소개·작업 요약을 기본으로, **Resend**의 타이포·CTA·기술 패널 마감, **Inngest**의 실행 상태 설명을 결합한다. 녹색 유지 시 **Upstash**의 강조색 분배를 보조 근거로 삼는다.
- 첫 화면: 전체화면 인트로와 Hero를 하나로 통합하는 후보. 이름·Backend Developer·Java/Spring 강점·대표 작업 링크를 왼쪽 정렬로 묶고, ECC 기여 배지를 작은 신뢰 근거로 둔다. 대표 프로젝트의 시작이 첫 화면 끝 또는 바로 다음 스크롤에서 보이도록 설계한다.
- 색·장식: 차콜/오프화이트 중심의 중립색에 녹색 한 가지를 강조색으로 제한하는 방향. 배경 맵·원근 그리드·먹 번짐·반복 문자 롤링을 줄인다. 라이트/다크 기본값과 정확한 색상 토큰은 아직 확정하지 않았다.
- 정보 구조 후보: Intro → Selected Project(Murmur) → Open Source(ECC) → Experience → 짧은 About/Skills → Contact. 상단 메뉴는 Projects / Open Source / Experience / Contact로 압축한다.
- 프로젝트 표현: 장식 일러스트의 비중을 줄이고, 역할·핵심 문제·설계 판단·검증 근거를 먼저 읽게 한다. 생성·복구·기억 처리 도식은 실제 Murmur 구현과 대조해 만들며 출시 전 상태·본인 역할·기존 공개 근거를 유지한다. 미확인 사용자 수·성능 수치는 추가하지 않는다.
- 모바일: 첫 화면의 정보량을 조절하고 카드·기술 요약을 1열로 배치하는 후보. Paco의 가로 스크롤 프로젝트 그룹과 Inngest의 잘리는 긴 코드는 그대로 적용하지 않는다.
- 모션: 텍스트가 안정적으로 읽히는 상태를 기본으로 하고, 작은 밑줄·테두리 변화와 짧은 진입 효과만 사용하는 후보. 기존 반복 재생 요구와 변경 범위는 구현 요청 시 함께 정리한다.
- 문구·콘텐츠: 새 헤드라인이나 요약문은 제안 단계다. 승인된 콘텐츠/receipt를 이번 조사에서 변경하지 않았다.

## 12. 2026-11-18 Backend Clean 구현 (§10.1–10.5의 시각·모션 결정을 대체)

근거: [REDESIGN_IMPLEMENTATION_PLAN](REDESIGN_IMPLEMENTATION_PLAN.md), 사용자 결정(테마 선택 가능 / 반복 재생은 범위 축소 유지 / Hero 문구 위임 / Murmur 저장소 제공 / StayGate 추가). 검증: [보고서](visual-validation/2026-11-18-backend-clean/REPORT.md).

- **대체되는 항목:** 섹션 톤 교차(paper·cream·inverse), 전체화면 인트로 커버와 시스템 맵, 먹 번짐, 이름 문자 롤링, 카드 펼침·flip-up·스포트라이트·진행선 등 §10.1–10.5의 컴포넌트별 모션, 메뉴 7개, `~/path` 섹션 라벨과 accent bar. §9 접근성 규칙과 “텍스트 opacity 불변” 원칙은 유지한다.
- **구성:** `main > section` 6개(hero·projects·open-source·experience·about·contact), h2 5개. Skills는 About 안의 Stack 표로 흡수. 메뉴 4개(Projects / Open Source / Experience / Contact) + 테마 버튼.
- **첫 화면:** 이름·역할·“Java · Spring”·h1(승인 문구)·소개·CTA(“프로젝트 보기”/“연락하기”)를 왼쪽 정렬, 근거 3줄(StayGate·Murmur·ECC)을 ≥64rem에서 오른쪽 열에 둔다. 1440×900에서 첫 카드 top 674px.
- **테마:** 같은 토큰 이름에 라이트(`#FAFAF8`, accent `#1F7A4D`)와 다크(`#0F1110`, accent `#7FD8A8`) 2벌. 첫 방문은 OS 설정, 버튼 선택은 `localStorage['theme']`, `<head>` 동기 script가 첫 페인트 전에 적용. JS 없으면 버튼 숨김·OS 테마. 라이트 `--subtle`은 계획의 `#6B726B`(대비 약 4.7)보다 여유를 두려고 `#646B64`로 정했다.
- **프로젝트 카드:** 문제(제약) → 역할 → 설계 판단 → 검증 근거(관찰 + 조건) 4행과 실행 흐름 패널. 흐름 단계는 승인 콘텐츠를 그대로 인용하거나 코드 근거를 가진다(`flows.ts`, 단위 테스트로 인용 대조).
  - 2026-11-21 갱신: 홈 카드는 기간·상태, 제목, 요약(`summary`), 성과 한 줄(`outcomeSummary`), 태그, 스택, 링크만 기본 노출한다. 4행과 실행 흐름은 네이티브 `<details class="project-more">`의 “자세히 보기”(열리면 “접기”, 44px, 프로젝트명을 sr-only로 포함) 안에 둔다. JS 없이 동작하며 기본은 닫힘. 상세 페이지는 계속 모든 내용을 펼쳐 보여 준다. “토글 뒤에 숨기지 않는다” 원칙은 상세 페이지와 흐름 내부 분기에 적용한다.
- **모션:** Hero·섹션 제목만 8px·240ms 상승, 매 재진입 시 재생(15% 진입·0% 초기화). 그 외 hover는 테두리·밑줄·화살표 2px뿐.
- **간격·형태:** 컨테이너 1040px, 텍스트 열 40rem, 섹션 64/96px, 카드 radius 12px, 버튼 radius 8px·높이 44px, 그림자·blur 없음.

## 13. 2026-11-28 화면별 UI 개선안

**구현 완료.** 읽는 순서는 한눈에 소개 → 작업 선택 → 설계와 검증 확인 → 연락으로 잡는다. 녹색은 CTA·포커스·상태처럼 의미가 있는 곳에 쓴다. 제목과 본문은 현재 한글 글꼴을 기준으로 크기·여백을 조정하고, 프로젝트 도식에는 실제 처리 단계와 실패 분기를 짧게 표시한다. [레퍼런스 관찰](REFERENCE_ANALYSIS.md#11-2026-11-28--화면별-ui-개선-레퍼런스) · [구현 화면 검증](visual-validation/2026-11-28-ui/REPORT.md)

### 홈과 공통 화면

| 화면 | 데스크톱 제안 | 모바일 제안 |
| --- | --- | --- |
| Header / Hero | 헤더의 이름과 테마 버튼 아래에 이름·역할, 제목, 소개를 정리한다. 채워진 버튼은 ‘프로젝트 보기’ 하나로 두고 연락은 텍스트 링크로 둔다. 오른쪽에는 StayGate·Murmur·ECC를 제목과 근거 한 줄로 연결한다. 주 메뉴에 About을 추가해 본문 순서에 맞춘다. | 소개 아래 CTA 한 줄과 짧은 프로젝트·PR 이름 링크를 둔다. 390×844 첫 화면에서 Projects 제목과 첫 카드의 프로젝트명이 보이도록 여백을 줄인다. 메뉴 항목을 누르면 메뉴가 닫히고 본문으로 포커스가 이동한다. |
| Projects | 두 프로젝트를 세로로 나열하고 카드 안에서 왼쪽에 무엇을 만들었는지·검증 결과·상세 링크, 오른쪽에 실제 흐름을 요약한 작은 도식을 둔다. StayGate는 HOLD와 채널 전파, Murmur는 저장·SSE·재연결을 보여 준다. 기술 이름은 요약에 필요한 2~3개만 먼저 읽히게 한다. | 제목 → 상태와 핵심 결과 → 상세 링크 → 짧은 도식 → ‘설계·검증 펼치기’ 순서로 읽히게 한다. 상세 링크는 스택과 접힌 내용 위에 두고, 네이티브 토글로 열고 닫을 때도 같은 위치에 둔다. 나머지 스택과 문제·역할·판단·검증 근거는 펼친 영역에서 제공한다. |
| Open Source | ECC 저장소 링크와 병합 4건을 머리말에 붙인다. 본문은 ‘실행 코드·회귀 테스트’ 2건과 ‘기술 가이드·재현 SQL’ 2건을 묶어 PR 제목 링크, 번호, 해결 내용 한 줄로 보여 준다. 전체 병합 목록 링크는 하단에 둔다. | 저장소 소개 바로 아래 PR을 세로로 배치한다. 병합 상태는 묶음의 제목에서 읽히게 하고, 각 PR 제목의 링크 영역을 44px 이상 확보한다. |
| Experience | 기간 / 역할·개발 경험 2열을 사용한다. 긴 도입 문단과 목록을 ‘인증’, ‘배치·데이터’, ‘배포·관측’ 세 주제로 묶어 실제로 한 일을 앞에 둔다. 공개 자료와 연결되는 항목에 근거 링크를 둔다. | 기간 → 역할 → 주제별 업무 순서의 한 열로 읽히게 한다. 공개 경력의 기간·조직 표기와 회사명 공개 범위는 콘텐츠 기준을 따른다. |
| About / Stack | 개발 방식 소개와 기술 표를 나란히 두고, 스택은 기술군 → 활용처 또는 확인 가능한 프로젝트 링크 순서로 정리한다. 승인된 Murmur 작업 설명을 개발 방식의 구체적인 예로 연결한다. | 소개 → 작업 원칙 → 스택 순서로 배치한다. 스택 항목과 프로젝트 링크는 기술군 아래에서 자연스럽게 줄바꿈한다. |
| Contact / Footer | 연락 문장 한 줄 아래 ‘이메일 보내기’를 주 동작으로 두고 GitHub와 이메일 주소를 바로 확인할 수 있게 한다. Footer는 이름·연도와 상단 이동 링크를 한 줄로 둔다. | 이메일과 GitHub를 각각 한 줄짜리 터치 영역으로 둔다. 긴 이메일 주소는 셀 안에서 줄바꿈한다. |
| 404 | 짧은 한글 제목 아래 ‘프로젝트 목록’과 ‘홈으로’를 바로 제공한다. 공통 헤더와 콘텐츠 너비를 활용한다. | 복구 링크를 스크롤 없이 읽고 누를 수 있게 둔다. 정적 호스팅의 잘못된 주소에서도 HTTP 404와 복구 링크를 같이 확인한다. |

### 프로젝트 상세

공통 상단은 제목·한 문장 설명 → 역할·상태·검증 요약 → 핵심 흐름 순서로 구성한다. 아래 본문은 해결할 문제 → 제약과 판단 → 핵심 구현 → 검증과 결과 → 회고 순서로 읽고, 기술 스택과 담당 범위는 별도 근거로 찾을 수 있게 둔다. PC에서는 본문 옆 고정 목차, 모바일에서는 상단 요약 아래 ‘문제·설계·흐름·검증’ 바로가기를 둔다. 기존 상세 경로와 8개 본문 앵커는 계속 연결하고, 포트폴리오 링크로 직접 진입해도 제목이 고정 헤더 뒤에 가려지지 않게 한다.

| 화면 | 상단과 도식 | 검증 표현 |
| --- | --- | --- |
| StayGate | 상단 한 문장에 중앙 승인 재고 모델과 개인 프로젝트 담당 범위를 둔다. 요약 도식은 견적 → HOLD 트랜잭션 → Outbox 전파 → 채널 수렴 순서다. 본문에서 매진 시 롤백, 중복 요청 처리, 채널 장애 후 복구가 어느 단계에서 일어나는지 연결한다. | 초과 확정 0건과 4초 이내 수렴을 장애 주입 실험의 조건(가상 채널, 50 VU·10분, 로컬) 옆에 둔다. 같은 검증 영역에서 무장애 50 VU 전파 지연 p95 약 10초 / 목표 2초 미만도 함께 표시한다. |
| Murmur | 상단에 Java·Spring 백엔드와 모바일 담당 범위, 출시 전 상태를 둔다. 요약 도식은 요청 저장 → SSE 실행 선점 → 안전 검사 후 스트리밍 순서다. 재구독 때 저장된 완료 응답을 보낸다는 점은 별도 분기로 표시한다. | Backend 284개·Mobile 91개 테스트는 기존 로컬·Fake 기반 기록으로 표시한다. 실제 AI Provider 종합 평가 및 운영 배포 전이라는 상태를 결과와 함께 보여 준다. |

기술 시각화는 승인 데이터와 [현재 실행 흐름](../src/components/projects/flows.ts)에서 재구성한다. 홈 도식은 상세 본문과 같은 설명을 축약해 쓰고, 모든 단계는 모바일에서 세로로 읽는다. 상태는 색상과 함께 텍스트로 구별한다.

### 구현 순서와 판정 기준

1. **P0 — 공통 헤더·Hero·Projects.** 공통 간격과 링크 위계를 정한 뒤 카드 두 개를 함께 맞춘다. 390×844에서 첫 프로젝트 이름이 초기 화면에 들어오고, 프로젝트 앵커에 착지하면 상세 링크를 스크롤 없이 누를 수 있어야 한다. 토글의 시작 상태, 키보드 조작과 펼침 전후 링크 위치를 확인한다.
2. **P1 — StayGate 상세를 기준으로 공통 구조를 만든 뒤 Murmur 적용.** 상세 첫 뷰포트에 상태·담당 역할·핵심 결과를 둔다. 현재 경로, 북마크 앵커와 홈 복귀를 확인하고, 도식의 분기·수치·한계를 승인 데이터와 대조한다.
3. **P2 — Open Source·Experience·About·Contact·404.** 섹션별 요약과 링크 위계를 맞춘다. PR 제목과 번호가 실제 병합 PR을 가리키고, 기존 연락 수단과 404 복귀 동작이 작동해야 한다.
4. **출시 전 재검증.** 320·390·768·1440px 라이트/다크, 키보드 포커스와 메뉴 닫힘, 본문 앵커, 확대 시 줄바꿈, reduced motion 및 JS 없이 이동/접기를 확인한다. 가로 페이지 스크롤 없이 읽을 수 있고 텍스트 대조 4.5:1(큰 글자 3:1), 주요 터치 영역 44px 이상을 확인한다. 변경이 끝나면 정적 export와 기존 lint·typecheck·unit·정적 E2E를 실행한다.

## 14. 2026-12-26 다크 리디자인 (§12·§13의 시각·구성 결정을 대체)

근거: 사용자가 고른 다크 시안. "Vercel 같은 웹 느낌, 너무 두꺼운 글씨와 보색을 쓰지 말 것". 검증: [보고서](visual-validation/2026-12-26-dark/REPORT.md).

- **대체되는 항목:** 라이트 테마와 테마 버튼, 녹색 accent, radius 0, 모바일 `Menu` 펼침, Hero 근거 링크, 홈 카드의 More/Less, 홈 카드 안의 진행 단계와 흐름 미리보기. 카드에서 뺀 내용은 모두 상세 페이지에 있다.
- **토큰:** bg `#0a0a0a`, panel `#111111`, selected `#1f1f1f`, line `#2a2a2a`, control border `#6b6b6b`, text `#ededed`, muted `#a1a1a1`. 유채색 없음(E2E로 검사).
- **글자:** Geist(라틴)와 Noto Sans KR. 제목과 큰 숫자는 400, 버튼과 라벨은 500. 500을 넘는 굵기는 쓰지 않는다(E2E로 검사).
- **형태:** 버튼은 알약형, 패널 radius 14px. 컨테이너 1200px.
- **구성:** Hero → 기술 이름 띠 → Projects → Open Source와 Experience(≥64rem에서 2열) → About → GitHub → Contact. 시안에 없던 About·GitHub 섹션은 내용을 잃지 않으려고 같은 톤으로 남겼다.
- **메뉴:** Projects / Open Source / Experience와 Contact 버튼. 37.5rem 미만에서는 메뉴가 둘째 줄로 내려가고 헤더를 고정하지 않는다.
- **홈 수치:** `features.ts`의 문구와 숫자는 승인 기록을 인용한다. 기록과 달라지면 단위 테스트가 실패한다. Hero 수치 3개는 기록에서 직접 읽는다.
- **모션:** §12 규칙을 유지한다. StayGate 패널은 사용자가 버튼을 눌렀을 때만 바뀐다.

## 15. 2026-12-29 UI/UX 고도화 (§14의 색·굵기 원칙은 유지, 형태·구성·모션을 대체)

근거: 사용자 요청 "웹 포트폴리오 UI/UX 고도화". Linear·Vercel·Raycast·Stripe는 버튼 크기, 모서리, 전환 시간을 재서 참고했고 화면을 옮겨 오지는 않았다. 검증: [보고서](visual-validation/2026-12-29-ui-polish/REPORT.md).

- **유지:** 다크 단일 테마, 무채색, 굵기 500 이하, 글자는 흐려지지 않음, 승인 기록 인용. 상태는 색 대신 모양·채움·선 종류로 구별한다.
- **토큰:** 색, 글자 크기(`--fs-*`), 간격(`--s2`–`--s7`), 모서리(패널 12, 컨트롤 8, 막대 3, 알약), 그림자(안쪽 밝은 선 + 아래 그림자), 모션을 `globals.css` 맨 위에 모았다.
- **모션 토큰:** `--t-micro` 140ms(hover·press), `--t-state` 240ms(선택·전환), `--t-enter` 320ms(제목 진입), `--t-draw` 480ms(그래프·선), `--stagger` 60ms. 새 라이브러리는 없다.
- **모션 규칙:** 페이지를 열 때 한 번만 재생한다(§12의 재진입 반복을 대체). 처음부터 보이던 요소는 다시 그리지 않는다. 글자는 12px 이하로 움직이기만 하고, 선·막대·점만 그려진다. 숫자를 세어 올리는 효과는 중간값이 측정값처럼 보일 수 있어 쓰지 않는다. reduced motion, JS 없음, IntersectionObserver 없음에서도 내용이 모두 보인다.
- **버튼 역할:** primary는 다음 행동 하나, secondary는 다른 선택지나 도구, text는 문맥 안의 이동이다. 아이콘은 주소로 정한다(사이트 안 →, 밖 ↗, 메일은 봉투). 선택 탭은 알약이 미끄러지고, 재생 중 버튼은 `aria-disabled`로 두어 키보드 포커스를 잃지 않는다.
- **헤더:** 맨 위에서는 경계선이 없고 스크롤하면 생긴다. 밑줄 하나가 현재 섹션으로 옮겨 간다. 37.5rem 미만에서는 메뉴 줄만 고정한다. 64rem 미만 상세 페이지는 헤더 대신 프로젝트 목차를 고정한다.
- **그림의 종류 표시:** 측정값은 채운 사각형과 "실험 측정값", 동작 설명은 빈 사각형과 "동작 설명용 그림"으로 적는다.
  - StayGate: 다섯 단계 레일과 채널 8칸. 정상(체크), 장애를 막은 단계(채움), 복구(두 겹 원), 중단(점선).
  - TripRush: 0부터 시작하는 선형 축. "0–20ms 확대"는 축만 바꾸고, 축을 넘는 막대에는 끊은 표시를 넣는다.
  - WE-TRADE: 완료·처리 중·대기·거절. 순서만 보여 주며 처리 시간은 측정하지 않았다고 적는다. 재생은 사용자가 누를 때만 한다.
- **프로젝트 카드:** 이름과 구분 → 제목 → 설명 → 수치 2개(조건 포함) → 그림 → 기술과 상세 링크. 세 카드가 같은 순서를 쓴다.
- **상세:** 본문 폭을 넓혔다. 판단은 근거·대안을 나란히 두고, 구성도는 "핵심 구현"으로 옮겼다. 측정 결과는 숫자를 먼저 보인다. 바로 위 측정과 환경이 같으면 "위 측정과 같은 환경"으로 줄인다. 끝에 다음 프로젝트 링크를 둔다.

## 16. 2026-12-29 여러 페이지 구조와 다크 네이비·바이올렛 (§14의 무채색·굵기 원칙과 §15의 구성을 대체)

근거: 사용자 요청 "웹 포트폴리오 UI/UX 및 페이지 구조 전면 개편"과 시안 한 장. 시안의 분위기와 배치를 따르되, 내용과 수치는 승인된 기록만 쓴다. 검증: [보고서](visual-validation/2026-12-29-multipage/REPORT.md).

### 페이지 구성

| 주소 | 역할 |
| --- | --- |
| `/` | 첫인상, 핵심 결과 두 그래프, 프로젝트 미리보기, 경험·오픈소스 요약. 자세한 내용은 각 페이지로 보낸다 |
| `/projects/` | 카드 네 장(프로젝트 세 개와 오픈소스)과 분류 |
| `/projects/[slug]/` | 개요 → 문제 → 아키텍처 → 기술 선택 → 문제 해결 → 성과 → 회고 → 스택 |
| `/projects/open-source/` | 병합된 PR 다섯 건 |
| `/experience/`, `/tech/`, `/about/`, `/contact/` | 이력, 기술을 쓴 방식, 소개, 연락처 |

- 옛 한 페이지 주소(`/#projects`, `/#experience`, `/#open-source`, `/#about`, `/#contact`)는 홈의 같은 이름 구역으로 계속 이어진다.
- 메뉴 목록은 `components/layout/nav.ts` 하나를 헤더·모바일 메뉴·푸터가 함께 쓴다. 48rem 미만에서는 버튼 하나로 여는 전체 메뉴이며 브라우저 기본 popover라서 JavaScript 없이도 열린다.

### 시각 원칙

- **색:** 거의 검은 네이비 바탕(`--bg` #06070e)에 바이올렛 하나를 강조색으로 쓴다. 바이올렛은 현재 위치, 누를 것, 그래프의 최종 결과를 뜻한다. 비교 대상은 회청색이다. 뜻을 색만으로 전하지 않고 글자·모양을 함께 쓴다.
- **프로젝트별 색:** `--tint` 하나만 다르다. 화살표와 테두리 같은 작은 부분에만 쓰고 구조는 같다.
- **글자:** 굵기는 세 단계(제목 700, 이름표·버튼 600, 본문 400)만 쓴다. 한글 가변 글꼴은 굵기 종류마다 그리기 비용이 들어 500은 쓰지 않는다.
- **형태:** 카드 16, 패널 14, 컨트롤 10, 알약 버튼. 유리 효과와 네온 테두리는 쓰지 않는다. 깊이는 표면 밝기 세 단계와 안쪽 밝은 선으로 낸다.
- **토큰 위치:** `src/app/styles/base.css` 맨 위. 스타일은 `src/app/styles/`에 영역별로 나눴고 Tailwind는 초기화에만 쓴다.

### 히어로 파티클 웨이브

- **방식 선택:** 의존성 없는 WebGL2. Three.js와 React Three Fiber는 이 장면 하나를 위해 받을 코드가 크다. 2D Canvas는 점 8만여 개를 매 프레임 그리기 어렵고, 영상은 마우스에 반응하지 못한다.
- **움직임:** 표면 높이는 GPU에서 계산한다. 포인터가 지나간 자리는 감쇠하는 물결로 퍼지고, 세기와 방향은 포인터 속도를 따른다. 멈추거나 벗어나면 서서히 원래 모양으로 돌아간다. 포인터 주변의 옅은 빛과 작은 카메라 이동을 더했다. 기본 커서는 바꾸지 않는다.
- **읽기 보호:** 글자 쪽으로 갈수록 점이 옅어진다. 물결 위 네 낱말은 그 주제를 다룬 프로젝트로 가는 링크다.
- **비용 관리:** 첫 화면은 정지 이미지로 먼저 보이고, 브라우저가 한가할 때 렌더러를 불러와 같은 순간의 장면으로 바꾼다. 화면 밖이거나 탭이 가려지면 멈춘다. 프레임이 밀리면 해상도를 낮추고 마지막에 점의 수를 줄인다. 모바일과 터치 기기는 점 2만 6천 개로 자동 재생만 한다.
- **멈춤:** 오른쪽 아래 버튼으로 움직임을 멈추고 다시 재생한다(WCAG 2.2.2). 멈춘 상태는 스크롤해서 돌아와도 유지된다.
- **대체:** 동작 줄이기 설정에서는 한 장면만 그린다. WebGL2나 JavaScript가 없으면 정지 이미지가 남는다.

### 프로젝트 장면 이미지

StayGate는 설원 산장, TripRush는 구름 위 비행기 날개, WE-TRADE는 컨테이너선, 오픈소스는 갈라졌다 합쳐지는 유리관이다. `scripts/scenes`의 GLSL로 직접 렌더링해 저작권 문제가 없고 다시 만들 수 있다. 사실을 증명하는 자료가 아닌 분위기 그림이므로 대체 텍스트는 비운다. 좁은 카드에서 남길 부분은 `catalog.ts`의 `focus`로 정한다.

### 모션

- 페이지 이동은 React `ViewTransition`으로 옅어졌다가 올라온다. 프로젝트 카드의 그림은 상세 첫 화면으로 커지고, 메뉴 밑줄은 다음 메뉴로 미끄러진다. 지원하지 않는 브라우저는 바로 바뀐다.
- 화면 아래에 있던 덩어리만 처음 보일 때 한 번 올라온다. 처음부터 보이던 요소는 숨기지 않는다.
- 주요 버튼은 마우스 쪽으로 몇 픽셀 기울고, 상세 첫 화면의 그림은 본문보다 천천히 움직인다. 스크롤을 가로채지 않는다.
- 숫자를 세어 올리지 않는다(§15와 같은 이유: 중간값이 측정값처럼 보인다).

### 시안과 다르게 한 부분

- 시안의 99.9%와 131ms는 기록이 없어 쓰지 않았다. 0.63~0.72초는 재고 전파 p95가 아니라 디스패치 지연이라 쓰지 않았다. "Aegis AI Security"는 기록이 없는 프로젝트라 카드 자리에 오픈소스 기여를 넣었다.
- 목표에 못 미친 값(2초 안 전파 최고 84.6%)은 상세의 "주요 성과"에 "목표 미달" 표시와 함께 그대로 둔다.
