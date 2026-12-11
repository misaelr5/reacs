import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
import {chromium} from 'playwright-core';
import AxeBuilder from '@axe-core/playwright';

const base = process.env.TEST_URL || 'http://127.0.0.1:4174';
const browser = await chromium.launch({channel:'chrome', headless:true});
mkdirSync('artifacts', {recursive:true});
try {
  const context = await browser.newContext({viewport:{width:1440,height:1100}});
  await context.addInitScript(() => localStorage.setItem('reac_analytics_consent','denied'));
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(base);
  const headline = 'Una web para que encuentren tu empresa y sepan cómo consultarte.';
  assert.equal(await page.locator('.p-hero__title').innerText(), headline);
  assert.equal(await page.locator('[data-hero-words]').count(), 0);
  assert.equal(await page.locator('.p-hero__btn').first().getAttribute('href'), '/contacto');
  assert.equal(await page.locator('#hero-sec [data-dock]').count(), 0);
  assert.equal(await page.locator('.home-footer [data-dock] .p-dock__item').count(), 3);
  assert.equal(await page.locator('.p-hero__avatars').count(), 0);
  assert.equal(await page.locator('.p-hero__proof').getAttribute('href'), '/proyectos/mas-servicios');
  for (const button of await page.locator('.p-hero__btn').all()) {
    assert.equal(await button.evaluate(node => getComputedStyle(node).textDecorationLine), 'none');
  }
  const atmosphere = page.locator('#hero-sec [data-hero-atmosphere]');
  assert.equal(await atmosphere.getAttribute('aria-hidden'), 'true');
  assert.equal(await atmosphere.evaluate(node => node.style.getPropertyValue('--hero-p')), '0.000');
  await page.evaluate(() => scrollTo({top:innerHeight / 2,behavior:'instant'}));
  await page.waitForTimeout(100);
  assert.ok(Number(await atmosphere.evaluate(node => node.style.getPropertyValue('--hero-p'))) > 0, 'Atmosphere follows scroll');
  for (let i = 0; i < 4; i++) {
    await page.evaluate(() => scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'}));
    await page.waitForTimeout(300);
  }
  const icon = page.locator('.p-dock__item').first();
  await icon.hover();
  await page.waitForTimeout(250);
  assert.ok(await icon.evaluate(node => node.getBoundingClientRect().width) > 46, 'Footer dock magnifies');
  await page.mouse.move(0,0);
  await page.evaluate(() => scrollTo({top:0,behavior:'instant'}));

  await page.emulateMedia({reducedMotion:'reduce'});
  await page.waitForTimeout(200);
  for (const width of [320,375,390,620,768,980,1024,1440]) {
    await page.setViewportSize({width,height:1100});
    await page.waitForTimeout(850);
    const bounds = await page.evaluate(() => {
      const title = document.querySelector('.p-hero__title');
      const range = document.createRange();
      range.selectNodeContents(title);
      const text = range.getBoundingClientRect();
      return { page:document.documentElement.scrollWidth, left:text.left, right:text.right };
    });
    assert.ok(bounds.page <= width, `Page overflow at ${width}`);
    assert.ok(bounds.left >= 0 && bounds.right <= width, `Headline clipped at ${width}`);
    if ([390,1440].includes(width)) await page.screenshot({path:`artifacts/hero-${width}.png`});
  }
  const axe = await new AxeBuilder({page}).include('#hero-sec').withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();
  assert.deepEqual(axe.violations.map(v => ({id:v.id,nodes:v.nodes.map(n => n.target)})), []);
  const noJS = await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844}});
  const staticPage = await noJS.newPage(); await staticPage.goto(base);
  assert.equal(await staticPage.locator('.p-hero__title').innerText(), headline);
  assert.equal(await staticPage.locator('[data-hero-motion]').count(), 0);
  assert.equal(await staticPage.locator('.p-hero__avatars').count(), 0);
  assert.equal(await staticPage.locator('.p-hero__proof').getAttribute('href'), '/proyectos/mas-servicios');
  await noJS.close();
  const touch = await browser.newContext({isMobile:true,hasTouch:true,viewport:{width:390,height:844}});
  await touch.addInitScript(() => {
    localStorage.setItem('reac_analytics_consent','denied');
    sessionStorage.setItem('reac_intro_seen','1');
  });
  const touchPage = await touch.newPage();
  await touchPage.goto(base);
  await touchPage.evaluate(() => scrollTo({top:innerHeight / 2,behavior:'instant'}));
  const touchAtmosphere = await touchPage.locator('[data-hero-atmosphere]').evaluate(node => ({
    progress: getComputedStyle(node).getPropertyValue('--hero-p').trim(),
    grain: getComputedStyle(node.querySelector('.p-hero__grain')).animationName,
    meteor: getComputedStyle(node.querySelector('.p-hero__meteor'),'::before').animationName
  }));
  assert.deepEqual(touchAtmosphere, {progress:'0.000',grain:'none',meteor:'none'});
  await touch.close();
  assert.deepEqual(errors, []);
  console.log('Hero passed: static commercial headline, footer dock, desktop and touch atmosphere, reduced motion, 8 widths, Axe and no JavaScript.');
} finally {
  await browser.close();
}
