import { test, expect } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
const evidence = process.env.PHASE5_EVIDENCE_DIR ?? 'docs/phase5-evidence';
const render = (mode: string) => execFileSync(process.execPath, ['--import', './tests/support/tsx-hooks.mjs', './tests/support/render-fixture.tsx', mode], { encoding:'utf8' });
test('six sections, native menus, anchors, empty state and no public fixture', async ({ page }) => {
 const errors: string[] = []; page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/');
 expect(await page.locator('main > section').evaluateAll(nodes=>nodes.map(n=>n.id))).toEqual(['hero','about','projects','open-source','experience','contact','github']);
 await expect(page.locator('h1')).toHaveCount(1); await expect(page.locator('main h2')).toHaveCount(6);
 await expect(page.locator('main')).not.toContainText('TEST_FIXTURE_ONLY'); await expect(page.locator('#projects a[href^="/projects/"]')).toHaveCount(4);
 const mobile = page.viewportSize()!.width < 768;
 if(mobile) { await page.getByText('Menu',{exact:true}).focus(); await page.keyboard.press('Enter'); await expect(page.locator('.mobile-nav')).toHaveAttribute('open',''); }
 const nav = page.getByRole('navigation',{name:mobile?'모바일 주 메뉴':'주 메뉴',exact:true});
 await nav.getByRole('link',{name:'Projects',exact:true}).focus(); await page.keyboard.press('Enter'); await expect(page).toHaveURL(/#projects$/);
 expect(await page.locator('#projects').evaluate(n=>n.getBoundingClientRect().top)).toBeGreaterThanOrEqual(0);
 await page.getByRole('link',{name:'Top',exact:true}).click(); await expect(page).toHaveURL(/#top$/);
 expect(errors).toEqual([]);
});
test('representative widths, focus and computed contrast',async({page},info)=>{
 test.skip(info.project.name !== 'desktop', '대표 폭 검사는 desktop 프로젝트에서 한 번 실행');
 mkdirSync(evidence,{recursive:true}); const results=[];
 for(const width of [320,390,767,768,769,1023,1024,1025,1440]){
 await page.setViewportSize({width,height:900}); await page.goto('/');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 await page.keyboard.press('Tab');await expect(page.getByText('Skip to content')).toBeFocused();
 const focus=await page.getByText('Skip to content').evaluate(n=>getComputedStyle(n).outlineStyle);expect(focus).not.toBe('none');
 const colors=await page.locator('#hero,#about,#contact').evaluateAll(nodes=>nodes.map(n=>{const c=getComputedStyle(n);return {id:n.id,text:c.color,bg:c.backgroundColor};}));
 function luminance(rgb:string){const v=rgb.match(/[\d.]+/g)!.slice(0,3).map(Number).map(x=>{x/=255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4;});return v[0]*.2126+v[1]*.7152+v[2]*.0722;}
 const ratios=colors.map(c=>{const a=luminance(c.text),b=luminance(c.bg);return {id:c.id,ratio:(Math.max(a,b)+.05)/(Math.min(a,b)+.05)};});ratios.forEach(r=>expect(r.ratio).toBeGreaterThanOrEqual(4.5));results.push({width,overflow:false,ratios});
 if([390,768,1440].includes(width)){await page.locator('body').click({position:{x:1,y:1}});await page.screenshot({path:`${evidence}/home-${width}.png`,fullPage:true});}
 }
 writeFileSync(`${evidence}/viewports.json`,JSON.stringify(results,null,2)+'\n');
});
test('test-only static detail and populated sections render with long content',async({page},info)=>{
 await page.goto('/'); const styles=await page.locator('link[rel=stylesheet]').evaluateAll(nodes=>nodes.map(n=>(n as HTMLLinkElement).href));
 for(const mode of ['detail','performed','home','home-three']){
 const html=render(mode); await page.setContent(`<!doctype html><html lang="ko"><head>${styles.map(h=>`<link rel="stylesheet" href="${h}">`).join('')}</head><body><main>${html}</main></body></html>`);
 await page.locator('link[rel=stylesheet]').evaluateAll(nodes=>Promise.all(nodes.map(n=>{const l=n as HTMLLinkElement;return l.sheet?Promise.resolve():new Promise(r=>l.onload=r);}))); 
 await expect(page.locator('h1')).toHaveCount(1);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 if(mode.startsWith('home')){await expect(page.locator('.project-card')).toHaveCount(mode==='home-three'?3:1);await expect(page.locator('#experience')).toContainText('2020 — 2021.02');await expect(page.locator('#about a')).toHaveAttribute('href','/projects/test-0/');}
 else {await expect(page.locator('.detail-body h2')).toHaveCount(8);await expect(page.locator('.metric')).toHaveCount(0);await expect(page.locator('figure')).toHaveCount(0);await expect(page.locator('#roles')).toContainText('공동 담당');await expect(page.locator('#verification')).toContainText(mode==='performed'?'합성 관찰':'실제 검증을 수행하지 않은');
 const desktop=page.viewportSize()!.width>=1024;const toc=page.getByRole('navigation',{name:desktop?'프로젝트 목차':'프로젝트 주요 목차',exact:true});
 await toc.getByRole('link',{name:desktop?'회고':'검증',exact:true}).press('Enter');await expect(page).toHaveURL(desktop?/#retrospective$/:/#verification$/);
 if(mode==='detail'){mkdirSync(evidence,{recursive:true});await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:`${evidence}/detail-test-only-${info.project.name}.png`,fullPage:true});}}
 }
});
test('unapproved project URL must return 404 rather than a server error', async ({ page }, info) => {
 const response = await page.goto('/projects/not-approved/');
 const status = response?.status();
 const detailHeadings = await page.locator('.detail-body h2').count();
 const body = await page.locator('body').innerText();
 await info.attach('detail-http-observation', { body: JSON.stringify({ expectedStatus: 404, actualStatus: status, detailHeadings, emptyParamsError: body.includes('at least one route must be generated') }, null, 2), contentType: 'application/json' });
 mkdirSync(evidence, { recursive: true });
 writeFileSync(`${evidence}/detail-http-${info.project.name}.json`, JSON.stringify({ expectedStatus: 404, actualStatus: status, detailHeadings, emptyParamsError: body.includes('at least one route must be generated') }, null, 2) + '\n');
 await expect(page.locator('body')).not.toContainText('TEST_FIXTURE_ONLY');
 expect(detailHeadings).toBe(0);
 expect(status, '미승인 상세 URL은 404여야 하며 알려진 500도 기술 결함으로 실패 처리한다').toBe(404);
 await expect(page.getByRole('main').getByRole('link',{name:'Home',exact:true})).toHaveAttribute('href','/');
 await page.getByRole('main').getByRole('link',{name:'View Projects'}).click();
 await expect(page).toHaveURL(/\/#projects$/);
});
test('no JavaScript and reduced motion keep navigation and sections usable',async({browser})=>{const context=await browser.newContext({javaScriptEnabled:false,reducedMotion:'reduce',baseURL:test.info().project.use.baseURL});const page=await context.newPage();await page.goto('/');await expect(page.locator('main > section')).toHaveCount(7);await expect(page.locator('#hero h1')).toBeVisible();await context.close();});
test('tablet populated layout and home runtime requests',async({page},info)=>{
 test.skip(info.project.name !== 'desktop', '대표 폭 검사는 desktop 프로젝트에서 한 번 실행');
 const errors:string[]=[];const failures:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('requestfailed',r=>failures.push(r.url()));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 await page.setViewportSize({width:768,height:1024});await page.goto('/');await page.getByRole('link',{name:'View Projects'}).click();expect(errors).toEqual([]);expect(failures).toEqual([]);
 const styles=await page.locator('link[rel=stylesheet]').evaluateAll(nodes=>nodes.map(n=>(n as HTMLLinkElement).href));
 for(const mode of ['home-three','detail']){
 await page.setContent(`<html lang="ko"><head>${styles.map(h=>`<link rel="stylesheet" href="${h}">`).join('')}</head><body><main>${render(mode)}</main></body></html>`);
 await page.evaluate(()=>document.fonts.ready);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 await page.screenshot({path:`${evidence}/${mode}-test-only-tablet.png`,fullPage:true});
 }
});
