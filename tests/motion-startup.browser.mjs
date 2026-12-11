import assert from 'node:assert/strict';
import {chromium,firefox} from 'playwright-core';

const base=process.env.TEST_URL||'http://127.0.0.1:4174';
const engines=(process.env.TEST_BROWSERS||'chromium').split(',');
for(const engine of engines){
  const browser=await (engine==='firefox'?firefox:chromium).launch({headless:true,
    ...(engine==='chromium'?{channel:'chrome'}:process.env.FIREFOX_EXECUTABLE?{executablePath:process.env.FIREFOX_EXECUTABLE}:{})});
  try {
    const context=await browser.newContext({viewport:{width:1885,height:1000},reducedMotion:'no-preference'});
    await context.addInitScript(()=>{
      sessionStorage.setItem('reac_intro_seen','1');localStorage.setItem('reac_analytics_consent','denied');
      window.titleEntrances=[];
      new MutationObserver(records=>{
        for(const {target} of records)if(target.matches?.('[data-title-playing]'))window.titleEntrances.push(target.dataset.titleFx);
      }).observe(document,{subtree:true,attributes:true,attributeFilter:['data-title-playing']});
    });
    const page=await context.newPage(),errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    // Wait for the behavior under test, rather than unrelated background network activity.
    await page.goto(base);
    await page.waitForFunction(()=>document.querySelectorAll('.tfx-pending').length>=6);
    const firstPending = page.locator('h2.tfx-pending').first();
    const pendingTitle = (await firstPending.innerText()).replace(/\s+/g, ' ').trim();
    assert.ok(await page.getByRole('heading', { level: 2, name: pendingTitle, exact: true }).count(), 'pending heading missing from accessibility tree');
    assert.ok(await page.locator('.tfx-pending').count()>=6,engine+': headings never armed their entrances');
    assert.match(await page.locator('.p-hero__title').innerText(), /encuentren tu empresa/);
    for(const title of await page.locator('[data-title-fx]').all()){
      const effect=await title.getAttribute('data-title-fx');
      const markup=await title.innerHTML();
      await title.evaluate(node=>node.scrollIntoView({block:'center',behavior:'instant'}));
      await page.waitForFunction(fx=>window.titleEntrances.includes(fx),effect,{timeout:5000});
      await page.waitForFunction(node=>!node.hasAttribute('data-title-playing'),await title.elementHandle());
      assert.equal(await title.innerHTML(),markup,engine+': title markup changed');
      assert.equal(await title.evaluate(node=>getComputedStyle(node).opacity),'1');
      assert.equal(await title.evaluate(node=>node.style.transform),'');
    }
    assert.deepEqual(errors,[],engine);
    await context.close();
    console.log(`${engine}: static hero and section-title entrances verified.`);
  } finally {await browser.close();}
}
