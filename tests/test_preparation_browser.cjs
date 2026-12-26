// Optional real-browser validation with already-installed Playwright and Chromium; no installation required by release.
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
  assert.equal(await page.locator('.bee-release').textContent(),'V3.0.0');
  await go('preparation');assert.equal(await page.locator('#prep-stats strong').first().textContent(),'0 / 180');
  await page.locator('#prep-start').click();const right=await page.evaluate(()=>S.qs[0].ans);await page.locator('#options [data-i="'+right+'"]').click();await go('preparation');assert.equal(await page.locator('#prep-stats strong').first().textContent(),'1 / 180');
  for(const width of [1280,768,390,320]){
   await page.setViewportSize({width,height:844});await go('preparation');
   assert.equal(await menu.isVisible(),width<=900);assert.equal(await nav.isVisible(),width>900);
   assert.equal(await page.locator('#preparation-panel').isVisible(),true);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal overflow at '+width);
   await page.selectOption('#prep-scope','Varsity');await page.selectOption('#prep-subject','Geography');await page.selectOption('#prep-format','buzzer');await page.selectOption('#prep-stage','coverage');
   assert.ok(await page.locator('#prep-start').isEnabled());assert.equal(await page.locator('#prep-stats strong').first().textContent(),'0 / 10');
   assert.ok(await page.locator('#prep-topics progress').count()>0);
   await page.locator('#prep-arena').click();assert.equal(await page.locator('#comp-scope').inputValue(),'Varsity');assert.equal(await page.locator('#comp-subject').inputValue(),'Geography');
  }
  assert.deepEqual(errors,[]);console.log('PASS desktop 1280px and mobile 768/390/320px real-browser validation');
 }finally{if(browser)await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
