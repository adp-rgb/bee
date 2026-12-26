// Executes the actual inline application scripts with a minimal deterministic DOM/event/storage fixture.
// This is NOT a real browser or visual test.
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.join(__dirname,'..'), html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const bank=JSON.parse(html.match(/<script id="division-bank" type="application\/json">([\s\S]*?)<\/script>/)[1]);
const raw=JSON.parse(fs.readFileSync(path.join(root,'quizzes.json'),'utf8'));
async function fixture(seed={}){
  const values=new Map(Object.entries(seed)), nodes=new Map(), observers=[], tasks=new Set(),downloads=[];let reloaded=0,printed=0,lastBlob=null,focused=null;const mediaListeners=[];const mobile={matches:true,addEventListener:(k,fn)=>mediaListeners.push(fn)};
  let clock=100, timerId=0;const timers=new Map(), base=Date.now();
  class FakeDate extends Date{constructor(...args){super(...(args.length?args:[base+clock]));}static now(){return base+clock;}}
  const setTimer=(fn,delay)=>{timers.set(++timerId,{fn,at:clock+Math.max(0,delay)});return timerId;},clearTimer=id=>timers.delete(id);
  const advance=ms=>{const end=clock+ms;for(let i=0;i<20000;i++){const next=[...timers].sort((a,b)=>a[1].at-b[1].at)[0];if(!next||next[1].at>end){clock=end;flush();return;}clock=next[1].at;timers.delete(next[0]);next[1].fn();flush();}throw Error('Timer loop');};
  class E {
    constructor(id='',tag='div'){this.id=id;this.tag=tag;this.attrs=new Map();this.listeners={};this.children=[];this.options=[];this.dataset={};this.style={};this.hidden=false;this.value='';this.textContent='';this.innerHTML='';this.disabled=false;this.open=true;this.classes=new Set();
      this.classList={add:k=>this.classes.add(k),remove:k=>this.classes.delete(k),contains:k=>this.classes.has(k),toggle:(k,on=!this.classes.has(k))=>{on?this.classes.add(k):this.classes.delete(k);return on;}};}
    addEventListener(k,fn){(this.listeners[k]??=[]).push(fn);}
    dispatchEvent(e){e.target=this;for(const f of this.listeners[e.type]||[])f(e);return true;}
    click(){if(this.download)downloads.push({name:this.download,blob:lastBlob});if(!this.disabled)this.dispatchEvent(new Ev('click'));}
    setAttribute(k,v){this.attrs.set(k,String(v));mark(this,k);}
    removeAttribute(k){this.attrs.delete(k);mark(this,k);}
    hasAttribute(k){return this.attrs.has(k);}
    getAttribute(k){return this.attrs.get(k)??null;}
    toggleAttribute(k,on){on?this.setAttribute(k,''):this.removeAttribute(k);}
    append(...items){this.children.push(...items);}
    add(o){this.options.push(o);if(this.options.length===1)this.value=o.value;}
    replaceChildren(...items){this.children=[...items];this.options=[...items];this.value=items[0]?.value??'';}
    querySelectorAll(){return [];}
    focus(){focused=this.id;}scrollIntoView(){}contains(target){return target===this||this.children.some(n=>n?.contains?.(target));}closest(){return null;}matches(){return false;}remove(){}
  }
  class Ev{constructor(type){this.type=type;}preventDefault(){this.prevented=true;}stopImmediatePropagation(){}}
  function mark(n,k){for(const o of observers)if(o.n===n&&o.opts.attributeFilter?.includes(k))tasks.add(o.fn);}
  function flush(){let i=0;while(tasks.size&&i++<20){const t=[...tasks];tasks.clear();t.forEach(f=>f());}}
  for(const m of html.matchAll(/\bid="([^"]+)"/g))nodes.set(m[1],new E(m[1]));
  const by=id=>{if(!nodes.has(id))throw Error('Missing fixture id: '+id);return nodes.get(id);};
  const opts=(id,a,sel)=>{a.forEach(x=>by(id).add({textContent:x,value:x}));by(id).value=sel??a[0];};
  opts('division-mode',['qualifying_exam','buzzer']);opts('division-filter',['']);opts('mastery-scope',['main']);opts('mastery-subject',['Science','Geography']);opts('mastery-filter',['all','review','unseen','mastered']);opts('count',['10','20','30'],'30');
  opts('comp-subject',['Science','Geography']);opts('comp-scope',['Elementary','Middle School','Junior Varsity','Varsity','general']);opts('comp-timing',['3','5','20']);opts('comp-rivals',['3','2','0']);opts('comp-speed',['1400','1900','950']);opts('comp-audio',['off','on']);
  opts('rv-scope',['main','Elementary','Middle School','Junior Varsity','Varsity']);opts('rv-subject',['Science','Geography']);opts('rv-target',['5','10','20'],'10');opts('rv-mode',['daily','due','missed']);
  opts('pr-subject',['all','Science','Geography']);opts('pr-scope',['all','main','Elementary','Middle School','Junior Varsity','Varsity']);opts('pr-days',['1','7','30'],'7');
  opts('sp-scope',['main','Elementary','Middle School','Junior Varsity','Varsity']);opts('sp-subject',['both','Science','Geography']);opts('sp-minutes',['10','20','30','45','60'],'20');
  opts('prep-scope',['main','Elementary','Middle School','Junior Varsity','Varsity']);opts('prep-subject',['Science','Geography']);opts('prep-stage',['coverage','weak','recall']);opts('prep-format',['auto','qualifying_exam','buzzer']);
  opts('j-scope',['main','Elementary','Middle School','Junior Varsity','Varsity']);opts('j-subject',['Science','Geography']);opts('j-format',['auto','qualifying_exam','buzzer']);opts('j-size',['5','10']);opts('mock-subject',['Science','Geography']);
  by('supplement-bank').textContent=JSON.stringify(JSON.parse(fs.readFileSync(path.join(root,'content/v300-supplement.json'),'utf8')));
  for(const id of ['comp-play','comp-results','comp-response','comp-feedback'])by(id).hidden=true;
  by('division-bank').textContent=JSON.stringify(bank);by('mastery-panel').setAttribute('data-workspace-hidden','');
  for(const id of ['quiz','results','view-study','settings'])by(id).classList.add('hidden');
  const nav=[...html.split("<script>")[0].matchAll(/data-work="([^"]+)"/g)].map(m=>{const n=new E();n.dataset.work=m[1];n.textContent=m[1];return n;});
  by('bee-sidebar').append(by('bee-menu-toggle'),...nav);
  const layout=new E(),hero=new E(),secondary=new E(),overview=[new E(),new E(),new E(),new E()];
  by('bee-main').querySelectorAll=()=>overview;
  const doc=new E();doc.body=new E();doc.getElementById=by;doc.createElement=tag=>new E('',tag);
  doc.querySelector=s=>s==='.workspace-layout'?layout:s==='.bee-primary'?hero:s==='.bee-secondary-link a'?secondary:s.startsWith('#')?by(s.slice(1)):nav.find(n=>s.includes('data-work="'+n.dataset.work+'"'));
  doc.querySelectorAll=s=>s.includes('workspace-sidebar')?nav:[];
  const context=vm.createContext({console,document:doc,localStorage:{getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)},fetch:async()=>({ok:true,json:async()=>raw}),
    Date:FakeDate,Blob,URL:{createObjectURL:b=>{lastBlob=b;return 'blob:test';},revokeObjectURL:()=>{}},print:()=>{printed++;},AbortController,setTimeout:setTimer,clearTimeout:clearTimer,URLSearchParams,location:{search:'',reload:()=>{reloaded++;}},performance:{now:()=>clock},Option:function(txt,value=txt){this.textContent=txt;this.value=value;},Event:Ev,
    MutationObserver:class {constructor(fn){this.fn=fn;}observe(n,opts){observers.push({n,opts,fn:this.fn});}},matchMedia:q=>q.includes('max-width')?mobile:{matches:true},confirm:()=>true,scrollTo:()=>{},addEventListener:()=>{}});
  context.window=context;
  for(const m of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g))if(!/src=|application\/json/.test(m[1]))vm.runInContext(m[2],context);
  const run=code=>vm.runInContext(code,context);await run('load()');flush();
  const click=id=>{by(id).click();flush();};
  const go=name=>{nav.find(n=>n.dataset.work===name).click();flush();};
  const select=(id,value)=>{by(id).value=value;by(id).dispatchEvent(new Ev('change'));flush();};
  const state=key=>JSON.parse(values.get(key)||'null');
  return {by,run,click,go,select,state,values,layout,nav,flush,advance,downloads,doc,resize:matches=>{mobile.matches=matches;mediaListeners.forEach(fn=>fn({matches}));flush();},focused:()=>focused,reloaded:()=>reloaded,printed:()=>printed};
}
test('all original quiz types and stable banks execute actual application load and scoring',async()=>{
  const f=await fixture({'bee-progress':'{"asked":5,"correct":3,"missed":[]}'});
  assert.equal(f.run('ALL.length'),360);assert.equal(f.run('BeeAdaptiveDivision.catalog().length'),80);
  for(const cat of ['Science','Geography']){
    for(const mode of ['standard','high-frequency','good-to-know','flashcards','tossup']){
      f.run(`ACT.mode({cat:'${cat}',mode:'${mode}'})`);
      assert.ok(f.run('S.qs.length')>0);
      f.run(mode==='flashcards'?'ACT.flip(); rate(true)':'pick(S.qs[S.i].ans)');
      assert.equal(f.run('S.right'),1);
      f.run('finish(); closeQuiz()');
    }
    f.run(`ACT.topic({cat:'${cat}',topic:ALL.find(q=>q.cat==='${cat}').topic});pick(S.qs[0].ans)`);
  }
  assert.equal(f.state('bee-progress').asked,17);
  assert.equal(Object.values(f.state('bee-adaptive-v1').records).reduce((n,r)=>n+r.total,0),12);
});
test('tossup wrong attempts only recorded once at terminal outcome and revisiting cannot double count',async()=>{
 const f=await fixture();f.run("ACT.mode({cat:'Science',mode:'tossup'}); const wrongs=S.qs[0].opts.map((_,i)=>i).filter(i=>i!==S.qs[0].ans);pick(wrongs[0]);pick(wrongs[1]);");
 assert.equal(f.state('bee-adaptive-v1'),null);f.run('pick(wrongs[2]);pick(S.qs[0].ans)');assert.equal(f.state('bee-progress').asked,1);assert.equal(Object.values(f.state('bee-adaptive-v1').records)[0].total,1);
});
test('division qualifying, buzzer, skip, revision and legacy data retention',async()=>{
 const old=bank.questions.find(q=>q.division==='Varsity'),seed={'bee-progress':'{"asked":12,"correct":9,"missed":[]}','bee-selected-division':'Elementary','bee-division-practice-v1':JSON.stringify({[old.id]:{correct:true,streak:1,dueAt:1}})};
 const f=await fixture(seed);f.go('qualifying');f.select('division-subject','Science');f.select('division-division','Elementary');
 f.by('division-setup').dispatchEvent({type:'submit',preventDefault(){}});const q=bank.questions.find(x=>x.division==='Elementary'&&x.subject==='Science'&&x.format==='qualifying_exam');
 f.by('division-options').children.find(o=>o.textContent===q.answer).click();
 assert.equal(f.state('bee-division-practice-v1')[q.id].correct,true);assert.equal(f.state('bee-adaptive-v1').records['division:'+q.id].recent[0].outcome,'correct');
 f.go('buzzer');f.by('division-setup').dispatchEvent({type:'submit',preventDefault(){}});f.click('division-buzz');const b=bank.questions.find(x=>x.division==='Elementary'&&x.subject==='Science'&&x.format==='buzzer');f.by('division-answer').value=b.answer;f.click('division-submit-answer');assert.equal(f.state('bee-division-practice-v1')[b.id].correct,true);
 f.click('division-next-question');f.click('division-skip');assert.equal(Object.values(f.state('bee-adaptive-v1').records).filter(r=>r.recent[0].outcome==='skipped').length,1);
 f.go('revision');f.click('division-retry-missed');assert.ok(f.by('division-practice').hidden===false);f.click('division-review-due');assert.ok(f.by('division-practice').hidden===false);
 assert.equal(f.values.get('bee-progress'),seed['bee-progress']);assert.deepEqual(f.state('bee-division-practice-v1')[old.id],JSON.parse(seed['bee-division-practice-v1'])[old.id]);
});
test('mastery workspace switches bank, subjects and starts real recommended sessions',async()=>{
 const f=await fixture({'bee-selected-division':'Elementary'});f.go('mastery');assert.equal(f.layout.dataset.page,'mastery');assert.equal(f.by('mastery-coverage').textContent,'0 / 10');
 f.click('mastery-start');assert.ok(['qualifying','buzzer'].includes(f.layout.dataset.page));assert.equal(f.by('division-practice').hidden,false);assert.equal(f.by('division-division').value,'Elementary');
 if(f.layout.dataset.page==='buzzer')f.click('division-skip');else f.by('division-options').children[0].click();
 f.go('mastery');assert.equal(f.by('mastery-coverage').textContent,'1 / 10');f.select('mastery-scope','Varsity');assert.equal(f.by('mastery-coverage').textContent,'0 / 10');f.select('mastery-scope','main');assert.equal(f.by('mastery-coverage').textContent,'0 / 180');
 f.select('mastery-subject','Geography');assert.equal(f.by('mastery-coverage').textContent,'0 / 180');f.click('mastery-start');assert.equal(f.layout.dataset.page,'study');assert.equal(f.run('S.qs.every(q=>q.cat==="Geography"&&q.topic===S.qs[0].topic)'),true);f.run('pick(S.qs[0].ans)');f.go('mastery');assert.equal(f.by('mastery-coverage').textContent,'1 / 180');
 const reload=await fixture(Object.fromEntries(f.values));reload.go('mastery');reload.select('mastery-scope','main');reload.select('mastery-subject','Geography');assert.equal(reload.by('mastery-coverage').textContent,'1 / 180');
});
test('old navigation, study, settings and reset remain connected',async()=>{
 const f=await fixture();for(const page of ['overview','qualifying','buzzer','study','topics','revision','resources','mastery']){f.go(page);assert.equal(f.layout.dataset.page,page);assert.equal(f.nav.filter(x=>x.getAttribute('aria-current')==='page').length,1);}
 f.go('topics');f.run('showStudy(ALL[0].topic)');assert.ok(f.by('study-title').textContent);f.run('ACT.settings()');assert.equal(f.by('settings').classList.contains('hidden'),false);f.run('ACT.settings()');assert.equal(f.by('settings').classList.contains('hidden'),true);
 f.run("ACT.mode({cat:'Science',mode:'standard'});pick(S.qs[0].ans);ACT.reset()");assert.deepEqual(f.state('bee-progress'),{});assert.deepEqual(f.state('bee-adaptive-v1').records,{});
});

