// 2級/3級で独立したキー・学習イベント。キーは端末内のみ、公開ソースやURLには入れない。
(() => {
const base='https://boki-biyori-sync-api.attoterui.chatgpt.site/v1/'+grade;
const prefix='biyori.muse.v1.'+grade,keyName=prefix+'.key',pendingName=prefix+'.pending',linkName=prefix+'.linked';
let key='',pending=[],linked=false,busy=false,status='未連携（端末内保存）',retry;
try{key=localStorage.getItem(keyName)||'';pending=JSON.parse(localStorage.getItem(pendingName)||'[]');linked=localStorage.getItem(linkName)==='yes'}catch{}
const $id=id=>document.getElementById(id);
function paint(){const b=$id('museBadge');if(b)b.textContent=(pending.length?'未同期 '+pending.length+'件 ・ ':'')+status}
function persist(){try{localStorage.setItem(pendingName,JSON.stringify(pending));return true}catch{status='未同期記録の保存に失敗';paint();return false}}
function enqueue(e){if(!key||!linked)return;pending.push({id:crypto.randomUUID(),...e});persist();paint();refresh()}
async function api(path,body,token=key){
 const r=await fetch(base+path,{headers:{'X-Boki-Key':token,'Content-Type':'application/json'},cache:'no-store',...(body?{method:'POST',body:JSON.stringify(body)}:{})});
 const d=await r.json().catch(()=>({}));if(!r.ok)throw Object.assign(Error(d.error||'接続エラー '+r.status),{status:r.status});return d
}
const localData=()=>Object.fromEntries(['record','wrong','stars','daily','scores'].map(k=>[k,state[k]]));
const hasLocal=()=>Object.keys(state.record).length||Object.keys(state.wrong).length||Object.keys(state.stars).length||state.scores.length;
function apply(s,e){
 if(e.kind==='attempt'){if(e.ok===null)s.wrong[e.qid]='skipped';else{if(e.ok)delete s.wrong[e.qid];else s.wrong[e.qid]=true;const r=s.record[e.qid]??={n:0,hits:0};r.n++;r.hits+=Number(e.ok);r.ok=e.ok;(s.daily[e.date]??={n:0}).n++}}
 else if(e.kind==='star'){if(e.on)s.stars[e.qid]=true;else delete s.stars[e.qid]}
 else if(e.kind==='score')s.scores.unshift({date:e.date,title:e.title,score:e.score})
}
function display(r){const known=new Set(r.events.map(e=>e.id));for(const e of pending)if(!known.has(e.id))apply(r.state,e);for(const k of ['record','wrong','stars','daily','scores'])state[k]=r.state[k];save();status='同期済み '+new Date().toLocaleTimeString('ja-JP',{hour:'2-digit',minute:'2-digit'});paint();if(['home','stats','review','topics','units'].includes(screenName)&&!modal.open)render()}
async function refresh(manual=false){
 if(!key||!linked){if(manual)toast('先に連携キーを設定してください');return}
 if(busy){if(manual)toast('同期中です');return}
 busy=true;status='同期中';paint();clearTimeout(retry);
 try{
  while(pending.length){const batch=pending.slice(0,100);await api('/events',{events:batch});pending=pending.filter(e=>!batch.some(b=>b.id===e.id));persist()}
  display(await api('/progress'));if(manual)toast('クラウドの最新記録に更新しました')
 }catch(e){status=e.status===401?'キーが無効・再設定してください':'同期に失敗・記録は端末に保持';paint();if(manual)toast(status);if(e.status!==401)retry=setTimeout(refresh,15000)}
 finally{busy=false;if(pending.length&&status.startsWith('同期済み'))queueMicrotask(refresh)}
}
async function connect(newKey){
 newKey=newKey.trim();if(!new RegExp('^boki'+grade+'_[a-f0-9]{64}$').test(newKey)){toast(grade+'級の連携キーを貼ってください');return}
 if(busy){toast('更新中です');return}
 busy=true;status='接続確認中';paint();try{
  let r=await api('/progress',null,newKey);
  if(!linked&&hasLocal()){
   // Existing local data remains backed up on this device. Initial import is once per grade.
   localStorage.setItem(prefix+'.localBackup',JSON.stringify(state));
   if(r.events.some(e=>e.kind==='import')){
    if(!confirm('この級は既に旧記録を取り込み済みです。重複を防ぐため端末の旧記録はバックアップに保管し、共有記録に切り替えますか？'))return;
   }else{
    if(!confirm('端末に保存されている旧学習記録をクラウドに取り込みますか？ 元の記録はバックアップに残ります。'))return;
    await api('/events',{events:[{id:'initial-import-v1',kind:'import',data:localData()}]},newKey);r=await api('/progress',null,newKey)
   }
  }
  localStorage.setItem(keyName,newKey);localStorage.setItem(linkName,'yes');key=newKey;linked=true;modal.close();display(r);toast('Muse連携を設定しました')
 }catch(e){status='連携設定に失敗・元の記録は保持';paint();toast(e.status===401?'キーが無効です':'接続できません。通信とキーを確認してください。')}
 finally{busy=false;if(key&&linked)queueMicrotask(refresh)}
}
function settings(){
 pop('Muse連携設定',`<p>この級のキーを一度貼れば、以後はホーム画面アプリとMuseで同じ記録を使えます。</p><p><a href="https://atto-boki2-sync.attoterui.chatgpt.site/muse-setup" target="_blank" rel="noopener">連携キー発行（管理者用）</a></p><input id="museKey" type="password" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="${grade}級のキーを貼る" style="width:100%;margin:8px 0"><button type="button" id="museConnect" class="primary">設定して接続</button><p class="muted">キーは公開せず、この端末に保存します。学習データや途中答案を削除しません。</p>`)
}
window.museSync={enqueue,refresh,paint,settings};
document.addEventListener('click',e=>{if(e.target.closest('#museRefresh'))refresh(true);if(e.target.closest('#museSettings'))settings();if(e.target.closest('#museConnect'))connect($id('museKey').value)});
window.addEventListener('focus',()=>refresh());window.addEventListener('online',()=>refresh());
setInterval(()=>{if(!document.hidden)refresh()},30000);
if(key&&linked)refresh();else paint();
})();
