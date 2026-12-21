import { test, expect } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const evidence = process.env.PHASE6_EVIDENCE_DIR ?? 'docs/phase6-evidence';
test('motion replays on each re-entry but never while in view, remains visible and tracks native section navigation', async ({page}, info) => {
 await page.addInitScript(() => {
  const events: {name:string; target:string; opacity:string; duration:string; easing:string}[]=[];
  Object.assign(window,{motionEvents:events});
  document.addEventListener('animationstart',event=>{const n=event.target as HTMLElement; if(['home-enter','section-reveal'].includes(event.animationName)){const c=getComputedStyle(n);events.push({name:event.animationName,target:n.closest('section')?.id ?? '',opacity:c.opacity,duration:c.animationDuration,easing:c.animationTimingFunction});}});
 });
 await page.goto('/');
 const countFor=(id:string)=>page.evaluate(id=>(window as unknown as {motionEvents:{target:string}[]}).motionEvents.filter(e=>e.target===id).length,id);
 // The hero is the first screen; its entrance plays on load.
 await page.locator('#hero').evaluate(n=>n.scrollIntoView({block:'start'}));
 await expect.poll(()=>countFor('hero')).toBeGreaterThan(0);
 // Settle Hero first; the enhancement deliberately caps simultaneous motion at four.
 await page.waitForTimeout(400);
 await page.locator('#about .section-heading').evaluate(n=>n.scrollIntoView({block:'start'}));
 await expect.poll(()=>countFor('about')).toBeGreaterThan(0);
 await page.waitForTimeout(400);
 const count=await countFor('about');
 // Scrolling while the heading stays on screen never replays it.
 await page.evaluate(()=>scrollBy(0,-40)); await page.waitForTimeout(400);
 expect(await countFor('about')).toBe(count);
 // Leaving it entirely and coming back replays it exactly once more.
 // About sits right under the hero, so leave it by going to Contact (fully off screen) before coming back.
 await page.locator('#contact').evaluate(n=>n.scrollIntoView({block:'start'})); await page.waitForTimeout(300);
 await page.locator('#about .section-heading').evaluate(n=>n.scrollIntoView({block:'start'}));
 await expect.poll(()=>countFor('about')).toBe(count*2);
 await page.waitForTimeout(400);
 expect(await countFor('about')).toBe(count*2);
 await page.locator('#experience').evaluate(n=>n.scrollIntoView({block:'start'}));
 await expect(page.locator('.desktop-nav a[href="/#experience"]')).toHaveAttribute('aria-current','location');
 const events=await page.evaluate(()=>(window as unknown as {motionEvents:{opacity:string;duration:string;easing:string}[]}).motionEvents);
 events.forEach(e=>{expect(e.opacity).toBe('1');expect(['0.2s','0.24s','0.32s']).toContain(e.duration);expect(e.easing).toBe('cubic-bezier(0.22, 1, 0.36, 1)');});
 mkdirSync(evidence,{recursive:true});writeFileSync(`${evidence}/motion-${info.project.name}.json`,JSON.stringify(events,null,2));
});
test('mobile menu Escape, anchor focus, touch and breakpoint focus transfer', async({page,browser})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/');
 const summary=page.locator('.mobile-nav summary');await summary.focus();await page.keyboard.press('Space');await expect(page.locator('.mobile-nav')).toHaveAttribute('open','');
 await page.keyboard.press('Tab');await page.keyboard.press('Escape');await expect(summary).toBeFocused();await expect(page.locator('.mobile-nav')).not.toHaveAttribute('open','');
 await summary.press('Enter');const link=page.locator('.mobile-nav a[href="/#projects"]');await link.focus();await page.keyboard.press('Enter');
 await expect(page.locator('#projects')).toBeFocused();await expect(page).toHaveURL(/#projects$/);await expect(page.locator('.mobile-nav')).not.toHaveAttribute('open','');
 await summary.press('Enter');await link.focus();await page.setViewportSize({width:768,height:1024});await expect(page.locator('.desktop-nav a[href="/#projects"]')).toBeFocused();
 await page.setViewportSize({width:767,height:900});await expect(summary).toBeFocused();
 await page.goto('/projects/staygate/');await summary.press('Enter');await page.locator('.mobile-nav a[href="/#about"]').press('Enter');
 await expect(page).toHaveURL(/\/#about$/);await expect(page.locator('#about')).toBeFocused();
 await expect(page.locator('.mobile-nav')).not.toHaveAttribute('open','');
 const touch=await browser.newContext({hasTouch:true,viewport:{width:390,height:844}});const p=await touch.newPage();await p.goto('/');await p.locator('.mobile-nav summary').tap();await p.locator('.mobile-nav a[href="/#contact"]').tap();await expect(p.locator('#contact')).toBeFocused();await touch.close();
});
test('reduce, missing or throwing observer and no JavaScript preserve content', async({browser})=>{
 for(const mode of ['reduce','missing','throws','no-js']){
 const context=await browser.newContext({reducedMotion:mode==='reduce'?'reduce':'no-preference',javaScriptEnabled:mode!=='no-js'});
 if(mode==='missing')await context.addInitScript(()=>{Object.defineProperty(window,'IntersectionObserver',{value:undefined});});
 if(mode==='throws')await context.addInitScript(()=>{Object.defineProperty(window,'IntersectionObserver',{value:class{constructor(){throw Error('observer unavailable');}}});});
 const page=await context.newPage();await page.goto('/');
 for(const id of ['hero','about','projects','open-source','experience','contact']){const n=page.locator(`#${id}`);await n.scrollIntoViewIfNeeded();await expect(n).toBeVisible();expect(await n.evaluate(n=>getComputedStyle(n).opacity)).toBe('1');}
 expect(await page.locator('main').evaluate(n=>n.getAnimations({subtree:true}).filter(a=>a.playState==='running').length)).toBe(0);
 if(mode==='no-js'){await page.locator('.mobile-nav summary').evaluate(n=>(n.closest('details') as HTMLDetailsElement).open=true);}
 await context.close();
 }
});
test('responsive semantics, keyboard, contrast and readable empty layout',async({page},info)=>{
 const rows=[];await page.emulateMedia({reducedMotion:'reduce'});
 for(const width of [320,390,767,768,769,1023,1024,1025,1279,1280,1281,1440]){
 await page.setViewportSize({width,height:900});await page.goto('/');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 await expect(page.locator('main')).toHaveCount(1);await expect(page.locator('h1')).toHaveCount(1);await expect(page.locator('main h2')).toHaveCount(6);
 await page.keyboard.press('Tab');await expect(page.locator('.skip-link')).toBeFocused();await page.keyboard.press('Enter');await expect(page.locator('main')).toBeFocused();
 const action=page.getByRole('link',{name:'View Projects'});await action.focus();
 const contrast=await action.evaluate(n=>{const c=getComputedStyle(n);return {fg:c.color,bg:c.backgroundColor,ring:c.outlineColor,height:n.getBoundingClientRect().height,outside:getComputedStyle(n.closest('section')!).backgroundColor};});expect(contrast.height).toBeGreaterThanOrEqual(44);
 function lum(s:string){const v=s.match(/[\d.]+/g)!.slice(0,3).map(Number).map(x=>{x/=255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4;});return v[0]*.2126+v[1]*.7152+v[2]*.0722;}
 function ratio(a:string,b:string){const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);}
 expect(ratio(contrast.fg,contrast.bg)).toBeGreaterThanOrEqual(4.5);expect(ratio(contrast.ring,contrast.outside)).toBeGreaterThanOrEqual(3);
 await action.hover();await page.mouse.down();const active=await action.evaluate(n=>{const c=getComputedStyle(n);return {fg:c.color,bg:c.backgroundColor};});await page.mouse.up();expect(ratio(active.fg,active.bg)).toBeGreaterThanOrEqual(4.5);
 rows.push({width,overflow:false,contrast,active});
 if([390,768,1440].includes(width)){await page.goto('/');await page.screenshot({path:`${evidence}/home-${info.project.name}-${width}.png`,fullPage:true});}
 }
 // Text-only 200% enlargement, distinct from an actual browser zoom audit.
 await page.setViewportSize({width:320,height:800});await page.goto('/');await page.addStyleTag({content:'html{font-size:200%}'});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);await expect(page.getByRole('link',{name:'View Projects'})).toBeVisible();
 mkdirSync(evidence,{recursive:true});writeFileSync(`${evidence}/responsive-${info.project.name}.json`,JSON.stringify(rows,null,2));
});