test('arena actual UI progressive read, timed buzz, lockout, report, no existing storage writes',async()=>{
 const f=await fixture({'bee-progress':'{"asked":5,"correct":3}'});
 f.go('competition');f.select('comp-scope','Varsity');f.select('comp-subject','Geography');f.select('comp-rivals','0');f.select('comp-timing','20');
 assert.match(f.by('comp-availability').textContent,/5 division-matched/);f.click('comp-start');
 assert.equal(f.by('comp-play').hidden,false);const first=f.by('comp-prompt').textContent;assert.ok(first.split(' ').length<=4);
 f.advance(1400);assert.notEqual(f.by('comp-prompt').textContent,first);
 f.click('comp-buzz');assert.equal(f.by('comp-response').hidden,false);f.by('comp-answer').value='definitely wrong';f.by('comp-response').dispatchEvent({type:'submit',preventDefault(){}});
 assert.equal(f.by('comp-feedback').hidden,false);assert.match(f.by('comp-reason').textContent,/wrong/);
 f.click('comp-next');f.click('comp-pause');const held=f.by('comp-prompt').textContent;f.advance(5000);assert.equal(f.by('comp-prompt').textContent,held);
 f.go('mastery');f.go('competition');assert.equal(f.by('comp-phase').textContent,'Paused');f.click('comp-pause');f.click('comp-buzz');
 assert.equal(f.by('comp-response').hidden,false);f.click('comp-end');assert.equal(f.by('comp-results').hidden,false);assert.match(f.by('comp-result-title').textContent,/1 completed of 5/);
 assert.equal(f.values.get('bee-progress'),'{"asked":5,"correct":3}');assert.equal(f.state('bee-adaptive-v1'),null);
});
test('general bank, timeout, local audio fallback, and hidden-page clock pause',async()=>{
 const f=await fixture();f.go('competition');f.select('comp-scope','general');f.select('comp-subject','Science');f.select('comp-rivals','0');f.select('comp-audio','on');
 assert.match(f.by('comp-availability').textContent,/30-question round/);f.click('comp-start');assert.match(f.by('comp-audio-status').textContent,/No local English voice/);
 f.click('comp-buzz');f.advance(2999);assert.equal(f.by('comp-feedback').hidden,true);f.advance(1);assert.equal(f.by('comp-feedback').hidden,false);assert.match(f.by('comp-reason').textContent,/timeout/);
 f.click('comp-next');f.go('overview');const before=f.by('comp-prompt').textContent;f.advance(30000);f.go('competition');assert.equal(f.by('comp-prompt').textContent,before);assert.equal(f.by('comp-phase').textContent,'Paused');f.click('comp-end');assert.match(f.by('comp-result-title').textContent,/1 completed of 30/);
});

