import { chromium } from '@playwright/test';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const dir = 'docs/content-intake/2026-10-25/profile-evidence';
const browser = await chromium.launch({channel:'chrome'});
const page = await browser.newPage({reducedMotion:'reduce'});
const rows = [];
for (const width of [320,390,768,1440]) {
 await page.setViewportSize({width,height:900});
 await page.goto('http://127.0.0.1:3000/');
 const email = page.locator('#contact a[href^="mailto:"]');
 assert.equal(await email.getAttribute('href'),'mailto:leeyuho123@naver.com');
 assert.equal(await page.locator('.home-link').innerText(),'이유호');
 assert.match(await page.locator('#hero h1').innerText(),/비즈니스 요구사항/);
 assert.match(await page.locator('#about').innerText(),/ERP·물류/);
 assert.match(await page.locator('#contact').innerText(),/함께 성장하고 싶습니다/);
 assert.equal(await page.locator('#contact a[href="https://github.com/yuhoyuho"]').count(),1);
 const overflow = await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);
 assert.equal(overflow,false);
 rows.push({width,overflow,email:await email.getAttribute('href'),brand:await page.locator('.home-link').innerText()});
 if([390,1440].includes(width))for(const id of ['hero','about','contact'])await page.locator(`#${id}`).screenshot({path:`${dir}/${id}-${width}.png`});
}
fs.writeFileSync(`${dir}/profile-ui.json`,JSON.stringify({browser:browser.version(),rows},null,2));
await browser.close();
