// Real local browser acceptance smoke test. Requires already installed Playwright + Chromium.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..');
(async()=>{
 const server=http.createServer((req,res)=>{const name=req.url.split('?')[0].replace(/^\//,'')||'index.html';const file=path.join(root,name);if(!fs.existsSync(file)){res.writeHead(404);res.end();return;}res.setHeader('Content-Type',file.endsWith('.json')?'application/json':'text/html');res.end(fs.readFileSync(file));});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
  const page=await browser.newPage({viewport:{width:1280,height:900}}), errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
  await page.route('**/*',route=>route.request().url().startsWith('http://127.0.0.1:')?route.continue():route.abort());
  const nav=async name=>{const toggle=page.locator('#bee-menu-toggle');if(await toggle.isVisible()&&await toggle.getAttribute('aria-expanded')!=='true')await toggle.click();await page.locator('[data-work="'+name+'"]').click();};
  await page.goto('http://127.0.0.1:'+server.address().port+'/');await page.waitForFunction(()=>ALL.length===360);
  assert.equal(await page.locator('.bee-release').textContent(),'V3.0.0');await nav('daily-revision');
  assert.equal(await page.locator('#rv-progress-label').textContent(),'0 / 10');
  assert.equal(await page.evaluate(()=>localStorage.getItem('bee-revision-v1')),null);
  await page.selectOption('#rv-target','5');await page.locator('#rv-start').click();
  assert.equal(await page.locator('.workspace-layout').getAttribute('data-page'),'study');
  const id=await page.evaluate(()=>S.qs[0].id);const wrong=await page.evaluate(()=>(S.qs[0].ans+1)%S.qs[0].opts.length);
  await page.locator('#options [data-i="'+wrong+'"]').click();
  await nav('daily-revision');assert.equal(await page.locator('#rv-progress-label').textContent(),'1 / 5');
  await page.selectOption('#rv-mode','missed');await page.locator('#rv-start').click();assert.equal(await page.evaluate(()=>S.qs[0].id),id);
  const right=await page.evaluate(()=>S.qs[0].ans);await page.locator('#options [data-i="'+right+'"]').click();
  await nav('daily-revision');assert.ok(await page.locator('#rv-start').isDisabled());
  await page.reload();await page.waitForFunction(()=>ALL.length===360);await nav('daily-revision');
  assert.equal(await page.locator('#rv-target').inputValue(),'5');assert.equal(await page.locator('#rv-progress-label').textContent(),'1 / 5');
  await page.setViewportSize({width:390,height:844});
  for(const scope of ['Elementary','Middle School','Junior Varsity','Varsity']){
   await page.selectOption('#rv-scope',scope);
   for(const sub of ['Science','Geography']){await page.selectOption('#rv-subject',sub);assert.match(await page.locator('#rv-bank-note').textContent(),/10 source-backed/);}
  }
  const panel=page.locator('#daily-revision-panel');assert.ok(await panel.isVisible());assert.equal(await panel.evaluate(n=>n.scrollWidth<=n.clientWidth+2),true);
  await nav('competition');assert.ok(await page.locator('#competition-panel').isVisible());await nav('mastery');assert.ok(await page.locator('#mastery-panel').isVisible());await nav('revision');assert.ok(await page.locator('#division-panel').isVisible());
  assert.deepEqual(errors,[]);console.log('PASS daily revision navigation, general answer/retry, persistence, 8 division/subject selections, mobile panel and accepted workspaces.');
 }finally{await browser?.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1;});
