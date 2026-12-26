// Optional actual-browser regression; uses existing Playwright and Chromium installations only.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
(async()=>{
 const server=http.createServer((req,res)=>{const f=path.resolve(root,req.url.split('?')[0].replace(/^\//,'')||'index.html');if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404);return res.end();}res.setHeader('Content-Type',f.endsWith('.json')?'application/json':f.endsWith('.css')?'text/css':'text/html');res.end(fs.readFileSync(f));});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
  const page=await browser.newPage({viewport:{width:1280,height:900}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());await page.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:')?r.continue():r.abort());
  const menu=page.locator('#bee-menu-toggle'),nav=page.locator('#bee-workspace-nav');
  const go=async name=>{if(await menu.isVisible()&&await menu.getAttribute('aria-expanded')!=='true')await menu.click();await nav.locator('[data-work="'+name+'"]').click();assert.equal(await nav.locator('[aria-current=page]').getAttribute('data-work'),name);};
  const widthCheck=async width=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow at '+width);
  await page.goto('http://127.0.0.1:'+server.address().port+'/');await page.waitForFunction(()=>ALL.length===360);
  assert.equal(await page.locator('.bee-release').textContent(),'V3.0.0');
  for(const width of [1280,768,390,320]){
   await page.setViewportSize({width,height:844});await go('journey');assert.equal(await menu.isVisible(),width<=900);assert.equal(await nav.isVisible(),width>900);
   assert.ok(await page.locator('#j-start').isEnabled());await widthCheck(width);
   await page.selectOption('#j-subject','Geography');await page.locator('#j-supp-topics button').first().click();await page.locator('#j-supp-options button').first().click();assert.ok(await page.locator('#j-supp-source a').isVisible());await widthCheck(width);await page.locator('#j-supp-close').click();
   await page.selectOption('#j-scope','Varsity');await page.selectOption('#j-format','buzzer');assert.ok(await page.locator('#j-start').isEnabled());assert.equal(await page.locator('#j-supp-card').isVisible(),false);
   await page.locator('#j-prep').click();assert.equal(await page.locator('#prep-scope').inputValue(),'Varsity');assert.equal(await page.locator('#prep-subject').inputValue(),'Geography');
   await go('mock');await page.selectOption('#mock-subject',width===1280?'Science':'Geography');await page.locator('#mock-start').click();assert.equal(await page.locator('#mock-jump button').count(),50);await widthCheck(width);
   const prior=await page.evaluate(()=>store.get().asked||0),correct=await page.evaluate(()=>BeeJourney.mockSnapshot().rows[0].correct);
   await page.locator('#mock-options button').nth(correct).click();await page.locator('#mock-clear').click();assert.equal(await page.locator('#mock-bar').getAttribute('value'),'0');await page.locator('#mock-options button').nth(correct).click();
   await page.locator('#mock-jump button').nth(49).click();assert.match(await page.locator('#mock-progress').textContent(),/Question 50 of 50/);
   await go('journey');await go('mock');assert.match(await page.locator('#mock-progress').textContent(),/Question 50 of 50/);
   await page.locator('#mock-submit').click();assert.equal(await page.locator('#mock-stats strong').first().textContent(),'1 / 50');assert.equal(await page.evaluate(()=>store.get().asked||0),prior+1);await widthCheck(width);
   await page.locator('#mock-new').click();await go('resources');assert.equal(await page.locator('#v300-resource-directory a').count(),5);await widthCheck(width);
  }
  assert.deepEqual(errors,[]);console.log('PASS journey, mock, links and mobile menu at 1280/768/390/320 CSS pixels');
 }finally{if(browser)await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
