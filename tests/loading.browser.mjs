import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';

const base=process.env.TEST_URL||'http://127.0.0.1:4174';
const browser=await chromium.launch({channel:'chrome',headless:true});
try {
  for(const mode of ['normal','mobile','reduced','blocked-loader']) {
    const context=await browser.newContext({
      reducedMotion:mode==='reduced'?'reduce':'no-preference',
      ...(mode==='mobile'?{viewport:{width:390,height:844},isMobile:true,hasTouch:true}:{})
    });
    await context.addInitScript(()=>localStorage.setItem('reac_analytics_consent','denied'));
    if(mode==='blocked-loader')await context.route(/\/js\/loader\.[^/]+\.js$/,route=>route.abort());
    const page=await context.newPage();
    const errors=[];
    const fields=[];
    page.on('pageerror',error=>errors.push(error.message));
    page.on('request',request=>{if(/\/loader-field[.-]/.test(request.url()))fields.push(request.url());});
    for (const path of ['/', '/desarrollo-web', '/contacto']) {
      await page.goto(base + path, {waitUntil:'domcontentloaded'});
      assert.equal(await page.locator('html[data-intro]').count(), 0, path);
      assert.equal(await page.locator('h1').evaluate(node=>getComputedStyle(node).opacity),'1',path);
    }
    await page.goto(base+'/proyectos');
    if(mode==='mobile')assert.equal(await page.evaluate(()=>performance.getEntriesByType('resource').some(r=>/\/js\/loader\./.test(r.name))),false,'mobile fetched decorative loader');
    await page.waitForFunction(()=>!document.documentElement.hasAttribute('data-intro'),null,{timeout:18000});
    await page.waitForFunction(()=>{
      const title=document.querySelector('h1');
      return title&&Number(getComputedStyle(title).opacity)===1&&[...title.children].every(node=>Number(getComputedStyle(node).opacity)===1);
    });
    assert.equal(await page.locator('.rl').count(),0,mode+': loader remains');
    assert.match(await page.locator('h1').innerText(), /Proyectos con una historia que contar/);
    const firstFields=fields.length;
    await page.reload();
    assert.equal(await page.locator('html[data-intro]').count(),0,mode+': intro repeats');
    assert.equal(fields.length,firstFields,mode+': WebGL requested again');
    if(mode!=='normal')assert.equal(fields.length,0,mode+': unnecessary WebGL request');
    assert.deepEqual(errors,[],mode);
    await context.close();
  }
  console.log('Loading passed: first visit, repeat visit, reduced motion and blocked loader leave readable content without overlays.');
} finally {await browser.close();}
