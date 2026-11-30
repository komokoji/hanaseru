const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const browser=await webkit.launch();try{
 const c=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});await c.route('https://www.gstatic.com/**',r=>r.abort());const p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(process.env.HANASERU_TEST_URL||'http://127.0.0.1:8087');await p.click('#p30Start');await p.click('[data-pr=next]');const saved=await p.evaluate(()=>localStorage.getItem('hanaseru-priority-v1'));
 await p.click('#navHome');await p.click('#priorityHome summary');assert.equal(await p.locator('#p30Catalog button').count(),30);
 await p.locator('#p30Catalog [data-index="4"]').click();assert(await p.locator('#priority').isVisible());assert.equal(await p.locator('#setup').isVisible(),false);assert.match(await p.locator('#p30Title').innerText(),/5\. 理解/);await p.click('[data-pr=model]');await p.waitForFunction(()=>!document.querySelector('#hsAudio').paused);
 await p.click('#navHome');await p.locator('#p30Catalog [data-index="29"]').click();assert.match(await p.locator('#p30Title').innerText(),/30\./);await p.click('[data-pr=role]');assert.match(await p.locator('#p30Progress').innerText(),/ロールプレイ/);assert.equal(await p.evaluate(()=>localStorage.getItem('hanaseru-priority-v1')),saved);
 await p.click('#navTop30');assert.equal(await p.locator('.p30-list li').count(),30);assert.match(await p.locator('.p30-list li').first().innerText(),/pediatric surgeon/);
 await p.locator('[data-pr=list-play]').first().click();await p.waitForFunction(()=>!document.querySelector('#hsAudio').paused);assert(await p.locator('#p30Search').isVisible());
 await p.fill('#p30Search','manageable');assert.equal(await p.locator('.p30-list li:visible').count(),1);await p.locator('.p30-list li:visible [data-term=manageable]').click();assert.match(await p.locator('.p30-list li:visible .p30-meaning').innerText(),/無理なく/);
 await p.fill('.p30-list li:visible .p30-lookup','keep track');assert.match(await p.locator('.p30-list li:visible .p30-dictionary').getAttribute('href'),/keep%20track/);
 await p.fill('#p30Search','zzzz-no-match');assert.equal(await p.locator('#p30Found').innerText(),'0件');await p.fill('#p30Search','');
 for(const width of [320,390,768]){await p.setViewportSize({width,height:844});assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));}
 await p.setViewportSize({width:390,height:844});await p.screenshot({path:'/tmp/hanaseru-phrase-list.png',fullPage:false});
 await p.locator('[data-pr=list-role]').first().click();await p.waitForFunction(()=>!document.querySelector('#hsAudio').paused);assert.match(await p.locator('#p30Progress').innerText(),/ロールプレイ/);assert.equal(await p.locator('#p30Body .en').isVisible(),false);
 await p.locator('#p30Body summary').filter({hasText:'答えの例'}).click();assert(await p.locator('#p30Body .en').isVisible());await p.click('[data-pr=next-role]');assert.match(await p.locator('#p30Title').innerText(),/小児外科/);
 assert.equal(await p.evaluate(()=>localStorage.getItem('hanaseru-priority-v1')),saved);assert.deepEqual(errors,[]);console.log('PASS inline phrase audio, 30 searchable cards, token lookup, dictionary link, roleplay prompt/model/next, daily state preserved, responsive');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exit(1)});
