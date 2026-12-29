// Synthetic values exist only in this test process. No Next route or src/content mutation.
import { renderToStaticMarkup } from 'react-dom/server';
import { ProjectDetail } from '../../src/components/projects/ProjectDetail';
import { contributionCardData, projectCardData } from '../../src/components/projects/cards';
import { ProjectCard } from '../../src/components/projects/ProjectCard';
import { ContributionList } from '../../src/components/open-source/ContributionList';
import { selectPublicContent } from '../../src/lib/content/public-selectors';
import { digest } from '../../src/lib/content/validate';
import type { Content, PublicProject, PublicRecord } from '../../src/lib/content/types';
function record<T>(value: T): PublicRecord<T> {
 const paths: string[] = [];
 function walk(v: unknown, p: string) { if (typeof v !== 'object' || v === null) paths.push(p); else Object.entries(v).forEach(([k,x]) => walk(x,p ? `${p}.${k}` : k)); }
 walk(value,''); return { value, receipt: { digest: digest(value), approvedPaths: paths, evidencePaths: paths, version: 'TEST_FIXTURE_ONLY' } };
}
const mode = process.argv[2] ?? 'detail';
const p: PublicProject = { id: 'test-only', category: 'personal', slug: 'test-only', publicTitle: '합성 UI 검사 '.repeat(12), summary: 'TEST_FIXTURE_ONLY — 실제 경력이나 게시 자료가 아닌 화면 검사', roleSummary: '검사 전용 역할 설명', overview: { purpose: '합성 화면 검사', audience: '테스트 실행기', periodLabel: '합성 기간' }, roles: { frontend: { status:'none',description:'검사 전용' }, backend: { status:'direct',description:'검사 전용' }, database: { status:'shared',description:'검사 전용' }, integration: { status:'none',description:'검사 전용' } }, stack: [{ name:'T'.repeat(120), usage:'긴 기술명 줄바꿈 검사' }], problem:['검사 전용 문제'], constraintsAndDecisions:[{ constraint:'합성 제약',decision:'합성 선택',owner:'검사 실행기',reason:'합성 이유' }], implementation:['합성 구현 설명'], verification: mode === 'performed' ? { status:'performed',method:'합성 방법',conditions:'합성 조건',observations:'합성 관찰',limitations:'합성 한계' } : { status:'notPerformed',statement:'실제 검증을 수행하지 않은 합성 사례',limitations:'실적 증명 아님' }, outcome:'합성 결과',outcomeSummary:'합성 결과 요약',retrospective:['합성 회고'] };
const count = 1;
const content: Content = { profile:record({hero:{displayName:'테스트 전용',role:'Backend Developer',headline:'합성 화면 검사용 제목',intro:'TEST_FIXTURE_ONLY',primaryCTA:{label:'프로젝트',href:'/#projects'},secondaryCTA:{label:'연락',href:'/#contact'}},about:{intro:'합성 소개',fullstackContext:'합성 개발 경험',backendFocus:'합성 관점'},contact:{channels:[{type:'email',label:'테스트 전용 주소',href:'mailto:fixture@example.invalid'}]}}),projects:Array.from({length:count},(_,i)=>record({...p,id:`test-${i}`,slug:`test-${i}`})),experiences:[record({id:'e',organizationLabel:'합성 조직',period:{start:{year:2020},current:false,end:{year:2021,month:2}},position:'합성 직무',responsibilities:['합성 담당 업무'],projectIds:['test-0']})],skills:[record({id:'s',name:'합성 기술',category:'합성 분류',usageContext:'합성 활용 맥락',evidenceRefs:[{type:'project',id:'test-0'},{type:'statement',description:'합성 근거 설명'}]})], contributions:[record({id:'test-oss',shortName:'TESTREPO',repository:{label:'합성 저장소 이름 '.repeat(6),href:'https://github.com/example-org/example-repo',fullName:'example-org/example-repo'},role:'합성 역할',summary:'TEST_FIXTURE_ONLY — 실제 기여가 아닌 긴 문구 줄바꿈 검사 '.repeat(4),targetBranch:'main',changes:[2,1].map(n=>({number:n,title:'합성 기여 제목 '.repeat(10)+'X'.repeat(60),summary:'합성 변경 설명 '.repeat(14),kind:n===2?'code' as const:'guide' as const,status:'merged' as const,href:`https://github.com/example-org/example-repo/pull/${n}`})),allChangesLink:{label:'합성 전체 보기 링크',href:'https://github.com/example-org/example-repo/pulls?q=is%3Amerged'}})] };
const data = selectPublicContent(content);
const cards = [...data.projects.map(projectCardData), ...data.contributions.map(contributionCardData)];
console.log(renderToStaticMarkup(mode === 'lists'
 ? <div className="container"><ul className="project-grid">{cards.map(card => <li key={card.slug}><ProjectCard card={card}/></li>)}</ul><ContributionList contribution={data.contributions[0]}/></div>
 : <ProjectDetail project={p}/>));