test('daily revision general plan uses real ordered quiz and records exactly one terminal answer',async()=>{
 const f=await fixture();f.go('daily-revision');assert.equal(f.layout.dataset.page,'daily-revision');
 assert.equal(f.by('rv-progress-label').textContent,'0 / 10');assert.equal(f.state('bee-revision-v1'),null);
 f.select('rv-target','5');assert.equal(f.values.get('bee-revision-target-v1'),'5');
 f.click('rv-start');assert.equal(f.layout.dataset.page,'study');assert.equal(f.run('S.qs.length'),5);assert.equal(f.run('S.qs.every(q=>q.cat==="Science")'),true);
 const id=f.run('S.qs[0].id');f.run('pick((S.qs[0].ans+1)%S.qs[0].opts.length);pick(S.qs[0].ans)');
 assert.equal(f.state('bee-revision-v1').records['main:'+id].attempts,1);assert.equal(f.state('bee-revision-v1').records['main:'+id].last,'wrong');
 assert.equal(f.state('bee-progress').asked,1);assert.equal(f.state('bee-adaptive-v1').records['main:'+id].total,1);
 f.go('daily-revision');assert.equal(f.by('rv-progress-label').textContent,'1 / 5');f.select('rv-mode','missed');assert.match(f.by('rv-start').textContent,/1 question/);
 f.click('rv-start');assert.equal(f.run('S.qs[0].id'),id);f.run('pick(S.qs[0].ans)');
 const correct=f.state('bee-revision-v1').records['main:'+id];assert.equal(correct.stage,1);assert.equal(correct.attempts,2);
 f.go('daily-revision');assert.equal(f.by('rv-start').disabled,true);assert.equal(f.by('rv-progress-label').textContent,'1 / 5');
 f.advance(86400000);f.select('rv-mode','due');assert.equal(f.by('rv-progress-label').textContent,'0 / 5');assert.equal(f.by('rv-start').disabled,false);
 f.click('rv-start');assert.equal(f.run('S.qs[0].id'),id);f.run('pick(S.qs[0].ans)');
 const later=f.state('bee-revision-v1').records['main:'+id];assert.equal(later.stage,2);assert.equal(later.reviews,1);assert.equal(later.recalled,1);
 f.go('daily-revision');assert.match(f.by('rv-retention-note').textContent,/100% spaced recall/);
 const reload=await fixture(Object.fromEntries(f.values));reload.go('daily-revision');assert.equal(reload.by('rv-target').value,'5');assert.equal(reload.state('bee-revision-v1').records['main:'+id].stage,2);
});
test('upgrade reads earlier mastery and legacy missed hashes without modifying prior storage',async()=>{
 const f0=await fixture(),q=f0.run('ALL.find(q=>q.cat==="Science")'),q2=f0.run('ALL.find(q=>q.cat==="Science"&&q.id!=='+q.id+'&&q.hk!=="'+q.hk+'")');
 const at=Date.now()-86400000*2;
 const seed={'bee-progress':JSON.stringify({asked:30,correct:22,missed:[q2.hk]}),'bee-adaptive-v1':JSON.stringify({version:1,records:{['main:'+q.id]:{total:18,recent:[{outcome:'correct',mode:'quiz',at}]}}})};
 const f=await fixture(seed);f.go('daily-revision');f.select('rv-mode','due');
 assert.equal(f.state('bee-revision-v1'),null);for(const [k,val] of Object.entries(seed))assert.equal(f.values.get(k),val);
 const labels=f.by('rv-plan-list').children.map(n=>n.children[1].textContent);
 assert.ok(labels.includes('Earlier missed suggestion'));assert.ok(labels.includes('Due review'));
 f.select('rv-mode','missed');f.click('rv-start');assert.equal(f.run('S.qs[0].id'),q2.id);
 f.run('pick(S.qs[0].ans)');assert.equal(f.state('bee-revision-v1').records['main:'+q2.id].attempts,1);
});
test('division revision routes exact chosen qualifying or buzzer IDs, records skip and preserves other divisions',async()=>{
 const a=bank.questions.find(q=>q.subject==='Geography'&&q.division==='Varsity'&&q.format==='buzzer');
 const b=bank.questions.find(q=>q.subject==='Geography'&&q.division==='Varsity'&&q.format==='qualifying_exam');
 const other=bank.questions.find(q=>q.subject==='Geography'&&q.division==='Elementary'&&q.format==='buzzer');
 const legacy={[a.id]:{correct:false,skipped:false,streak:0,dueAt:1},[b.id]:{correct:true,streak:1,dueAt:1},[other.id]:{correct:false,streak:0,dueAt:1}};
 const f=await fixture({'bee-division-practice-v1':JSON.stringify(legacy)});
 f.go('daily-revision');f.select('rv-subject','Geography');f.select('rv-scope','Varsity');f.select('rv-mode','missed');assert.match(f.by('rv-bank-note').textContent,/Varsity · 10/);
 f.click('rv-start');assert.equal(f.layout.dataset.page,'buzzer');assert.equal(f.by('division-division').value,'Varsity');assert.equal(f.by('division-subject').value,'Geography');
 f.click('division-skip');assert.equal(f.state('bee-revision-v1').records['division:'+a.id].last,'skipped');
 f.go('daily-revision');f.click('rv-start');f.click('division-buzz');f.by('division-answer').value=a.answer;f.click('division-submit-answer');
 assert.equal(f.state('bee-revision-v1').records['division:'+a.id].stage,1);
 f.go('daily-revision');f.select('rv-mode','due');f.click('rv-start');assert.equal(f.layout.dataset.page,'qualifying');
 f.by('division-options').children.find(o=>o.textContent===b.answer).click();
 assert.equal(f.state('bee-revision-v1').records['division:'+b.id].last,'correct');assert.equal(f.state('bee-revision-v1').records['division:'+b.id].reviews,1);
 assert.deepEqual(f.state('bee-division-practice-v1')[other.id],legacy[other.id]);
 f.go('study');f.run('ACT.mode({cat:"Science",mode:"standard"});pick(S.qs[0].ans);ACT.reset()');
 assert.ok(Object.keys(f.state('bee-revision-v1').records).every(k=>k.startsWith('division:')));
});
test('competition stays session-only and malformed revision storage does not disrupt accepted scoring',async()=>{
 const bad='{"version":99,"records":{}}',f=await fixture({'bee-revision-v1':bad});
 f.go('study');f.run('ACT.mode({cat:"Science",mode:"standard"});pick(S.qs[0].ans)');
 assert.equal(f.state('bee-progress').asked,1);assert.equal(f.values.get('bee-revision-v1'),bad);
 f.go('daily-revision');assert.match(f.by('rv-storage').textContent,/session/);assert.equal(f.by('rv-progress-label').textContent,'1 / 10');
 f.go('competition');f.select('comp-rivals','0');f.select('comp-timing','20');f.click('comp-start');f.click('comp-buzz');f.by('comp-answer').value='incorrect';f.by('comp-response').dispatchEvent({type:'submit',preventDefault(){}});
 f.click('comp-end');assert.equal(f.values.get('bee-revision-v1'),bad);assert.equal(f.state('bee-progress').asked,1);
});
test('flashcards and tossup retries schedule one outcome, not multiple guesses',async()=>{
 const f=await fixture();f.run('ACT.mode({cat:"Geography",mode:"flashcards"});ACT.flip();rate(true);rate(false)');
 const id=f.run('S.qs[0].id');assert.equal(f.state('bee-revision-v1').records['main:'+id].attempts,1);
 f.run('ACT.mode({cat:"Science",mode:"tossup"});const wrongs2=S.qs[0].opts.map((_,i)=>i).filter(i=>i!==S.qs[0].ans);pick(wrongs2[0]);pick(wrongs2[1])');
 const id2=f.run('S.qs[0].id');assert.equal(f.state('bee-revision-v1').records['main:'+id2],undefined);
 f.run('pick(wrongs2[2]);pick(S.qs[0].ans)');assert.equal(f.state('bee-revision-v1').records['main:'+id2].attempts,1);
});

