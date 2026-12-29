import type { Content } from '../lib/content/types.ts';
export const profile: Content['profile'] = {
  "value": {
    "hero": {
      "displayName": "이유호",
      "role": "Backend Developer",
      "headline": "채널은 8개, 방은 하나.\n초과 예약은 0건.",
      "intro": "확정 권한을 중앙에 모으면 채널에 장애가 나도 초과 판매를 막을 수 있다고 봤습니다. 50\u00a0VU로 10분간 장애를 주입하고, 독립 검사기로 0건을 확인했습니다.",
      "primaryCTA": {
        "label": "Projects 보기",
        "href": "/projects/"
      },
      "secondaryCTA": {
        "label": "About me",
        "href": "/about/"
      }
    },
    "about": {
      "intro": "Spring 백엔드 개발자 이유호입니다.",
      "fullstackContext": "Java와 Spring으로 서버 애플리케이션을 개발합니다. ERP·물류 업무 시스템과 여러 팀 프로젝트에서 실무 경험을 쌓았습니다.",
      "backendFocus": "실무 프로젝트 WE-TRADE(쿠쿠 수입솔루션 구축)에서는 ERP 연계를 맡아, 오래 걸리던 전표 전송을 병렬로 바꾸고 전송 이력을 설계했습니다. 개인 프로젝트 StayGate에서는 판매 채널 8곳에 노출되는 숙소 재고가 장애 뒤에도 맞는지 장애 주입 실험과 독립 검사기로 확인했습니다.",
      "workingPrinciples": [
        "원인은 계측해서 찾습니다. StayGate 전파 지연도 처음엔 fan-out을 의심했지만, 계측해 보니 스케줄러 스레드 1개에 작업이 몰려 있었습니다.",
        "AI 응답은 서버 검사를 통과한 문장만 사용자에게 보냅니다. AI 분석 결과도 스키마 검사와 잠금을 거쳐 저장합니다.",
        "결정한 이유는 다른 사람이 같은 판단을 다시 따라갈 수 있도록 ADR이나 PR 설명으로 남깁니다."
      ],
      "featuredProjectIds": [
        "we-trade",
        "staygate"
      ]
    },
    "contact": {
      "intro": "채용이나 협업 관련 연락은 메일로 부탁드립니다. 공개 프로젝트의 코드와 실험 리포트는 GitHub에 있습니다.",
      "channels": [
        {
          "type": "github",
          "label": "GitHub",
          "href": "https://github.com/yuhoyuho"
        },
        {
          "type": "email",
          "label": "leeyuho123@naver.com",
          "href": "mailto:leeyuho123@naver.com"
        }
      ]
    }
  },
  "receipt": {
    "digest": "2193ced6943dd5bc230bba55d2fbca21709adda2085df5e791016004ccf08c06",
    "approvedPaths": [
      "hero.displayName",
      "hero.role",
      "hero.headline",
      "hero.intro",
      "hero.primaryCTA.label",
      "hero.primaryCTA.href",
      "hero.secondaryCTA.label",
      "hero.secondaryCTA.href",
      "about.intro",
      "about.fullstackContext",
      "about.backendFocus",
      "about.workingPrinciples.0",
      "about.workingPrinciples.1",
      "about.workingPrinciples.2",
      "about.featuredProjectIds.0",
      "about.featuredProjectIds.1",
      "contact.intro",
      "contact.channels.0.type",
      "contact.channels.0.label",
      "contact.channels.0.href",
      "contact.channels.1.type",
      "contact.channels.1.label",
      "contact.channels.1.href"
    ],
    "evidencePaths": [
      "hero.displayName",
      "hero.role",
      "hero.headline",
      "hero.intro",
      "hero.primaryCTA.label",
      "hero.primaryCTA.href",
      "hero.secondaryCTA.label",
      "hero.secondaryCTA.href",
      "about.intro",
      "about.fullstackContext",
      "about.backendFocus",
      "about.workingPrinciples.0",
      "about.workingPrinciples.1",
      "about.workingPrinciples.2",
      "about.featuredProjectIds.0",
      "about.featuredProjectIds.1",
      "contact.intro",
      "contact.channels.0.type",
      "contact.channels.0.label",
      "contact.channels.0.href",
      "contact.channels.1.type",
      "contact.channels.1.label",
      "contact.channels.1.href"
    ],
    "version": "user-requested-2026-12-13-tone-v1+dark-humanize-2026-12-26+multipage-hero-2026-12-29+staygate-headline+humanize-2026-12-29"
  }
};
