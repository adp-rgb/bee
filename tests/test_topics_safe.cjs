const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'..','topics.html'),'utf8'),script=html.match(/<script id="topics-safe-ui">([\s\S]*?)<\/script>/)[1];
const real=require('../topics.json');
async function fixture(response){
 class E {constructor(tag){this.tag=tag;this.children=[];this.textContent='';this.hidden=false;this.handlers={};}append(...a){this.children.push(...a);}replaceChildren(...a){this.children=a;}addEventListener(k,f){this.handlers[k]=f;}set innerHTML(_){throw Error('Unsafe DOM HTML sink');}}
 const nodes=new Map(['topics-container','topics-status','topics-retry'].map(k=>[k,new E('div')]));
 let result=response;
 const v=vm.createContext({document:{getElementById:k=>nodes.get(k),createElement:tag=>new E(tag)},AbortController,setTimeout,clearTimeout,fetch:async()=>{if(result instanceof Error)throw result;return result;}});
 vm.runInContext(script,v);await new Promise(r=>setImmediate(r));
 return {nodes,container:nodes.get('topics-container'),status:nodes.get('topics-status'),retry:nodes.get('topics-retry'),run:code=>vm.runInContext(code,v),change:async r=>{result=r;await nodes.get('topics-retry').handlers.click();}};
}
test('actual knowledge-base renderer preserves all 360 topic entries',async()=>{const f=await fixture({ok:true,json:async()=>real});assert.equal(f.container.children.length,360);assert.match(f.status.textContent,/360 topic entries/);assert.equal(f.retry.hidden,true);});
test('hostile markup in mode/name/definition remains text, no innerHTML or event nodes',async()=>{const attack='<img src=x onerror=alert(1)><script>bad()</script>';const f=await fixture({ok:true,json:async()=>({Science:[{mode:attack,name:attack,definition:attack}],Geography:[]})});const card=f.container.children[0];assert.equal(card.tag,'article');assert.equal(card.children[1].textContent,attack);assert.equal(card.children[2].textContent,attack);assert.equal(card.children[0].textContent,attack+' • Science');assert.equal(card.children.length,3);});
test('network failure and retry recover without retaining stale cards',async()=>{const f=await fixture(Error('network blocked'));assert.match(f.status.textContent,/Could not load/);assert.equal(f.retry.hidden,false);await f.change({ok:true,json:async()=>real});assert.equal(f.container.children.length,360);assert.equal(f.retry.hidden,true);});
test('HTTP error and malformed data expose visible error, not silent failure',async()=>{for(const r of [{ok:false,json:async()=>real},{ok:true,json:async()=>({Science:'bad',Geography:[]})},{ok:true,json:async()=>{throw Error('bad json')}}]){const f=await fixture(r);assert.equal(f.retry.hidden,false);assert.match(f.status.textContent,/Could not load/);assert.equal(f.container.children.length,0);}});
test('empty/malformed rows have clear empty state and safe validation',async()=>{const f=await fixture({ok:true,json:async()=>({Science:[null,{mode:1,name:'x',definition:'y'}],Geography:[]})});assert.equal(f.container.children.length,0);assert.match(f.status.textContent,/No valid topics/);});