test('reports navigation, actual quiz and flashcard evidence, period filters and print handler',async()=>{
 const f=await fixture();f.go('reports');assert.equal(f.layout.dataset.page,'reports');assert.equal(f.by('pr-stats').children[0].children[1].textContent,'0');assert.equal(f.state('bee-report-v1'),null);
 f.go('study');f.run('ACT.mode({cat:"Science",mode:"standard"});pick(S.qs[0].ans);pick(S.qs[0].ans)');
 f.run('ACT.mode({cat:"Geography",mode:"flashcards"});ACT.flip();rate(false);rate(true)');
 assert.equal(f.state('bee-report-v1').events.length,2);f.go('reports');
 assert.equal(f.by('pr-stats').children[0].children[1].textContent,'2');assert.equal(f.by('pr-trend').children.length,7);
 f.select('pr-subject','Science');assert.equal(f.by('pr-stats').children[0].children[1].textContent,'1');
 f.select('pr-days','30');assert.equal(f.by('pr-trend').children.length,30);
 f.select('pr-days','1');assert.equal(f.by('pr-trend').children.length,1);f.click('pr-print');assert.equal(f.printed(),1);
 f.advance(86400000);f.click('pr-print');assert.equal(f.by('pr-stats').children[0].children[1].textContent,'0');f.select('pr-days','7');assert.equal(f.by('pr-stats').children[0].children[1].textContent,'1');
});
test('actual due revision result is tagged spaced once; early answer does not count as due',async()=>{
 const f=await fixture();f.go('study');f.run('ACT.mode({cat:"Science",mode:"standard"});pick(S.qs[0].ans);const reviewId=S.qs[0].id;');
 f.run('start(ALL.filter(q=>q.id===reviewId),"early","quiz",true);pick(S.qs[0].ans)');
 assert.deepEqual(f.state('bee-report-v1').events.map(x=>x.spaced),[false,false]);
 f.advance(86400000);f.run('start(ALL.filter(q=>q.id===reviewId),"due","quiz",true);pick(S.qs[0].ans)');
 assert.deepEqual(f.state('bee-report-v1').events.map(x=>x.spaced),[false,false,true]);
 f.go('reports');assert.equal(f.by('pr-indicators').children[0].children[1].textContent,'100%');assert.equal(f.by('pr-indicators').children[1].children[1].textContent,'1');
});
test('division results isolated by scope; arena summary is session-only and does not affect dated history',async()=>{
 const f=await fixture();f.go('buzzer');f.select('division-division','Varsity');f.select('division-subject','Geography');f.by('division-setup').dispatchEvent({type:'submit',preventDefault(){}});
 f.click('division-skip');assert.equal(f.state('bee-report-v1').events[0].outcome,'skipped');f.go('reports');f.select('pr-scope','Elementary');assert.equal(f.by('pr-stats').children[0].children[1].textContent,'0');
 f.select('pr-scope','Varsity');assert.equal(f.by('pr-stats').children[0].children[1].textContent,'1');
 f.go('competition');f.select('comp-scope','Varsity');f.select('comp-subject','Geography');f.select('comp-rivals','0');f.select('comp-timing','20');f.click('comp-start');f.click('comp-buzz');f.by('comp-answer').value='wrong';f.by('comp-response').dispatchEvent({type:'submit',preventDefault(){}});f.click('comp-end');
 f.go('reports');assert.match(f.by('pr-arena').textContent,/Latest Arena summary/);assert.equal(f.state('bee-report-v1').events.length,1);
 const reload=await fixture(Object.fromEntries(f.values));reload.go('reports');assert.match(reload.by('pr-arena').textContent,/No matching Arena/);assert.equal(reload.by('pr-stats').children[0].children[1].textContent,'1');
});
test('upgrade reports earlier coverage without backdating history, and general reset preserves division events',async()=>{
 const first=raw.quizzes.find(q=>q.category==='Science').id,at=Date.now()-86400000;
 const f=await fixture({'bee-adaptive-v1':JSON.stringify({version:1,records:{['main:'+first]:{total:9,recent:[{outcome:'correct',mode:'quiz',at}]}}}),'bee-progress':'{"asked":9,"correct":8}'});
 f.go('reports');assert.equal(f.state('bee-report-v1'),null);assert.equal(f.by('pr-stats').children[4].children[1].textContent,'1/440');assert.match(f.by('pr-legacy').textContent,/9 completed attempts/);
 f.go('study');f.run('ACT.mode({cat:"Science",mode:"standard"});pick(S.qs[0].ans)');f.go('buzzer');f.by('division-setup').dispatchEvent({type:'submit',preventDefault(){}});f.click('division-skip');
 f.run('ACT.reset()');assert.equal(f.state('bee-report-v1').events.length,1);assert.equal(f.state('bee-report-v1').events[0].bank,'division');
});
test('actual backup download, validate file selection and explicit restore with reload',async()=>{
 const f=await fixture({unrelated:'untouched'});f.go('study');f.run('ACT.mode({cat:"Science",mode:"standard"});pick(S.qs[0].ans)');
 f.go('buzzer');f.by('division-setup').dispatchEvent({type:'submit',preventDefault(){}});f.click('division-buzz');f.by('division-answer').value='wrong';f.click('division-submit-answer');
 f.go('reports');f.click('pr-backup');assert.equal(f.downloads.length,1);
 const text=await f.downloads[0].blob.text(),b=JSON.parse(text);assert.equal(b.format,'bee-progress-backup');assert.equal(Object.keys(b.records).length,8);assert.equal(b.records.unrelated,undefined);
 f.run('ACT.reset()');assert.equal(f.state('bee-report-v1').events.length,1);
 f.by('pr-import').files=[{size:text.length,text:async()=>text}];f.by('pr-import').dispatchEvent({type:'change'});
 await new Promise(r=>setImmediate(r));assert.match(f.by('pr-preview').textContent,/Validated backup/);assert.equal(f.by('pr-restore').disabled,false);
 f.click('pr-restore');assert.equal(f.reloaded(),1);assert.equal(f.values.get('bee-report-v1'),b.records['bee-report-v1']);assert.equal(f.values.get('bee-progress'),b.records['bee-progress']);assert.equal(f.values.get('unrelated'),'untouched');
});
test('invalid backup selection is rejected and cannot mutate progress; report corruption does not block scoring',async()=>{
 const f=await fixture({'bee-report-v1':'unsupported'});f.go('study');f.run('ACT.mode({cat:"Science",mode:"standard"});pick(S.qs[0].ans)');
 assert.equal(f.state('bee-progress').asked,1);assert.equal(f.values.get('bee-report-v1'),'unsupported');f.go('reports');assert.match(f.by('pr-storage').textContent,/unreadable/);
 f.by('pr-import').files=[{size:2,text:async()=>'{!'}];f.by('pr-import').dispatchEvent({type:'change'});await new Promise(r=>setImmediate(r));assert.match(f.by('pr-preview').textContent,/rejected/);assert.equal(f.by('pr-restore').disabled,true);assert.equal(f.state('bee-progress').asked,1);
});

