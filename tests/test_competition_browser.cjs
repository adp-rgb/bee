// Local browser test; needs existing Playwright and Chromium, no installation or external network.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..');
(async()=>{
 const server=http.createServer((req,res)=>{const name=req.url.split('?')[0].replace(/^\//,'')||'index.html';const file=path.join(root,name);if(!fs.existsSync(file)){res.writeHead(404);res.end();return;}res.setHeader('Content-Type',file.endsWith('.json')?'application/json':'text/html');res.end(fs.readFileSync(file));});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1280,height:900}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
 await page.route('**/*',route=>route.request().url().startsWith('http://127.0.0.1:')?route.continue():route.abort());
 await page.goto('http://127.0.0.1:'+server.address().port+'/');
 await page.waitForFunction(()=>ALL.length===360);
 assert.equal(await page.locator('.bee-release').textContent(),'V3.0.0');
 const nav=async key=>{const toggle=page.locator('#bee-menu-toggle');if(await toggle.isVisible()&&await toggle.getAttribute('aria-expanded')!=='true')await toggle.click();await page.locator('[data-work="'+key+'"]').click();};
 await nav('competition');
 assert.equal(await page.locator('#comp-scope').inputValue(),'Elementary');
 await page.selectOption('#comp-rivals','0');await page.selectOption('#comp-timing','20');
 await page.selectOption('#comp-scope','Varsity');await page.selectOption('#comp-subject','Geography');
 assert.match(await page.locator('#comp-availability').textContent(),/5 division-matched/);
 await page.locator('#comp-start').click();
 const first=await page.locator('#comp-prompt').textContent();
 assert.ok(first.split(' ').length<=4);
 await page.waitForTimeout(1550);assert.notEqual(await page.locator('#comp-prompt').textContent(),first);
 await page.keyboard.press('b');assert.equal(await page.locator('#comp-response').isVisible(),true);
 await page.locator('#comp-answer').fill('definitely incorrect');
 await page.locator('#comp-response button').click();
 assert.equal(await page.locator('#comp-feedback').isVisible(),true);assert.match(await page.locator('#comp-reason').textContent(),/wrong/);
 await page.locator('#comp-next').click();
 await page.locator('#comp-pause').click();let before=await page.locator('#comp-prompt').textContent();
 await page.waitForTimeout(1600);assert.equal(await page.locator('#comp-prompt').textContent(),before);
 await nav('mastery');assert.equal(await page.locator('#mastery-panel').isVisible(),true);await nav('competition');
 assert.equal(await page.locator('#comp-phase').textContent(),'Paused');
 await page.locator('#comp-pause').click();await page.locator('#comp-buzz').click();assert.equal(await page.locator('#comp-response').isVisible(),true);
 await page.locator('#comp-end').click();assert.equal(await page.locator('#comp-results').isVisible(),true);assert.match(await page.locator('#comp-result-title').textContent(),/1 completed of 5/);
 assert.equal(await page.evaluate(()=>localStorage.getItem('bee-adaptive-v1')),null);
 console.log('PASS desktop: division selection, progressive reveal, keyboard buzz, typed wrong, pause/navigation/resume, partial report and no mastery changes');
 await page.locator('#comp-again').click();await page.selectOption('#comp-scope','general');await page.selectOption('#comp-subject','Science');await page.selectOption('#comp-timing','3');
 assert.match(await page.locator('#comp-availability').textContent(),/30-question round/);
 await page.locator('#comp-start').click();await page.locator('#comp-buzz').click();
 await page.waitForTimeout(3300);assert.equal(await page.locator('#comp-feedback').isVisible(),true);assert.match(await page.locator('#comp-reason').textContent(),/timeout/);
 await page.locator('#comp-end').click();assert.match(await page.locator('#comp-result-title').textContent(),/1 completed of 30/);
 console.log('PASS general 30-question selection, real 3-second timeout, report');
 await page.locator('#comp-again').click();
 await page.setViewportSize({width:390,height:844});
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 await page.selectOption('#comp-scope','Elementary');await page.selectOption('#comp-audio','on');await page.selectOption('#comp-timing','20');
 await page.locator('#comp-start').click();assert.match(await page.locator('#comp-audio-status').textContent(),/Local voice|No local English voice|unavailable/);
 await page.locator('#comp-buzz').click();assert.equal(await page.locator('#comp-response').isVisible(),true);
 await page.locator('#comp-end').click();
 console.log('PASS mobile-width controls and local voice availability/fallback');
 for(const key of ['overview','qualifying','buzzer','study','topics','revision','mastery','resources']){await nav(key);assert.equal(await page.locator('.workspace-layout').getAttribute('data-page'),key);}
 assert.deepEqual(errors,[]);
 console.log('PASS all original navigation and no uncaught page errors');
 }finally{await browser?.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1;});
