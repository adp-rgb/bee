// Real desktop/mobile responsive regression, synthetic browser context. Requires installed Playwright & Chromium.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..');
(async()=>{
 const server=http.createServer((req,res)=>{const file=path.resolve(root,req.url.split('?')[0].replace(/^\//,'')||'index.html');if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end();}res.setHeader('Content-Type',file.endsWith('.json')?'application/json':file.endsWith('.css')?'text/css':'text/html');res.end(fs.readFileSync(file));});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
  const page=await browser.newPage({viewport:{width:1280,height:900}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));await page.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:')?r.continue():r.abort());
  const menu=page.locator('#bee-menu-toggle'),nav=page.locator('#bee-workspace-nav');
  const go=async name=>{if(await menu.isVisible()&&await menu.getAttribute('aria-expanded')!=='true')await menu.click();await nav.locator('[data-work="'+name+'"]').click();assert.equal(await nav.locator('[aria-current=page]').getAttribute('data-work'),name);};
  await page.goto('http://127.0.0.1:'+server.address().port+'/');await page.waitForFunction(()=>ALL.length===360);
  assert.equal(await page.locator('.bee-release').textContent(),'V3.0.0');assert.equal(await menu.isVisible(),false);assert.equal(await nav.isVisible(),true);
  await go('planner');assert.equal(await page.locator('#sp-week .sp-day').count(),7);
  await page.selectOption('#sp-minutes','10');await page.selectOption('#sp-subject','Science');await page.locator('#sp-date').fill(await page.evaluate(()=>BeePlannerCore.day(BeePlannerCore.offset(Date.now(),2))));
  assert.match(await page.locator('#sp-countdown').textContent(),/Final review/);
  await page.locator('#sp-start').click();const right=await page.evaluate(()=>S.qs[0].ans);await page.locator('#options [data-i="'+right+'"]').click();
  await go('planner');assert.equal(await page.locator('#sp-stats .sp-stat').nth(1).locator('strong').textContent(),'1 / 5');
  await page.emulateMedia({media:'print'});assert.equal(await page.locator('#sp-week-card').isVisible(),true);assert.equal(await nav.isVisible(),false);assert.equal(await page.locator('.sp-config').isVisible(),false);assert.equal(await page.locator('#sp-start').isVisible(),false);await page.emulateMedia({media:'screen'});
  for(const width of [768,390,320]){
   await page.setViewportSize({width,height:844});assert.equal(await menu.isVisible(),true);assert.equal(await nav.isVisible(),false);
   await menu.click();assert.equal(await nav.isVisible(),true);assert.equal(await menu.getAttribute('aria-expanded'),'true');await menu.press('Escape');assert.equal(await nav.isVisible(),false);
   for(const name of ['overview','qualifying','buzzer','competition','study','topics','daily-revision','revision','mastery','reports','planner','preparation','journey','mock','resources']){
    await go(name);assert.equal(await nav.isVisible(),false);assert.equal(await menu.getAttribute('aria-expanded'),'false');
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),true,'page overflow '+width+' '+name);
   }
  }
  await page.setViewportSize({width:1280,height:900});assert.equal(await menu.isVisible(),false);assert.equal(await nav.isVisible(),true);await go('planner');
  await page.reload();await page.waitForFunction(()=>ALL.length===360);await go('planner');assert.equal(await page.locator('#sp-minutes').inputValue(),'10');assert.equal(await page.locator('#sp-subject').inputValue(),'Science');
  assert.deepEqual(errors,[]);console.log('PASS desktop and mobile navigation (1280/768/390/320px), planner, scoring, persistence, print-media and no page overflow.');
 }finally{await browser?.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1;});
