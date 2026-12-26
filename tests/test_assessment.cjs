const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8'),v=vm.createContext({window:{}});
for(const id of ['assessment-core','competition-core'])vm.runInContext(html.match(new RegExp('<script id="'+id+'">([\\s\\S]*?)<\\/script>'))[1],v);
const A=v.window.BeeAssessment,C=v.window.BeeCompetitionCore,db=require('../quizzes.json').quizzes.map(q=>({...q,cat:q.category}));
const d=JSON.parse(html.match(/<script id="division-bank" type="application\/json">([\s\S]*?)<\/script>/)[1]).questions;
const m=(key,response,aliases=[],answerType='text')=>A.matches({answer:key,aliases,answerType},response);
test('exact ID-bound format classification: 190 legacy clue questions; 170 MCQ/unclassified excluded',()=>{
 assert.equal(db.filter(q=>A.mainFormat(q)==='legacy_tossup').length,190);
 for(const q of db)assert.equal(A.mainFormat(q),q.id<=190?'legacy_tossup':null,q.id);
});
test('all 60 new MCQs absent from general Arena, even multi-sentence or claimed format',()=>{
 for(const subject of ['Science','Geography']){
  const p=C.pool(db,d,subject,'general');assert.equal(p.length,subject==='Science'?36:132);
  assert.ok(p.every(q=>q.id<=190));assert.ok(p.every(q=>q.bank==='main'));
 }
 const fake={...db[300],format:'legacy_tossup'};assert.equal(A.mainFormat(fake),null);
});
test('unknown ID, changed content or key, mismatched category fail closed',()=>{
 const q=db[0];
 for(const x of [{...q,id:999},{...q,question:q.question+' Changed'},{...q,answer:(q.answer+1)%4},{...q,cat:'Science'}])assert.equal(A.mainFormat(x),null);
});
test('each division stays exactly five eligible buzzers; qualifying MCQs excluded',()=>{
 for(const sub of ['Science','Geography'])for(const div of ['Elementary','Middle School','Junior Varsity','Varsity']){
  const p=C.pool(db,d,sub,div);assert.equal(p.length,5);assert.ok(p.every(q=>d.some(x=>x.id===q.id&&x.format==='buzzer'&&x.division===div&&x.subject===sub)));
 }
});
test('general round policy: 0 unavailable, 1–29 short, 30+ full; division never full',()=>{
 for(const n of [0,1,5,29,30,31,190]){const x=A.roundInfo(n,true);assert.equal(x.count,Math.min(n,30));assert.equal(x.full,n>=30);assert.equal(A.roundInfo(n,false).full,false);}
});
test('text normalizes case, accents, typographic apostrophe, whitespace, optional article',()=>{
 assert.equal(m('Galápagos Islands','  GALAPAGOS  ISLANDS '),true);
 assert.equal(m('Sun','the Sun'),true);assert.equal(m("O'Connor","O’Connor"),true);
 assert.equal(m('Café','caf'),false);assert.equal(m('Café','coffee'),false);
});
test('reviewed main aliases attached only to eligible unchanged items',()=>{
 const q=db.find(x=>x.options[x.answer]==='Mount Kilimanjaro'),a=A.mainAliases(q);
 assert.ok(a.includes('Mt. Kilimanjaro'));assert.equal(m(q.options[q.answer],'Mt. Kilimanjaro',a),true);
 assert.equal(m(q.options[q.answer],'Mt. Kenya',a),false);
 assert.equal(A.mainAliases({...q,question:q.question+' edit'}).length,0);
 const w=db.find(x=>x.options[x.answer]==='Tungsten');assert.equal(A.mainAliases(w).includes('wolfram'),false);
});
test('division aliases preserve stored aliases and only add reviewed exact item alternatives',()=>{
 const q=d.find(x=>x.answer==='Bosporus'&&x.format==='buzzer');
 const a=A.divisionAliases(q);assert.ok(a.includes('Bosphorus'));assert.ok(a.includes('Bosporus Strait'));
 assert.equal(m(q.answer,'Bosphorus Strait',a),true);assert.equal(m(q.answer,'Strait of Gibraltar',a),false);
 assert.equal(A.divisionAliases({...q,id:'unknown'}).includes('Bosporus Strait'),false);
});
test('operators remain significant: factorial, fraction, signs and superscripts',()=>{
 for(const [key,input] of [['4!','4'],['1/3','1 3'],['-5','5'],['4²','42'],['A+B','A B'],['x-y','x y']])assert.equal(m(key,input,[],'formula'),false,key);
 assert.equal(m('-5','−5',[],'number'),true);
 assert.equal(m('4!','4'),false);assert.equal(m('1/3','1 3'),false);
});
test('math and units accept explicit alternatives only; case-sensitive units and formulas',()=>{
 assert.equal(m('9π','9pi',['9pi'],'formula'),true);
 assert.equal(m('9π','9pi',[],'formula'),false);
 assert.equal(m('4 g/cm³','4 g/cm3',['4 g/cm3'],'quantity'),true);
 assert.equal(m('4 g/cm³','4 kg/cm3',['4 g/cm3'],'quantity'),false);
 assert.equal(m('1 m','1 M',[],'quantity'),false);
 assert.equal(m('CO','Co',[],'formula'),false);assert.equal(m('H2O','h2o',[],'formula'),false);
});
test('empty, malformed or overlong inputs and unknown types cannot score',()=>{
 for(const x of ['', '  ',null,34,{},'a'.repeat(401)])assert.equal(m('Jupiter',x),false);
 assert.equal(m('Jupiter','Jupiter',[],'unknown'),false);
});
test('actual Arena uses shared semantics and preserves timeout outcome',()=>{
 const make=(ans,aliases=[],answerType='formula')=>{const x=C.create([{id:1,topic:'fixture',text:'Synthetic prompt',answer:ans,answerType,aliases,chunks:['Synthetic prompt']}],{rivals:0});x.next(0);x.reveal();x.buzz(10);return x;};
 for(const [ans,input] of [['4!','4'],['1/3','1 3']]){let x=make(ans);x.answer(input);assert.equal(x.g.records[0].outcome,'wrong');}
 let x=make('9π',['9pi']);x.answer('9pi');assert.equal(x.g.records[0].outcome,'correct');
 x=make('9π',['9pi']);x.answer('9pi',true);assert.equal(x.g.records[0].outcome,'timeout');
});
