const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const browser=await webkit.launch();try{
 const c=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});await c.route('https://www.gstatic.com/**',r=>r.abort());
 const p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto(process.env.HANASERU_TEST_URL||'http://127.0.0.1:8087');
 await p.click('#p30Start');await p.click('[data-pr=next]');const saved=await p.evaluate(()=>localStorage.getItem('hanaseru-priority-v1'));
 await p.click('#navTop30');assert.equal(await p.locator('.p30-list li').count(),30);
 await p.click('#p30Body [data-pr=pick][data-index="4"]');assert.match(await p.locator('#p30Title').innerText(),/理解/);
 await p.locator('#p30Body summary').filter({hasText:'意味・単語'}).click();await p.getByRole('button',{name:'joins',exact:true}).click();assert.match(await p.locator('.p30-meaning').innerText(),/加わる/);
 await p.selectOption('#p30Rate','0.7');await p.click('[data-pr=repeat-model]');await p.waitForFunction(()=>!document.querySelector('#hsAudio').paused&&document.querySelector('#hsAudio').currentTime>0.1);assert.equal(await p.$eval('#hsAudio',a=>a.playbackRate),0.7);
 await p.$eval('#hsAudio',a=>a.currentTime=a.duration-0.1);await p.waitForFunction(()=>document.querySelector('#p30RepeatStatus').textContent.includes('2秒後'));
 await p.waitForFunction(()=>!document.querySelector('#hsAudio').paused&&document.querySelector('#hsAudio').currentTime<3); // actual repeat
 await p.click('#hsStop');await p.waitForTimeout(2400);assert(await p.$eval('#hsAudio',a=>a.paused));
 await p.locator('#p30Body summary').filter({hasText:'相手の言葉'}).click();await p.click('[data-pr=repeat-heard]');await p.waitForFunction(()=>!document.querySelector('#hsAudio').paused);await p.click('#navTop30');await p.waitForTimeout(2400);assert(await p.$eval('#hsAudio',a=>a.paused));
 await p.click('#p30Body [data-pr=pick][data-index="29"]');await p.locator('[data-pr=next-card]').first().click();assert.match(await p.locator('#p30Title').innerText(),/1\. 名前/);
 assert.equal(await p.evaluate(()=>localStorage.getItem('hanaseru-priority-v1')),saved);
 for(const width of [320,390,768]){await p.setViewportSize({width,height:844});assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));}
 await p.setViewportSize({width:390,height:844});await p.screenshot({path:'/tmp/hanaseru-v90-practice.png',fullPage:true});
 await p.click('#navTop30');await p.click('#p30Body [data-pr=start]');assert.match(await p.locator('#p30Progress').innerText(),/2 \/ 4/);
 await p.evaluate(()=>navigator.serviceWorker.ready);await p.waitForFunction(()=>navigator.serviceWorker.controller);
 await p.evaluate(async()=>{const c=await caches.open((await (await fetch('./sw.js')).text()).match(/var CACHE = "([^"]+)"/)[1]);if(!await c.match('./priority-words.js'))throw Error('no offline glossary');});
 assert.deepEqual(errors,[]);console.log('PASS top30 direct selection, glossary, speed, real repeat audio, stop, navigation cancellation, wrap, daily preservation, responsive, offline glossary');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exit(1)});