test('planner cold state has balanced 10 questions, no invented date or storage mutation',async()=>{
 const f=await fixture();f.go('planner');assert.equal(f.layout.dataset.page,'planner');assert.equal(f.state('bee-planner-v1'),null);assert.equal(f.by('sp-stats').children[0].children[1].textContent,'Not set');
 const p=f.run('BeePlanner.snapshot()');assert.equal(p.today.items.length,10);assert.equal(p.today.counts.Science,5);assert.equal(p.today.counts.Geography,5);assert.equal(f.by('sp-week').children.length,7);assert.equal(f.state('bee-report-v1'),null);
});
test('planner preferences persist, countdown reflects local date, past date pauses and clear resumes',async()=>{
 const f=await fixture();f.go('planner');f.select('sp-minutes','45');f.select('sp-subject','Geography');f.select('sp-scope','Varsity');const date=f.run('BeePlannerCore.day(BeePlannerCore.offset(Date.now(),2))');
 f.select('sp-date',date);assert.equal(f.by('sp-stats').children[0].children[1].textContent,'2 days');assert.equal(f.state('bee-planner-v1').minutes,45);
 const reload=await fixture(Object.fromEntries(f.values));reload.go('planner');assert.equal(reload.by('sp-minutes').value,'45');assert.equal(reload.by('sp-scope').value,'Varsity');assert.equal(reload.by('sp-subject').value,'Geography');
 reload.select('sp-date',reload.run('BeePlannerCore.day(BeePlannerCore.offset(Date.now(),-1))'));assert.equal(reload.by('sp-start').disabled,true);reload.click('sp-clear-date');assert.equal(reload.by('sp-start').disabled,false);assert.equal(reload.state('bee-planner-v1').eventDate,'');
});
test('planner launches an exact general set, scoring updates plan on return and report history exactly once',async()=>{
 const f=await fixture();f.go('planner');f.select('sp-minutes','10');f.select('sp-subject','Science');const ids=Array.from(f.run('BeePlanner.snapshot().next.map(q=>q.id)'));
 f.click('sp-start');assert.equal(f.layout.dataset.page,'study');assert.deepEqual(Array.from(f.run('S.qs.map(q=>q.id)')),ids);f.run('pick(S.qs[0].ans);pick(S.qs[0].ans)');
 f.go('planner');assert.equal(f.by('sp-stats').children[1].children[1].textContent,'1 / 5');assert.equal(f.run('BeePlanner.snapshot().today.items.length'),4);assert.equal(f.state('bee-report-v1').events.length,1);assert.equal(f.state('bee-progress').asked,1);
 f.advance(86400000);f.click('sp-refresh');assert.equal(f.by('sp-stats').children[1].children[1].textContent,'0 / 5');assert.ok(f.run('BeePlanner.snapshot().today.items.some(q=>q.id==='+ids[0]+')'));
});
test('planner launches exact division buzzer and never introduces other subjects or divisions',async()=>{
 const q=bank.questions.find(q=>q.division==='Varsity'&&q.subject==='Geography'&&q.format==='buzzer');
 const seed={'bee-division-practice-v1':JSON.stringify({[q.id]:{correct:false,skipped:false,streak:0,dueAt:1}})};
 const f=await fixture(seed);f.go('planner');f.select('sp-scope','Varsity');f.select('sp-subject','Geography');
 assert.equal(f.run('BeePlanner.snapshot().next[0].id'),q.id);f.click('sp-start');assert.equal(f.layout.dataset.page,'buzzer');
 assert.equal(f.by('division-division').value,'Varsity');assert.equal(f.by('division-subject').value,'Geography');f.click('division-skip');
 assert.equal(f.state('bee-report-v1').events[0].id,q.id);f.go('planner');assert.equal(f.by('sp-stats').children[1].children[1].textContent,'1 / 10');
});
test('planner read-only upgrade uses earlier weak mastery and missed review records',async()=>{
 const f0=await fixture(),rows=f0.run('ALL.filter(q=>q.cat==="Science"&&q.topic===ALL.find(q=>q.cat==="Science").topic).slice(0,3)'),at=Date.now()-86400000;
 assert.equal(rows.length,3);
 const records=Object.fromEntries(Array.from(rows,q=>['main:'+q.id,{total:1,recent:[{outcome:'wrong',mode:'quiz',at}]}]));
 const seed={'bee-adaptive-v1':JSON.stringify({version:1,records})},f=await fixture(seed);f.go('planner');f.select('sp-subject','Science');
 assert.equal(f.run('BeePlanner.snapshot().weakTopics'),1);assert.ok(f.run('BeePlanner.snapshot().today.items[0].weak'));assert.equal(f.values.get('bee-adaptive-v1'),seed['bee-adaptive-v1']);assert.equal(f.state('bee-report-v1'),null);
});
test('planner print handler, invalid date rejection, malformed preferences do not disrupt scoring',async()=>{
 const f=await fixture({'bee-planner-v1':'bad'});f.go('planner');assert.match(f.by('sp-storage').textContent,/tab/);f.select('sp-date','2027-02-30');assert.match(f.by('sp-storage').textContent,/valid competition date/);f.select('sp-minutes','30'); // date still invalid
 f.click('sp-clear-date');assert.equal(f.values.get('bee-planner-v1'),'bad');f.click('sp-print');assert.equal(f.printed(),1);f.click('sp-start');f.run('pick(S.qs[0].ans)');assert.equal(f.state('bee-progress').asked,1);
});
test('mobile menu opens and closes, active link and announced state update across every workspace',async()=>{
 const f=await fixture();assert.equal(f.by('bee-menu-toggle').getAttribute('aria-expanded'),'false');
 for(const name of ['overview','qualifying','buzzer','competition','study','topics','daily-revision','revision','mastery','reports','planner','preparation','journey','mock','resources']){
  f.click('bee-menu-toggle');assert.equal(f.by('bee-sidebar').hasAttribute('data-menu-open'),true);assert.equal(f.by('bee-menu-toggle').getAttribute('aria-expanded'),'true');
  f.go(name);assert.equal(f.layout.dataset.page,name);assert.equal(f.by('bee-sidebar').hasAttribute('data-menu-open'),false);assert.equal(f.by('bee-menu-toggle').getAttribute('aria-expanded'),'false');assert.equal(f.nav.filter(n=>n.getAttribute('aria-current')==='page').length,1);assert.equal(f.nav.find(n=>n.getAttribute('aria-current')==='page').dataset.work,name);
  assert.match(f.by('bee-menu-toggle').getAttribute('aria-label'),new RegExp(name));
 }
});
test('mobile Escape and outside click collapse, desktop resize resets state without hiding navigation model',async()=>{
 const f=await fixture();f.click('bee-menu-toggle');const e={type:'keydown',key:'Escape',preventDefault(){this.prevented=true;},stopImmediatePropagation(){}};f.doc.dispatchEvent(e);assert.equal(f.by('bee-menu-toggle').getAttribute('aria-expanded'),'false');assert.equal(f.focused(),'bee-menu-toggle');assert.equal(e.prevented,true);
 f.click('bee-menu-toggle');f.doc.dispatchEvent({type:'click',preventDefault(){}});assert.equal(f.by('bee-sidebar').hasAttribute('data-menu-open'),false);
 f.click('bee-menu-toggle');f.resize(false);assert.equal(f.by('bee-sidebar').hasAttribute('data-menu-open'),false);f.go('reports');assert.equal(f.layout.dataset.page,'reports');f.resize(true);f.click('bee-menu-toggle');assert.equal(f.by('bee-sidebar').hasAttribute('data-menu-open'),true);
});
test('mobile menu also closes on planner programmatic study launch',async()=>{
 const f=await fixture();f.go('planner');f.click('bee-menu-toggle');f.click('sp-start');assert.equal(f.layout.dataset.page,'study');assert.equal(f.by('bee-menu-toggle').getAttribute('aria-expanded'),'false');
});
test('reports export v2 with planner preferences, legacy import keeps current settings',async()=>{
 const f=await fixture();f.go('planner');f.select('sp-minutes','45');f.go('reports');f.click('pr-backup');const b=JSON.parse(await f.downloads[0].blob.text());assert.equal(b.version,2);assert.equal(JSON.parse(b.records['bee-planner-v1']).minutes,45);
 b.version=1;delete b.records['bee-planner-v1'];const text=JSON.stringify(b);f.by('pr-import').files=[{size:text.length,text:async()=>text}];f.by('pr-import').dispatchEvent({type:'change'});await new Promise(r=>setImmediate(r));assert.match(f.by('pr-preview').textContent,/Older backup/);f.click('pr-restore');assert.equal(f.reloaded(),1);assert.equal(f.state('bee-planner-v1').minutes,45);
});

