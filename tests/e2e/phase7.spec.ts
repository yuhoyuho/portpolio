import { test, expect } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { content } from '../../src/content/index';
const emptySectionCount = (content.profile ? 0 : 3) + (content.experiences.length ? 0 : 1) + (content.projects.length ? 0 : 1) + (content.skills.length ? 0 : 1);
const evidence = process.env.PHASE7_EVIDENCE_DIR ?? 'docs/phase7-evidence';
const save = (name: string, value: unknown) => { mkdirSync(evidence, { recursive: true }); writeFileSync(`${evidence}/${name}.json`, JSON.stringify(value, null, 2)); };

test('Phase7 automated accessibility: landmarks, heading order, ARIA and keyboard sequence', async ({ page }, info) => {
 await page.goto('/');
 await expect(page.getByRole('banner')).toHaveCount(1); await expect(page.getByRole('contentinfo')).toHaveCount(1);
 await expect(page.getByRole('main')).toHaveCount(1);
 await expect(page.locator('main h1')).toHaveCount(1);await expect(page.locator('main h2')).toHaveCount(6);
 const levels=await page.locator('main h1,main h2,main h3').evaluateAll(ns=>ns.map(n=>Number(n.tagName.slice(1))));
 levels.forEach((level,i)=>{if(i)expect(level).toBeLessThanOrEqual(levels[i-1]+1);});
 const invalid = await page.locator('[aria-labelledby]').evaluateAll(ns => ns.filter(n => n.getAttribute('aria-labelledby')!.split(/\s+/).some(id => !document.getElementById(id))).map(n => n.outerHTML)); expect(invalid).toEqual([]);
 const mobile = page.viewportSize()!.width < 768;
 await expect(page.getByRole('navigation')).toHaveCount(mobile ? 0 : 1);
 await page.keyboard.press('Tab'); await expect(page.locator('.skip-link')).toBeFocused();
 await page.keyboard.press('Tab'); await expect(page.locator('.home-link')).toBeFocused();
 const sequence: string[] = [];
 // Mobile: name → theme switch → menu. Desktop: name → menu links → theme switch.
 if(mobile){await page.keyboard.press('Tab');await expect(page.locator('.theme-toggle')).toBeFocused();await page.keyboard.press('Tab');await expect(page.locator('.mobile-nav summary')).toBeFocused();await page.keyboard.press('Enter');}
 for (const label of ['About','Projects','Open Source','Experience','Contact']) {await page.keyboard.press('Tab');sequence.push(await page.locator(':focus').innerText());expect(sequence.at(-1)).toBe(label);}
 await page.keyboard.press('Shift+Tab'); await expect(page.locator(`${mobile?'.mobile-nav':'.desktop-nav'} a[href="/#experience"]`)).toBeFocused();
 if(mobile){await page.keyboard.press('Escape');await expect(page.locator('.mobile-nav summary')).toBeFocused();}
 await page.getByRole('link',{name:'View Projects'}).focus();await page.keyboard.press('Enter');await expect(page).toHaveURL(/#projects$/);
 await expect(page.locator(`${mobile?'.mobile-nav':'.desktop-nav'} a[href="/#projects"]`)).toHaveAttribute('aria-current','location');
 save(`semantics-${info.project.name}`, {sequence, invalid});
});

for (const colorScheme of ['light','dark'] as const) test(`Phase7 computed text contrast and all visible touch targets across states (${colorScheme})`, async ({page},info)=>{
 await page.emulateMedia({reducedMotion:'reduce',colorScheme});await page.goto('/');
 if(page.viewportSize()!.width<768)await page.locator('.mobile-nav summary').click();
 // Prevent state sampling clicks from navigating or closing native details. The theme switch is left out:
 // pressing it would flip the theme mid-sample (its size and states are covered by theme.spec).
 await page.evaluate(()=>document.addEventListener('click',e=>e.preventDefault(),true));
 const failures: unknown[]=[];const rows=[];
 const links=page.locator('header a,header summary,main a,footer a');
 for(let i=0;i<await links.count();i++){
 const link=links.nth(i);if(!await link.isVisible())continue;
 for(const state of ['default','hover','focus','active']){
 await page.mouse.move(0,0);await link.evaluate(n=>(n as HTMLElement).blur());
 if(state==='hover'||state==='active')await link.hover();if(state==='focus'){await page.keyboard.press('Tab');await link.focus();}if(state==='active')await page.mouse.down();
 await page.waitForTimeout(5);
 const row=await link.evaluate((n,state)=>{const c=getComputedStyle(n);return {text:n.textContent,state,fg:c.color,bg:(()=>{let e:Element|null=n;while(e){const b=getComputedStyle(e).backgroundColor;if(b!=='rgba(0, 0, 0, 0)'&&b!=='transparent')return b;e=e.parentElement;}return 'rgb(255,255,255)';})(),width:n.getBoundingClientRect().width,height:n.getBoundingClientRect().height,outline:c.outlineStyle};},state);
 if(state==='active')await page.mouse.up();
 function lum(s:string){const v=s.match(/[\d.]+/g)!.slice(0,3).map(Number).map(x=>(x/=255)<=.04045?x/12.92:((x+.055)/1.055)**2.4);return v[0]*.2126+v[1]*.7152+v[2]*.0722;}
 const a=lum(row.fg),b=lum(row.bg);const ratio=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);rows.push({...row,ratio});if(ratio<4.5||row.width<44||row.height<44||(state==='focus'&&row.outline==='none'))failures.push(rows.at(-1));
 }
 }
 const text=await page.locator('main p, main h1, main h2, main .empty-state,footer .meta').evaluateAll(ns=>ns.map(n=>{const c=getComputedStyle(n);let e:Element|null=n;let bg='rgb(255,255,255)';while(e){const b=getComputedStyle(e).backgroundColor;if(b!=='rgba(0, 0, 0, 0)'){bg=b;break;}e=e.parentElement;}const lum=(s:string)=>{const v=s.match(/[\d.]+/g)!.slice(0,3).map(Number).map(x=>(x/=255)<=.04045?x/12.92:((x+.055)/1.055)**2.4);return v[0]*.2126+v[1]*.7152+v[2]*.0722;};const a=lum(c.color),b=lum(bg);return {text:n.textContent,ratio:(Math.max(a,b)+.05)/(Math.min(a,b)+.05)};}));
 save(`contrast-${info.project.name}-${colorScheme}`,{rows,text,failures});expect(failures).toEqual([]);text.forEach(r=>expect(r.ratio).toBeGreaterThanOrEqual(4.5));
});

