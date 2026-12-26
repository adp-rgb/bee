// Local desktop/mobile and print-media smoke test, using an already-installed browser.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const root=path.join(__dirname,'..');
(async()=>{
 const server=http.createServer((req,res)=>{const name=req.url.split('?')[0].replace(/^\//,'')||'index.html';const file=path.resolve(root,name);if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return;}res.setHeader('Content-Type',file.endsWith('.json')?'application/json':file.endsWith('.css')?'text/css':'text/html');res.end(fs.readFileSync(file));});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'bee-report-test-'));
 try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
  const page=await browser.newPage({viewport:{width:1280,height:900},acceptDownloads:true}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
  await page.route('**/*',route=>route.request().url().startsWith('http://127.0.0.1:')?route.continue():route.abort());
  const nav=async name=>{const toggle=page.locator('#bee-menu-toggle');if(await toggle.isVisible()&&await toggle.getAttribute('aria-expanded')!=='true')await toggle.click();await page.locator('[data-work="'+name+'"]').click();};
  const attempts=()=>page.locator('#pr-stats .pr-stat').first().locator('strong').textContent();
  await page.goto('http://127.0.0.1:'+server.address().port+'/');await page.waitForFunction(()=>ALL.length===360);
  assert.equal(await page.locator('.bee-release').textContent(),'V3.0.0');await nav('reports');assert.equal(await attempts(),'0');
  await nav('study');await page.evaluate(()=>ACT.mode({cat:'Science',mode:'standard'}));
  const right=await page.evaluate(()=>S.qs[0].ans);await page.locator('#options [data-i="'+right+'"]').click();
  await nav('reports');assert.equal(await attempts(),'1');await page.selectOption('#pr-subject','Geography');assert.equal(await attempts(),'0');await page.selectOption('#pr-subject','Science');
  await page.selectOption('#pr-days','30');assert.equal(await page.locator('#pr-trend .pr-trend-row').count(),30);
  const downloadPromise=page.waitForEvent('download');await page.locator('#pr-backup').click();const download=await downloadPromise,backup=path.join(temp,'progress.json');await download.saveAs(backup);
  assert.equal(JSON.parse(fs.readFileSync(backup,'utf8')).format,'bee-progress-backup');
  await page.evaluate(()=>ACT.reset());await nav('reports');assert.equal(await attempts(),'0');
  await page.locator('#pr-import').setInputFiles(backup);await page.waitForFunction(()=>!document.getElementById('pr-restore').disabled);
  await Promise.all([page.waitForEvent('load'),page.locator('#pr-restore').click()]);await page.waitForFunction(()=>ALL.length===360);await nav('reports');assert.equal(await attempts(),'1');
  await page.emulateMedia({media:'print'});assert.ok(await page.locator('#pr-print-area').isVisible());assert.equal(await page.locator('.workspace-sidebar').isVisible(),false);assert.equal(await page.locator('#pr-backup').isVisible(),false);
  await page.emulateMedia({media:'screen'});await page.setViewportSize({width:390,height:844});const panel=page.locator('#reports-panel');assert.ok(await panel.isVisible());assert.equal(await panel.evaluate(n=>n.scrollWidth<=n.clientWidth+2),true);
  await nav('daily-revision');assert.ok(await page.locator('#daily-revision-panel').isVisible());await nav('competition');assert.ok(await page.locator('#competition-panel').isVisible());
  assert.deepEqual(errors,[]);console.log('PASS report navigation, real answer, filters, download/restore, print media, mobile panel and accepted workspaces.');
 }finally{await browser?.close();await new Promise(r=>server.close(r));fs.rmSync(temp,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exitCode=1;});
