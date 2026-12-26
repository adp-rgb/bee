const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const path=require('node:path'),root=path.join(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8');
for(const name of ['mastery-core','revision-core','preparation-core','journey-core'])vm.runInThisContext(html.match(new RegExp('<script id="'+name+'">([\\s\\S]*?)</script>'))[1]);
const P=globalThis.BeePreparationCore,C=globalThis.BeeJourneyCore,now=1700000000000;
const normalize=vm.runInThisContext(html.match(/const TOPIC_RULES = \[[\s\S]*?\];\nconst normTopic = [^\n]+/)[0]+'\nnormTopic');
const main=JSON.parse(fs.readFileSync(path.join(root,'quizzes.json'),'utf8')).quizzes.map(q=>({...q,cat:q.category,topic:normalize(q.topic||'General'),hk:String(q.id)}));
const d=JSON.parse(html.match(/<script id="division-bank" type="application\/json">([\s\S]*?)<\/script>/)[1]).questions;
const supplement=JSON.parse(fs.readFileSync(path.join(root,'content/v300-supplement.json'),'utf8')).items;
const e=(outcome,at=now)=>({total:1,recent:[{outcome,at,mode:'quiz'}]});
const a=(mastery={},extra={})=>P.analyze({main,division:d,scope:'main',subject:'Science',mastery,now,...extra});
test('journey prioritizes wrong and due over unseen, then recall; no duplicate or cross-subject ids',()=>{
 const rows=main.filter(q=>q.cat==='Science');const first=rows[0],second=rows[1];const mastery={['main:'+first.id]:e('wrong'),['main:'+second.id]:e('correct',now-40*86400000)};
 const r=C.journey(a(mastery),'quiz',10);assert.equal(r.items[0].id,first.id);assert.equal(r.status,'missed');assert.ok(r.items.every(q=>q.raw.cat==='Science'&&['missed','previous','due'].includes(q.status)));assert.equal(new Set(r.items.map(q=>C.norm(q.raw.question))).size,r.items.length);
 assert.equal(C.journey(a(),'quiz',10).items.length,10);
});
test('division recommendations are filtered precisely by scope, subject and format',()=>{
 const r=C.journey(a({}, {scope:'Middle School',subject:'Geography'}),'buzzer',10);
 assert.equal(r.items.length,5);assert.ok(r.items.every(q=>q.raw.division==='Middle School'&&q.raw.subject==='Geography'&&q.format==='buzzer'));
 assert.equal(C.journey(a({}, {scope:'Middle School'}),'quiz').items.length,0);
});
test('gap rankings identify sparse topics and separate general supplemental counts',()=>{
 const geo=C.gapRows(a({}, {subject:'Geography'}),supplement);
 assert.equal(geo[0].available,1);assert.ok(geo.find(t=>t.topic==='Nations & Borders').extra>=2);
 assert.ok(C.gapRows(a({}, {scope:'Elementary'}),supplement).every(q=>q.extra===0));
});
test('full mock pool selects exactly 50 distinct valid science and geography prompts with topic balance',()=>{
 for(const subject of ['Science','Geography']){const p=C.mockPool(main,subject,()=>.47);assert.equal(p.length,50);assert.equal(new Set(p.map(q=>q.id)).size,50);assert.equal(new Set(p.map(q=>C.norm(q.question))).size,50);assert.ok(p.every(q=>q.cat===subject&&q.options.length===4));assert.equal(new Set(p.map(q=>q.topic)).size,new Set(main.filter(q=>q.cat===subject).map(q=>q.topic)).size);}
 assert.equal(C.mockPool(main.slice(0,8),'Science').length<50,true);
 assert.equal(C.mockPool(main,'Invalid').length,0);
});
test('mock answer edit, clear, navigation, scoring and result idempotency',()=>{
 const pool=C.mockPool(main,'Geography',()=>.3),g=C.createMock(pool,{now,rng:()=>.2});
 const s=g.snapshot(),correct=s.rows[0].correct;assert.equal(g.answer(correct,now),true);assert.equal(g.answer((correct+1)%4,now),true);assert.equal(g.answer(null,now),true);assert.equal(g.snapshot().answers[0],null);
 g.answer(correct,now);g.move(1,now);g.answer((s.rows[1].correct+1)%4,now);g.move(49,now);g.answer(s.rows[49].correct,now);
 const result=g.finish(now+1);assert.deepEqual([result.right,result.wrong,result.blank],[2,1,47]);assert.equal(result.topics.reduce((sum,t)=>sum+t.total,0),50);assert.equal(g.finish(now+100),result);assert.equal(g.answer(0,now+100),false);
});
test('mock deadline expires exactly and late answers cannot alter results',()=>{
 const p=C.mockPool(main,'Science',()=>.5),g=C.createMock(p,{now,duration:1000,rng:()=>.5});
 g.answer(g.snapshot().rows[0].correct,now+999);g.move(1,now+999);assert.equal(g.answer(0,now+1000),false);assert.equal(g.snapshot().result.reason,'time expired');assert.deepEqual([g.snapshot().result.right,g.snapshot().result.blank],[1,49]);assert.equal(g.remaining(now+1001),0);
});
test('no short paper or repeated id can enter full-length mock',()=>{
 const p=C.mockPool(main,'Science',()=>.5);assert.equal(C.createMock(p.slice(0,49),{now}),null);assert.equal(C.createMock([...p.slice(0,49),p[0]],{now}),null);
});
test('mock rejects ambiguous options, invalid format and duplicate prompts before selection',()=>{
 const invalid={...main.find(q=>q.cat==='Science'),id:10001,options:['x','X','y','z'],question:'Invalid'};
 const duplicate={...main.find(q=>q.cat==='Science'),id:10002};
 const p=C.mockPool([...main,invalid,duplicate],'Science',()=>.2);
 assert.ok(p.every(q=>q.id!==10001));assert.equal(new Set(p.map(q=>C.norm(q.question))).size,50);
});