test('V2.8 new main-bank answer and topic review expose official source, not before reveal',async()=>{
 const f=await fixture();f.run("start(ALL.filter(q=>q.id===301),'Source test','quiz',true)");
 assert.equal(f.by('explain').classList.contains('hidden'),true);
 f.run('pick(S.qs[0].ans)');assert.equal(f.by('explain').classList.contains('hidden'),false);
 assert.match(f.by('explain-t').innerHTML,/https:\/\/iacompetitionsasia\.com\//);
 assert.match(f.by('explain-t').innerHTML,/Original practice/);assert.match(f.by('explain-t').innerHTML,/Fact 178/);
 f.run("showStudy('Mathematics')");assert.match(f.by('study-clues').innerHTML,/200 Science Facts/);
 assert.equal(f.state('bee-adaptive-v1').records['main:301'].total,1);
});
test('V2.8 new division practice keeps exact ID, explanation and cited page after answer',async()=>{
 const f=await fixture();const q=bank.questions.find(q=>q.id==='2026-27-v280-science-elementary-qualifying_exam-01');
 f.go('qualifying');f.run(`BeeAdaptiveDivision.start('Elementary','Science','', 'qualifying_exam',['${q.id}'])`);
 assert.equal(f.by('division-sources').hidden,true);
 f.by('division-options').children.find(o=>o.textContent===q.answer).click();
 assert.equal(f.by('division-sources').hidden,false);
 assert.match(f.by('division-feedback').textContent,/Answer: Heart/);
 assert.match(f.by('division-feedback').textContent,/circulation of blood/);
 assert.match(f.by('division-references').children[0].children[0].href,/iacompetitionsasia\.com.*#page=1/);
 assert.equal(f.state('bee-revision-v1').records['division:'+q.id].last,'correct');
});
test('V2.8 content link helper escapes display and rejects non-IAC source hosts',async()=>{
 const f=await fixture();assert.equal(f.run("contentSourceHTML({source_refs:[{url:'https://iacompetitionsasia.com.evil.example/fake',title:'bad'}]})"),'');
 assert.match(f.run("contentSourceHTML({mode:'high-frequency',source_refs:[{url:'https://iacompetitionsasia.com/a',title:'<unsafe>',page:1,fact:'x'}]})"),/frequency not measured.*&lt;unsafe&gt;/);
});

test('V2.8.1 general Bee Round uses exact reviewed formats and never selects newer MCQs',async()=>{
 const f=await fixture();
 for(const sub of ['Science','Geography']){
  f.run(`ACT.mode({cat:'${sub}',mode:'tossup'})`);assert.equal(f.run('S.qs.length'),30);assert.equal(f.run('S.fullRound'),true);assert.equal(f.run('S.qs.every(q=>q.id<=190&&BeeAssessment.mainFormat(q)==="legacy_tossup")'),true);f.run('closeQuiz()');
  assert.equal(f.run(`ALL.filter(q=>q.cat==='${sub}'&&q.id>=301).length`),30);
  f.run(`start(ALL.filter(q=>q.cat==='${sub}'&&q.id>=301),'New MCQs','quiz',true)`);assert.equal(f.run('S.qs.length'),30);f.run('pick(S.qs[0].ans);closeQuiz()');
 }
});
test('V2.8.1 general short drill runs without full-round bonus or cross-bank fallback',async()=>{
 const f=await fixture();f.run('ALL=ALL.filter(q=>q.id===151||q.id>=301)');f.go('competition');f.select('comp-subject','Science');f.select('comp-scope','general');f.select('comp-rivals','0');
 assert.match(f.by('comp-availability').textContent,/1 eligible general tossups.*short drill/);assert.equal(f.by('comp-start').disabled,false);f.click('comp-start');assert.match(f.by('comp-round-label').textContent,/General short drill/);f.click('comp-buzz');f.by('comp-answer').value='mitochondria';f.by('comp-response').dispatchEvent({type:'submit',preventDefault(){}});assert.match(f.by('comp-reason').textContent,/correct/);
 f.click('comp-next');assert.match(f.by('comp-result-title').textContent,/1 completed of 1/);
 f.run("start(ALL.filter(q=>q.id===151),'Short Bee Round','tossup',true);pick(S.qs[0].ans)");assert.equal(f.run('S.fullRound'),false);assert.equal(f.run('S.bonus||0'),0);
});
test('V2.8.1 division solo uses reviewed shared aliases while exact MCQ selection remains unchanged',async()=>{
 const f=await fixture();const q=bank.questions.find(x=>x.answer==='Bosporus'&&x.format==='buzzer');
 f.go('buzzer');f.run(`BeeAdaptiveDivision.start('${q.division}','${q.subject}','','buzzer',['${q.id}'])`);
 f.click('division-buzz');f.by('division-answer').value='Bosphorus Strait';f.click('division-submit-answer');assert.match(f.by('division-feedback').textContent,/Correct/);assert.equal(f.state('bee-revision-v1').records['division:'+q.id].last,'correct');
});

test('V2.9 preparation read-only bank/topic coverage and exact general challenge updates existing evidence',async()=>{
 const seed={'bee-progress':'{"asked":5,"correct":3,"missed":[]}'},f=await fixture(seed);
 const before=Object.fromEntries(f.values);f.go('preparation');
 assert.equal(f.run('BeePreparation.snapshot().available'),180);
 assert.equal(f.run('BeePreparation.snapshot().referenced'),30);
 assert.equal(f.run('BeePreparation.snapshot().readiness'),null);
 assert.deepEqual(Object.fromEntries(f.values),before);
 const ids=JSON.parse(f.run('JSON.stringify(BeePreparation.planned().map(q=>q.id))'));
 assert.equal(ids.length,5);
 f.click('prep-start');assert.equal(f.layout.dataset.page,'study');
 assert.deepEqual(JSON.parse(f.run('JSON.stringify(S.qs.map(q=>q.id))')),ids);
 f.run('pick(S.qs[0].ans);next();pick(S.qs[1].opts.findIndex((_,i)=>i!==S.qs[1].ans));closeQuiz()');
 f.go('preparation');assert.equal(f.run('BeePreparation.snapshot().seen'),2);
 assert.equal(f.run('BeePreparation.snapshot().accuracy'),50);
 f.select('prep-stage','weak');assert.equal(f.run('BeePreparation.planned().length'),1);
 assert.equal(f.run('BeePreparation.planned()[0].id'),ids[1]);
 f.select('prep-stage','recall');assert.equal(f.run('BeePreparation.planned()[0].id'),ids[0]);
 f.select('prep-subject','Geography');assert.equal(f.run('BeePreparation.snapshot().seen'),0);
});
test('V2.9 division challenge exact format and arena handoff',async()=>{
 const f=await fixture();f.go('preparation');f.select('prep-scope','Varsity');f.select('prep-subject','Geography');f.select('prep-format','buzzer');
 assert.equal(f.run('BeePreparation.snapshot().available'),10);assert.equal(f.run('BeePreparation.snapshot().referenced'),4);
 const planned=JSON.parse(f.run('JSON.stringify(BeePreparation.planned().map(q=>q.id))'));
 assert.equal(planned.length,5);f.click('prep-start');assert.equal(f.layout.dataset.page,'buzzer');
 assert.equal(f.by('division-division').value,'Varsity');assert.equal(f.by('division-subject').value,'Geography');
 f.click('division-skip');assert.equal(f.state('bee-adaptive-v1').records['division:'+planned[0]].recent[0].outcome,'skipped');
 f.go('preparation');f.select('prep-stage','weak');assert.equal(f.run('BeePreparation.planned()[0].id'),planned[0]);
 f.click('prep-arena');assert.equal(f.layout.dataset.page,'competition');assert.equal(f.by('comp-scope').value,'Varsity');assert.equal(f.by('comp-subject').value,'Geography');
});
test('V2.9 preparation mobile menu and desktop transition, source filters and no-set state',async()=>{
 const f=await fixture();f.click('bee-menu-toggle');f.go('preparation');assert.equal(f.by('bee-menu-toggle').getAttribute('aria-expanded'),'false');
 assert.equal(f.by('bee-menu-label').textContent,'preparation');assert.equal(f.by('preparation-panel').hasAttribute('data-workspace-hidden'),false);
 f.select('prep-stage','weak');assert.equal(f.by('prep-start').disabled,true);
 f.resize(false);assert.equal(f.by('bee-menu-toggle').getAttribute('aria-expanded'),'false');f.go('overview');assert.equal(f.by('preparation-panel').hasAttribute('data-workspace-hidden'),true);
});

test('V3 journey derives next action without writing, preserves scope and updates accepted evidence',async()=>{
 const f=await fixture({'bee-progress':'{"asked":4,"correct":3,"missed":[]}'});
 const before=Object.fromEntries(f.values);f.go('journey');
 assert.deepEqual(Object.fromEntries(f.values),before);assert.equal(f.run('BeeJourney.snapshot().available'),180);
 assert.equal(f.run('BeeJourney.recommendation().items.length'),5);
 f.select('j-size','10');assert.equal(f.run('BeeJourney.recommendation().items.length'),10);
 const ids=JSON.parse(f.run('JSON.stringify(BeeJourney.recommendation().items.map(q=>q.id))'));
 f.click('j-start');assert.equal(f.layout.dataset.page,'study');assert.deepEqual(JSON.parse(f.run('JSON.stringify(S.qs.map(q=>q.id))')),ids);
 f.run('pick((S.qs[0].ans+1)%4);closeQuiz()');f.go('journey');
 assert.equal(f.run('BeeJourney.snapshot().seen'),1);assert.equal(f.run('BeeJourney.recommendation().items[0].id'),ids[0]);
 f.select('j-scope','Elementary');f.select('j-subject','Geography');f.select('j-format','buzzer');
 assert.equal(f.run('BeeJourney.snapshot().available'),10);assert.equal(f.run('BeeJourney.recommendation().items.length'),5);
 f.click('j-start');assert.equal(f.layout.dataset.page,'buzzer');assert.equal(f.by('division-division').value,'Elementary');assert.equal(f.by('division-subject').value,'Geography');
});
test('V3 journey handoffs exact bank and subject, planner settings stay intact and no arena autostart',async()=>{
 const f=await fixture();f.go('journey');f.select('j-scope','Varsity');f.select('j-subject','Geography');
 f.click('j-prep');assert.equal(f.layout.dataset.page,'preparation');assert.equal(f.by('prep-scope').value,'Varsity');assert.equal(f.by('prep-subject').value,'Geography');
 f.go('journey');f.click('j-revision');assert.equal(f.by('rv-scope').value,'Varsity');assert.equal(f.by('rv-subject').value,'Geography');
 f.go('journey');f.click('j-reports');assert.equal(f.by('pr-scope').value,'Varsity');assert.equal(f.by('pr-subject').value,'Geography');
 f.go('journey');f.click('j-arena');assert.equal(f.layout.dataset.page,'competition');assert.equal(f.by('comp-scope').value,'Varsity');assert.equal(f.by('comp-subject').value,'Geography');assert.equal(f.by('comp-play').hidden,true);
 const plan=f.values.get('bee-planner-v1');f.go('journey');f.click('j-planner');assert.equal(f.values.get('bee-planner-v1'),plan);
});
test('V3 supplemental drill question, answer reveal and official link are separate local session',async()=>{
 const f=await fixture();f.go('journey');const initial=Object.fromEntries(f.values);
 assert.equal(f.by('j-supp-topics').children.length,2);f.by('j-supp-topics').children[0].click();
 assert.equal(f.by('j-supp-quiz').hidden,false);assert.equal(f.by('j-supp-feedback').hidden,true);
 const first=JSON.parse(fs.readFileSync(path.join(root,'content/v300-supplement.json'),'utf8')).items[0];
 f.by('j-supp-options').children[first.answer].click();assert.equal(f.by('j-supp-feedback').hidden,false);
 assert.equal(f.by('j-supp-result').textContent,'Correct');assert.match(f.by('j-supp-source').children[0].getAttribute('href'),/^https:\/\/iacompetitionsasia\.com\//);
 f.click('j-supp-next');assert.equal(f.by('j-supp-feedback').hidden,true);
 f.select('j-scope','Varsity');assert.equal(f.by('j-supp-card').hidden,true);assert.equal(f.by('j-supp-quiz').hidden,true);
 assert.deepEqual(Object.fromEntries(f.values),initial);
});
test('V3 mock answers remain unstored until submission, changed answer and blanks scored once',async()=>{
 const f=await fixture({'bee-progress':'{"asked":2,"correct":1,"missed":[]}'});
 f.go('mock');f.select('mock-subject','Geography');f.click('mock-start');
 assert.equal(f.run('BeeJourney.mockSnapshot().rows.length'),50);assert.equal(f.by('mock-live').hidden,false);
 assert.equal(f.by('mock-timer').textContent,'20:00');assert.equal(f.by('mock-progress').textContent,'Question 1 of 50 · 0 answered');
 const s=JSON.parse(f.run('JSON.stringify(BeeJourney.mockSnapshot())'));
 f.by('mock-options').children[(s.rows[0].correct+1)%4].click();
 f.by('mock-options').children[s.rows[0].correct].click();f.click('mock-next');
 f.by('mock-options').children[(s.rows[1].correct+1)%4].click();f.click('mock-next');f.by('mock-options').children[s.rows[2].correct].click();f.click('mock-clear');
 assert.equal(f.state('bee-progress').asked,2);assert.equal(f.state('bee-report-v1'),null);
 f.click('mock-submit');assert.equal(f.by('mock-results').hidden,false);assert.deepEqual(JSON.parse(f.run('JSON.stringify([BeeJourney.mockSnapshot().result.right,BeeJourney.mockSnapshot().result.wrong,BeeJourney.mockSnapshot().result.blank])')),[1,1,48]);
 assert.equal(f.state('bee-progress').asked,4);assert.equal(f.state('bee-progress').correct,2);
 assert.equal(f.state('bee-report-v1').events.length,2);assert.ok(f.state('bee-report-v1').events.every(x=>x.bank==='main'&&x.mode==='quiz'));
 f.click('mock-submit');f.advance(1200001);assert.equal(f.state('bee-report-v1').events.length,2);
 f.click('mock-journey');assert.equal(f.layout.dataset.page,'journey');assert.equal(f.by('j-scope').value,'main');assert.equal(f.by('j-subject').value,'Geography');assert.equal(f.run('BeeJourney.snapshot().seen'),2);
});
test('V3 mock timer continues across navigation, auto-grades on expiry; no hidden old quiz keyboard scoring',async()=>{
 const f=await fixture();f.go('study');f.run("ACT.mode({cat:'Science',mode:'standard'})");assert.equal(f.by('quiz').classList.contains('hidden'),false);
 f.go('mock');f.click('mock-start');
 const s=JSON.parse(f.run('JSON.stringify(BeeJourney.mockSnapshot())'));f.by('mock-options').children[s.rows[0].correct].click();f.go('journey');
 f.doc.dispatchEvent({type:'keydown',key:'1',target:f.by('j-start'),preventDefault(){},stopImmediatePropagation(){}});
 assert.equal(f.state('bee-progress'),null);
 f.advance(1200000);assert.equal(f.run('BeeJourney.mockSnapshot().result.reason'),'time expired');assert.equal(f.state('bee-progress').asked,1);
 f.go('mock');assert.equal(f.by('mock-results').hidden,false);assert.equal(f.state('bee-progress').asked,1);
});
test('V3 discard and mobile journey/mock routes preserve old records, menu closes on programmatic handoff',async()=>{
 const f=await fixture();f.click('bee-menu-toggle');f.go('journey');assert.equal(f.by('bee-menu-toggle').getAttribute('aria-expanded'),'false');
 f.click('bee-menu-toggle');f.click('j-mock');assert.equal(f.by('bee-menu-label').textContent,'mock');assert.equal(f.by('bee-menu-toggle').getAttribute('aria-expanded'),'false');
 f.click('mock-start');f.by('mock-options').children[0].click();f.click('mock-discard');assert.equal(f.run('BeeJourney.mockSnapshot()'),null);assert.equal(f.state('bee-progress'),null);
 f.advance(1200001);assert.equal(f.state('bee-progress'),null);f.resize(false);f.go('overview');assert.equal(f.by('journey-panel').hasAttribute('data-workspace-hidden'),true);assert.equal(f.by('mock-panel').hasAttribute('data-workspace-hidden'),true);
});
