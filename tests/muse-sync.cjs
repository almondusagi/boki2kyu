const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const script=fs.readFileSync('muse-sync.js','utf8');
const delay=()=>new Promise(r=>setImmediate(r));
async function test(grade){
 const db=new Map(),events=[],handlers={},elements={museBadge:{textContent:''},museKey:{value:'boki'+grade+'_'+'a'.repeat(64)}};
 let local={record:{},wrong:{},stars:{},daily:{},scores:[],runs:{}},requestCount=0,renderCount=0;
 const ctx=vm.createContext({grade,state:local,localStorage:{getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)},window:{addEventListener(){}},document:{hidden:false,getElementById:i=>elements[i],addEventListener:(k,v)=>handlers[k]=v},crypto:require('node:crypto').webcrypto,screenName:'home',modal:{open:false,close(){}},save(){},render(){renderCount++},toast(){},confirm:()=>true,pop(){},setInterval(){},setTimeout(){},clearTimeout(){},queueMicrotask,fetch:async(url,opts)=>{requestCount++;assert(url.includes('/v1/'+grade+'/'));assert(opts.headers['X-Boki-Key'].startsWith('boki'+grade+'_'));if(url.endsWith('/events'))events.push(...JSON.parse(opts.body).events);let state={record:{},wrong:{},stars:{},daily:{},scores:[]};for(const e of events)if(e.kind==='attempt'){const r=state.record[e.qid]??={n:0,hits:0};r.n++;r.hits+=+e.ok;r.ok=e.ok}return {ok:true,json:async()=>({events:[...events],state})}}});
 vm.runInContext(script,ctx);assert.equal(requestCount,0);assert.equal(local.record.abc,undefined);
 const trigger=id=>handlers.click({target:{closest:s=>s==='#'+id}});
 trigger('museConnect');for(let i=0;i<4;i++)await delay();
 assert.equal(db.get('biyori.muse.v1.'+grade+'.linked'),'yes');assert.equal(db.get('biyori.muse.v1.'+grade+'.key'),elements.museKey.value);
 ctx.window.museSync.enqueue({kind:'attempt',qid:'q-browser',ok:true,date:'2026/12/26'});for(let i=0;i<4;i++)await delay();assert.equal(local.record['q-browser'].hits,1);assert.equal(events.length,1);
 events.push({id:'external-answer-1',kind:'attempt',qid:'q-muse',ok:false,date:'2026/12/26'});
 trigger('museRefresh');for(let i=0;i<4;i++)await delay();assert.equal(local.record['q-muse'].n,1);assert(renderCount>0);
}
(async()=>{await test(2);await test(3);console.log('2/3級: 未連携時ローカル保持、キー設定、ブラウザ投稿、外部回答を更新ボタンだけで反映 OK')})().catch(e=>{console.error(e);process.exit(1)});