test('isolated cards expose content on hover and keyboard without clickable container',async({page})=>{
 await page.goto('/');const styles=await page.locator('link[rel=stylesheet]').evaluateAll(nodes=>nodes.map(n=>(n as HTMLLinkElement).href));
 const html=execFileSync(process.execPath,['--import','./tests/support/tsx-hooks.mjs','./tests/support/render-fixture.tsx','home-three'],{encoding:'utf8'});
 await page.setContent(`<html lang="ko"><head>${styles.map(h=>`<link rel="stylesheet" href="${h}">`).join('')}</head><body><main>${html}</main></body></html>`);
 const card=page.locator('.project-card').first();const text=await card.innerText();const link=card.locator('a').first();
 await card.hover();await page.waitForTimeout(180);const hovered=await card.evaluate(n=>getComputedStyle(n).borderColor);
 await page.mouse.move(0,0);await link.focus();await page.waitForTimeout(180);expect(await card.evaluate(n=>getComputedStyle(n).borderColor)).toBe(hovered);
 await expect(link).toBeFocused();expect(await link.evaluate(n=>getComputedStyle(n).outlineStyle)).not.toBe('none');expect(await card.innerText()).toBe(text);await expect(card).not.toHaveAttribute('tabindex');
});
test('rapid scroll, tab return and live reduced-motion leave no running movement',async({page})=>{
 await page.goto('/');await page.locator('#contact').scrollIntoViewIfNeeded();await page.locator('#hero').scrollIntoViewIfNeeded();
 await page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
 await page.emulateMedia({reducedMotion:'reduce'});
 expect(await page.locator('main').evaluate(n=>n.getAnimations({subtree:true}).filter(a=>a.playState==='running').length)).toBe(0);
 expect(await page.locator('.motion-enter,.motion-reveal').count()).toBe(0);
 await expect(page.locator('#hero h1')).toBeVisible();
});