test('Phase7 320 through 1920 empty layout, clipping and native anchors',async({page},info)=>{
 await page.emulateMedia({reducedMotion:'reduce'});const rows=[];
 for(const width of [320,360,390,767,768,769,1023,1024,1025,1279,1280,1281,1440,1920]){
 await page.setViewportSize({width,height:900});await page.goto('/');
 const row=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,clipped:Array.from(document.querySelectorAll('main h1,main h2,.empty-state,main a')).filter(n=>(n.scrollWidth>n.clientWidth+1&&/hidden|clip/.test(getComputedStyle(n).overflowX))||(n.scrollHeight>n.clientHeight+1&&/hidden|clip/.test(getComputedStyle(n).overflowY))).map(n=>n.outerHTML)}));rows.push(row);expect(row.scroll).toBeLessThanOrEqual(width+1);expect(row.clipped).toEqual([]);
 await expect(page.locator('.empty-state')).toHaveCount(process.env.LOCAL_CONTENT_PREVIEW === '1' ? emptySectionCount : 0);await expect(page.locator('main')).not.toContainText(/TEST_FIXTURE_ONLY|TODO:|fixture@example/);await expect(page.locator('#projects a[href^="/projects/"]')).toHaveCount(content.projects.length);
 await page.getByRole('link',{name:'View Projects'}).click();const top=await page.locator('#projects').evaluate(n=>n.getBoundingClientRect().top);expect(top).toBeGreaterThanOrEqual(0);expect(top).toBeLessThan(800);await expect(page).toHaveURL(/#projects$/);await page.waitForTimeout(100);expect(await page.locator('#projects').evaluate(n=>n.getBoundingClientRect().top)).toBe(top);
 if([320,390,768,1440,1920].includes(width)){await page.goto('/');await page.screenshot({path:`${evidence}/home-${info.project.name}-${width}.png`,fullPage:true});}
 }
 save(`responsive-${info.project.name}`,rows);
});

