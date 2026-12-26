// Pure scheduling tests, using the exact release's inline engine.
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.join(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8'),v=vm.createContext({});
vm.runInContext(html.match(/<script id="revision-core">([\s\S]*?)<\/script>/)[1],v);const C=v.BeeRevisionCore,D=C.DAY,T=Date.UTC(2026,11,22,12);
const q=(id,bank='main',format='quiz',topic='A',hk=String(id))=>({id,bank,format,topic,hk});
const mem=(seed={})=>{const map=new Map(Object.entries(seed));return{map,getItem:k=>map.get(k)??null,setItem:(k,x)=>map.set(k,x)};};
const analyzed=(rows,rec={},mastery={},legacy={},missed=new Set(),at=T)=>C.analyze(rows,rec,mastery,legacy,missed,at);
test('interval ladder starts at one day and progresses only at due times, capped at 30',()=>{
 let x=C.step(null,'correct',T);assert.equal(x.stage,1);assert.equal(x.due,T+D);
 for(const d of [3,7,14,30,30]){const at=x.due;x=C.step(x,'correct',at);assert.equal(x.due,at+d*D);}
 assert.equal(x.stage,5);assert.equal(x.reviews,5);assert.equal(x.recalled,5);
});
test('early correct does not postpone review, even after repeated same-day successes',()=>{
 let x=C.step(null,'correct',T);for(let i=0;i<15;i++)x=C.step(x,'correct',T+i*1000);
 assert.equal(x.stage,1);assert.equal(x.due,T+D);assert.equal(x.reviews,0);assert.equal(x.attempts,16);
});
test('wrong at due date counts failed recall and resets interval immediately',()=>{
 let x=C.step(null,'correct',T);x=C.step(x,'wrong',T+D);
 assert.equal(x.stage,0);assert.equal(x.due,T+D);assert.equal(x.reviews,1);assert.equal(x.recalled,0);assert.equal(x.lapses,1);
 x=C.step(x,'correct',T+D);assert.equal(x.stage,1);assert.equal(x.due,T+2*D);assert.equal(x.reviews,1);
});
test('skipped answer is due now; never counts as correct',()=>{
 const x=C.step(null,'skipped',T);assert.equal(x.stage,0);assert.equal(x.due,T);assert.equal(x.last,'skipped');assert.equal(x.recalled,0);
});
test('backwards clock does not advance or postpone a spaced success',()=>{
 const p=C.step(null,'correct',T),x=C.step(p,'correct',T-1000);
 assert.equal(x.stage,1);assert.equal(x.due,p.due);assert.equal(x.reviews,0);assert.equal(x.lastAt,T);
});
test('earlier mastery bounded history uses recorded timestamps, not aggregate counts',()=>{
 const x=C.seed(q(1),{'main:1':{total:99,recent:[{outcome:'correct',at:T},{outcome:'correct',at:T+1},{outcome:'correct',at:T+D}]}});
 assert.equal(x.attempts,3);assert.equal(x.stage,2);assert.equal(x.reviews,1);assert.equal(x.recalled,1);assert.equal(x.due,T+4*D);
});
test('earlier division snapshot preserves due date but fabricates no timestamps or review attempts',()=>{
 const x=C.seed(q('abc','division'),{}, {abc:{correct:true,streak:5,dueAt:T+D}});
 assert.equal(x.due,T+D);assert.equal(x.stage,1);assert.equal(x.lastAt,null);assert.equal(x.reviews,0);assert.equal(x.attempts,0);
});
test('old missed hash is a recommendation and not an invented attempt',()=>{
 const a=analyzed([q(1)],{},{},{},new Set(['1']));assert.equal(a.rows[0].status,'previous');assert.equal(a.rows[0].r,null);
 assert.equal(a.totals.today,0);assert.equal(a.topics[0].seen,0);assert.equal(a.totals.reviews,0);
});
test('persistent new record read after reload, no write on view or seed',()=>{
 const s=mem(),e=C.create(()=>s,()=>T);e.refresh();assert.equal(s.map.size,0);
 e.record(q(1),'correct','quiz');assert.equal(s.map.size,1);
 assert.equal(C.create(()=>s,()=>T).refresh().records['main:1'].due,T+D);
});
test('save reads preceding writer sequentially, bank namespaces separate',()=>{
 const s=mem(),a=C.create(()=>s,()=>T),b=C.create(()=>s,()=>T);
 a.record(q(1),'correct','quiz');b.record(q('1','division'),'wrong','buzzer');
 a.record(q(2),'correct','quiz');assert.equal(Object.keys(b.refresh().records).length,3);
 assert.equal(b.refresh().records['division:1'].last,'wrong');
});
test('main reset preserves division records',()=>{
 const s=mem(),e=C.create(()=>s,()=>T);e.record(q(1),'correct','quiz');e.record(q('x','division'),'correct','qualifying_exam');e.resetMain();
 assert.deepEqual(Object.keys(e.refresh().records),['division:x']);
});
test('bad JSON and newer data are preserved and session-only warning shown',()=>{
 for(const bad of ['bad json','{"version":99,"records":{}}','{"version":1,"records":{"__proto__":{}}}']){
  const s=mem({[C.KEY]:bad}),e=C.create(()=>s,()=>T);assert.equal(e.record(q(1),'correct','quiz'),true);
  assert.equal(e.refresh().records['main:1'].last,'correct');assert.equal(s.getItem(C.KEY),bad);assert.match(e.warning(),/session/);
 }
});
test('quota and denied-storage failures keep current practice in memory',()=>{
 for(const get of [()=>{throw Error('denied')},()=>({getItem:()=>null,setItem:()=>{throw Error('quota')}})]){
  const e=C.create(get,()=>T);e.record(q(1),'correct','quiz');e.record(q(2),'wrong','quiz');assert.equal(Object.keys(e.refresh().records).length,2);assert.match(e.warning(),/session/);
 }
});
test('invalid IDs or outcomes cannot create records',()=>{
 const s=mem(),e=C.create(()=>s,()=>T);assert.equal(e.record(q(0),'correct','quiz'),false);
 assert.equal(e.record(q(1),'incorrect','quiz'),false);assert.equal(e.record(q(1),'correct','arena'),false);assert.equal(s.map.size,0);
});
test('catalog filters exact banks, subjects and four divisions',()=>{
 const main=JSON.parse(fs.readFileSync(path.join(root,'quizzes.json'))).quizzes.map(q=>({...q,cat:q.category,hk:String(q.id)}));
 const div=JSON.parse(html.match(/<script id="division-bank" type="application\/json">([\s\S]*?)<\/script>/)[1]);
 for(const sub of ['Science','Geography']){assert.equal(C.catalog(main,div.questions,'main',sub).length,180);
 for(const scope of Object.keys(div.divisions)){const items=C.catalog(main,div.questions,scope,sub);assert.equal(items.length,10);assert.ok(items.every(x=>x.raw.subject===sub&&x.raw.division===scope));}}
});
test('plan prioritizes misses then due before new; never future; deduplicates identical main prompt hashes',()=>{
 const rows=[q(1),q(2),q(3),q(4),q(5,'main','quiz','A','3'),q(6)];
 const rec={'main:1':C.step(null,'correct',T),'main:2':C.step(null,'correct',T-D),'main:3':C.step(null,'wrong',T),'main:5':C.step(null,'wrong',T)};
 const p=C.plan(analyzed(rows,rec),{target:10});
 assert.equal(p.items[0].id,3);assert.equal(p.items[1].id,2);assert.ok(!p.items.some(i=>i.id===1||i.id===5));assert.ok(p.items.some(i=>i.status==='new'));
});
test('daily goal counts distinct attempted questions, and still allows due work beyond goal',()=>{
 const rows=[q(1),q(2),q(3)],rec={'main:1':C.step(null,'wrong',T),'main:2':C.step(null,'correct',T)};
 const a=analyzed(rows,rec);assert.equal(a.totals.today,2);const p=C.plan(a,{target:2});
 assert.equal(p.items.length,1);assert.equal(p.items[0].id,1);assert.equal(p.remaining,0);
});
test('day rollover resets daily count and due date is honored exactly',()=>{
 const rows=[q(1)],rec={'main:1':C.step(null,'correct',T)};
 assert.equal(analyzed(rows,rec).totals.today,1);
 const a=analyzed(rows,rec,{},{},new Set(),T+D);assert.equal(a.totals.today,0);assert.equal(a.totals.due,1);
});
test('review filters and one-format batches never mix formats or send new items to due-only',()=>{
 const rows=[q('a','division','buzzer'),q('b','division','qualifying_exam'),q('c','division','buzzer')],rec={'division:a':C.step(null,'wrong',T),'division:b':C.step(null,'wrong',T)};
 for(const mode of ['due','missed']){const p=C.plan(analyzed(rows,rec),{mode});assert.equal(p.items.length,1);assert.equal(p.items[0].format,'buzzer');assert.equal(p.items[0].id,'a');}
});
test('daily cap and seven-day calendar count scheduled questions, no invented spaced accuracy',()=>{
 const rows=Array.from({length:25},(_,i)=>q(i+1)),rec={'main:1':C.step(null,'correct',T)};
 const a=analyzed(rows,rec);assert.equal(a.upcoming.length,7);assert.equal(a.upcoming.reduce((n,d)=>n+d.count,0),1);assert.equal(a.totals.reviews,0);
 assert.equal(C.plan(a,{target:20}).items.length,10);assert.equal(C.plan(a,{target:5}).items.length,4);
});
test('topic report uses actual scheduled attempts and coverage',()=>{
 const r=C.step(C.step(null,'correct',T-D),'correct',T);const a=analyzed([q(1),q(2)],{'main:1':r});
 assert.equal(a.topics[0].seen,1);assert.equal(a.totals.reviews,1);assert.equal(a.totals.recalled,1);
});
test('legacy snapshot without a due date is suggested immediately but not marked overdue or counted as spaced recall',()=>{
 const x=C.seed(q('x','division'),{}, {x:{correct:true}});
 const a=analyzed([q('x','division')],{},{},{x:{correct:true}});
 assert.equal(a.totals.due,1);assert.equal(a.totals.overdue,0);
 const r=C.step(x,'correct',T);assert.equal(r.reviews,0);assert.equal(r.due,T+D);assert.equal(r.stage,1);
});