test('Phase7 development loading and metadata observation (not production performance)',async({page,browser},info)=>{
 const errors:string[]=[];const failed:string[]=[];page.on('pageerror',e=>errors.push(e.message));page.on('requestfailed',r=>failed.push(r.url()));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 await page.addInitScript(()=>{const shifts:number[]=[];Object.assign(window,{phase7Shifts:shifts});new PerformanceObserver(list=>{for(const e of list.getEntries()){const s=e as PerformanceEntry & {hadRecentInput:boolean;value:number};if(!s.hadRecentInput)shifts.push(s.value);}}).observe({type:'layout-shift',buffered:true});});
 const response=await page.goto('/');await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(800);
 const observation=await page.evaluate(()=>({title:document.title,description:document.querySelector('meta[name=description]')?.getAttribute('content')??null,robots:document.querySelector('meta[name=robots]')?.getAttribute('content'),canonical:document.querySelector('link[rel=canonical]')?.getAttribute('href')??null,images:document.images.length,fonts:performance.getEntriesByType('resource').filter(e=>/\.(woff2?|ttf|otf)/.test(e.name)),resources:performance.getEntriesByType('resource').map(e=>{const r=e as PerformanceResourceTiming;return {name:r.name,type:r.initiatorType,transfer:r.transferSize,decoded:r.decodedBodySize};}),shifts:(window as unknown as {phase7Shifts:number[]}).phase7Shifts}));
 save(`loading-${info.project.name}`,{browser:browser.version(),status:response?.status(),viewport:page.viewportSize(),...observation,errors,failed});
 expect(response?.status()).toBe(200);expect(errors).toEqual([]);expect(failed).toEqual([]);expect(observation.title).toBe('이유호 | Backend Developer');expect(observation.robots).toBe('noindex, nofollow');expect(observation.canonical).toBeNull();expect(observation.fonts).toEqual([]);expect(observation.images).toBe(0);
});

test('Phase7 observer observe exception and no-JS native menu keyboard navigation',async({browser})=>{
 for(const mode of ['observe-throws','no-js']){
 const context=await browser.newContext({viewport:{width:390,height:844},javaScriptEnabled:mode!=='no-js'});
 if(mode==='observe-throws')await context.addInitScript(()=>{Object.defineProperty(window,'IntersectionObserver',{value:class {observe(){throw Error('observe unavailable');}disconnect(){}unobserve(){}}});});
 const page=await context.newPage();await page.goto('/');await page.locator('.mobile-nav summary').focus();await page.keyboard.press('Enter');await expect(page.locator('.mobile-nav')).toHaveAttribute('open','');await page.keyboard.press('Tab');await expect(page.locator('.mobile-nav a').first()).toBeFocused();await page.locator('.mobile-nav a[href="/#contact"]').focus();await page.keyboard.press('Enter');await expect(page).toHaveURL(/#contact$/);await expect(page.locator('#contact')).toBeVisible();await expect(page.locator('main > section')).toHaveCount(7);await context.close();
 }
});


test('Phase7 test-process long cards reflow at 320, 768, 1024 and 1920',async({page},info)=>{
 await page.goto('/');const styles=await page.locator('link[rel=stylesheet]').evaluateAll(ns=>ns.map(n=>(n as HTMLLinkElement).href));
 const html=execFileSync(process.execPath,['--import','./tests/support/tsx-hooks.mjs','./tests/support/render-fixture.tsx','home-three'],{encoding:'utf8'});const rows=[];
 for(const width of [320,768,1024,1920]){await page.setViewportSize({width,height:900});await page.setContent(`<html lang="ko"><head>${styles.map(h=>`<link rel="stylesheet" href="${h}">`).join('')}</head><body><main>${html}</main></body></html>`);await page.evaluate(()=>document.fonts.ready);
 const row=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,columns:getComputedStyle(document.querySelector('.project-grid')!).gridTemplateColumns.split(' ').length,clipped:Array.from(document.querySelectorAll('.project-card h3,.project-card p,.project-card li,.project-card a')).filter(n=>(n.scrollWidth>n.clientWidth+1&&/hidden|clip/.test(getComputedStyle(n).overflowX))||(n.scrollHeight>n.clientHeight+1&&/hidden|clip/.test(getComputedStyle(n).overflowY))).map(n=>n.tagName)}));rows.push(row);expect(row.scroll).toBeLessThanOrEqual(width+1);expect(row.columns).toBe(1);expect(row.clipped).toEqual([]);await expect(page.locator('.project-card')).toHaveCount(3);
 if(width===320)await page.screenshot({path:`${evidence}/long-cards-${info.project.name}-320.png`,fullPage:true});}
 save(`long-cards-${info.project.name}`,rows);
});
