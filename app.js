
'use strict';
const {grade,questions,topics,cases,exams,byId}=window.bank;
const $=s=>document.querySelector(s), app=$('#app'), modal=$('#modal');
const icons={
 home:'<path d="m3 10 9-7 9 7v10H3ZM9 20v-7h6v7"/>',
 stats:'<rect x="3" y="13" width="4" height="8" rx="1"/><rect x="10" y="8" width="4" height="13" rx="1"/><rect x="17" y="3" width="4" height="18" rx="1"/>',
 star:'<path d="m12 2 3.1 6.5 7 1-5.1 5 1.2 7L12 18l-6.2 3.5 1.2-7-5.1-5 7-1z"/>',
 back:'<path d="m15 5-7 7 7 7"/>',next:'<path d="m9 5 7 7-7 7"/>',
 close:'<path d="m6 6 12 12M18 6 6 18"/>',check:'<path d="m4 12 5 5L20 6"/>',
 help:'<circle cx="12" cy="12" r="9.5"/><path d="M9.3 9a2.75 2.75 0 1 1 4 2.5Q12 12 12 14m0 3v.1"/>',
 list:'<path d="M9 6h12M9 12h12M9 18h12M3 6h1m-1 6h1m-1 6h1"/>',
 calc:'<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8M8 10h.1m3.9 0h.1m3.9 0h.1M8 14h.1m3.9 0h.1m3.9 0h.1M8 18h.1m3.9 0h.1m3.9 0h.1"/>',
 pen:'<path d="M5 14 16 3l5 5-11 11-7 2zM14 5l5 5"/>',
 reset:'<path d="M3 10a9 9 0 1 1 2 8M3 4v6h6"/>',
 book:'<path d="M12 6Q6 3 2 5v14q5-2 10 1 5-3 10-1V5q-4-2-10 1v14"/>',
 arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>'
};
function icon(k,n=21,fill='none'){return `<svg aria-hidden="true" width="${n}" height="${n}" viewBox="0 0 24 24" fill="${fill}" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${icons[k]}</svg>`}
const illustrations={
 word:`<g transform="rotate(-14 24 24)"><rect x="7" y="9" width="28" height="30" rx="4" fill="#82b5a4"/></g><g transform="rotate(8 24 24)"><rect x="13" y="7" width="28" height="33" rx="4" fill="#fffdf2"/><path d="M19 15h15M19 21h15M19 27h9"/><path d="M28 7v11l4-3 4 3V7" fill="#f7b94e"/></g>`,
 account:`<rect x="5" y="9" width="38" height="30" rx="4" fill="#fffdf3"/><path d="M5 18h38M24 18v21M11 25h7m-7 7h5m14-7h6m-6 7h7"/><path d="M5 18v-5q0-4 4-4h30q4 0 4 4v5z" fill="#efaf58"/>`,
 topics:`<path d="M4 35V12q0-4 4-4h11l5 5h13q4 0 4 4v18z" fill="#7ca7d8"/><path d="M9 16h28v18H9z" fill="#fffcf3"/><path d="m4 37 5-16h36l-5 16q-1 2-4 2H7Z" fill="#9fc8f3"/><path d="M15 28h12"/>`,
 mock:`<g transform="rotate(-7 24 24)"><rect x="7" y="6" width="28" height="36" rx="3" fill="#fffdf1"/><rect x="13" y="3" width="16" height="7" rx="2" fill="#bea9db"/><path d="M13 18h15M13 24h11m-11 6h7"/></g><path d="m26 34 12-18 6 4-12 18-8 5Z" fill="#ffbd59"/><path d="m26 34 6 4-8 5Z" fill="#fff8ef"/>`,
 review:`<path d="M24 4 30 17 44 19 34 29 36 43 24 36 11 43 14 29 4 19 18 17Z" fill="#ffca60"/><path d="m17 25 5 5 10-11"/>`
};
function art(k){return `<span class="art ${k}"><svg viewBox="0 0 48 48" aria-hidden="true" stroke="#28433f" stroke-width="2.1" fill="none" stroke-linecap="round" stroke-linejoin="round">${illustrations[k]}</svg></span>`}
const logo=`<svg width="39" height="39" viewBox="0 0 42 42" aria-hidden="true"><g stroke="#cf8324" stroke-width="2" stroke-linecap="round"><path d="M21 2v3M9 6l2 2m22-2-2 2M3 14l4 1m32-1-4 1"/><circle cx="21" cy="17" r="8" fill="#ffc04d" stroke="none"/></g><path fill="currentColor" d="M2 17q9-2 18 4v17q-9-6-18-4Zm38 0q-9-2-18 4v17q9-6 18-4Z"/><path stroke="#fff9ea" stroke-width="1.7" fill="none" d="M6 22q5 0 10 3m20-3q-5 0-10 3M6 27q5 0 10 3m20-3q-5 0-10 3"/></svg>`;
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=x=>Number(x).toLocaleString('ja-JP');
const day=()=>{let d=new Date;return [d.getFullYear(),d.getMonth()+1,d.getDate()].join('/')};
const db='biyori.v2.'+grade;
const {steps,units,paths}=curriculum(window.bank);
let storageOK=true;
function read(key,defaultValue){try{return JSON.parse(localStorage.getItem(key))??defaultValue}catch{return defaultValue}}
let state=read(db,null);
if(!state){
  state={goal:10,runs:{},stars:{},wrong:{},record:{},daily:{},scores:[],last:''};
  if(grade===2){
    for(const k of read('boki2_cbt_mistakes_v1',[])){
      const id='A'+String(k.id).replace(/^4-1-/,'4a-').replace(/^4-2-/,'4b-');
      if(byId[id])state.wrong[id]=true
    }
    state.scores=read('boki2_cbt_saved_exams_v1',[]).filter(r=>Number.isFinite(r.score)).map(r=>({date:String(r.savedAt),score:r.score,title:'旧版の模試'}));
  }
}

// 途中答案・確定済みの正誤・既存の選択肢順はID単位で維持する。
if(state.curriculum!==1){
  for(const topic of Object.keys(topics)){
    const r=state.runs[topic];
    if(!r||r.finished)continue;
    const previous=r.ids[r.i];
    r.ids=paths[topic].slice();
    for(const id of r.ids)if(byId[id].options&&!r.order[id])r.order[id]=mix(byId[id].options);
    const open=r.ids.findIndex(id=>!Object.hasOwn(r.checked,id));
    r.i=open<0?Math.max(0,r.ids.indexOf(previous)):open;
  }
  state.curriculum=1;
}
function save(){try{localStorage.setItem(db,JSON.stringify(state))}catch{storageOK=false}}
save();
const names={word:'単語問題',account:'勘定科目だけ',topics:'分野別問題',mock:'模擬試験',review:'復習問題',stats:'学習記録',home:'ホーム'};
const allList=kind=>paths[kind]||questions.filter(q=>kind==='word'?q.type==='word':kind==='account'?q.type==='journal':q.topic===kind).map(q=>q.id+(kind==='account'?'~':''));
const getQ=id=>byId[id.replace('~','')];
const only=id=>id.endsWith('~');
const marked=()=>[...new Set([...Object.keys(state.stars),...Object.keys(state.wrong)])].filter(getQ);
const button=(a,t,c='plain',attrs='')=>`<button class="${c}" type="button" data-action="${a}" ${attrs}>${t}</button>`;
const ib=(a,k,name)=>button(a,icon(k,23),'icon',`aria-label="${name}" title="${name}"`);
const bar=(v,m)=>`<span class="bar"><i style="width:${Math.min(100,100*v/Math.max(1,m))}%"></i></span>`;
const header=(t,back='home')=>`<div class="pagehead">${ib('go:'+back,'back','戻る')}<h1>${t}</h1></div>`;
const level=()=>`<span class="level">${grade}級</span>`;
let toastId;
function toast(s){$('#notice').textContent=s;clearTimeout(toastId);toastId=setTimeout(()=>$('#notice').textContent='',2400)}
function pop(title,body){
  modal.innerHTML=`<div class="pophead"><h2>${title}</h2>${ib('close','close','閉じる')}</div><div class="popbody">${body}</div>`;
  if(!modal.open)modal.showModal();
  modal.scrollTop=0;
}
const nav=()=>`<nav>${[['home','home','ホーム'],['review','star','復習'],['stats','stats','学習記録']].map(([u,k,t])=>button('go:'+u,icon(k,20)+t,screenName===u?'nav active':'nav')).join('')}</nav>`;
function shell(body){
  return `<header><div class="wrap top">${button('go:home',logo+'簿記日和'+level(),'logo')}${nav()}${ib('help','help','使い方・参考資料')}</div></header><main class="wrap">${storageOK?'':'<p class="warning">このブラウザでは記録を保存できません。</p>'}${body}</main>`;
}
const active=k=>state.runs[k]&&!state.runs[k].finished;

function titleOf(k){
  if(exams[k])return '模擬試験 '+(k==='A'?'第1回':'第2回');
  if(paths[k]&&!topics[k]){
    const step=steps[paths[k][0]],u=units[step.uid];
    return u.name+(k===u.uid?'':'・'+stages[step.level]);
  }
  return topics[k]?.name||names[k]||'解き直し'
}

function home(){
  const today=state.daily[day()]?.n||0,last=state.last;
  const menu=[
    ['word','用語の意味を4択で確認',allList('word').length+'問'],
    ['account','金額の入力なしで仕訳',allList('account').length+'問'],
    ['topics','単元ごとに基本から応用へ',Object.keys(topics).length+'分野'],
    ['mock','時間制限なし・100点満点','2回分'],
    ['review','苦手にした問題と間違えた問題',marked().length+'問']
  ];
  return `<section class="hero"><div class="heroText"><div class="eyebrow"><b></b>${grade===2?'商業簿記・工業簿記':'商業簿記'}</div><h1>日商簿記 <em>${grade}</em>級</h1>
  ${button('goal',`<span>今日の目標 ${icon('pen',14)}</span><span><strong>${today}</strong> / ${state.goal} 問</span>`,'goal')}${bar(today,state.goal)}</div>
  <img src="../study.svg" alt=""></section>
  ${active(last)?button('go:play/'+last,`<div>続きから <b>${titleOf(last)}</b></div><span>${state.runs[last].i+1} / ${state.runs[last].ids.length} ${icon('arrow')}</span>`,'resume'):''}
  ${musePanel()}
  <div class="heading"><h2>学習メニュー</h2><span>2026年度対応</span></div>
  <div class="menu">${menu.map(([key,sub,num])=>button(key==='word'||key==='account'?'start:'+key:'go:'+key,`${art(key)}<span class="copy"><b>${names[key]}</b><small>${sub}</small></span><span class="meta">${active(key)?'再開':num}</span>${icon('next',19)}`,'row '+key+'Row')).join('')}</div>`;
}

function unitsFor(k){return Object.values(units).filter(u=>u.topic===k)}
function stageSummary(ids){
  const r=levelReport(ids,state);
  return `${r.correct} / ${r.total} 問正解`
}
function panelForUnit(u){
  const reports=u.levels.map(ids=>levelReport(ids,state));
  return `<section class="panel lesson"><div class="line"><b>${u.name}</b>${button('start:'+u.uid,active(u.uid)?'続きから':'通して解く','smallbtn')}</div>
  <div class="studySteps">${reports.map((r,i)=>{
    const skey=u.uid+'_'+i;
    const missed=u.levels[i].filter(id=>state.wrong[id]);
    const title=missed.length?'要復習':r.correct===r.total?'全問正解':r.correct?'学習中':'未学習';
    return `<div class="studyStep">
    ${button('start:'+skey,`<span class="stageBadge lv${i}">${stages[i]}</span>
    <span class="stepCount">${r.correct} / ${r.total} 問正解</span><span class="stepAction">${active(skey)?'再開':title}${icon('next',15)}</span>`,'stepBtn')}
    ${r.attempts||missed.length?`<div class="stepMeta"><small>累計 正解 ${r.hits}・誤答 ${r.attempts-r.hits}${r.skipped?'　未回答 '+r.skipped:''}</small>${missed.length?button('weak:'+skey,`${missed.length}問を復習`,'link'):''}</div>`:''}
    </div>`
  }).join('')}</div><div class="advice">${guidance(reports)}</div></section>`
}
function topicsPage(){
  return header(names.topics)+`<p class="muted">単元ごとに基本から応用へ進みます。「単元と成績」から段階を選んで復習できます。</p>`+
    Object.entries(topics).map(([k,t],i)=>{
      const ids=paths[k],done=levelReport(ids,state).correct;
      const review=ids.filter(id=>state.wrong[id]).length;
      return `${(grade===2&&(i===0||i===6))?`<h3>${i?'工業簿記':'商業簿記'}</h3>`:''}
      <section class="topic panel"><div class="line"><b>${t.name}</b><span>${stageSummary(ids)}</span></div>${bar(done,ids.length)}
      <div class="line topicActions">${button('go:units/'+k,`単元と成績${review?'（復習'+review+'問）':'（'+unitsFor(k).length+'）'}`+icon('next',15),'link')}${button('start:'+k,(active(k)?'続きから':'順番に解く')+icon('next',16),'smallbtn')}</div></section>`
    }).join('')
}
function unitsPage(k){
  const t=topics[k];
  return header(t.name,'topics')+`<div class="panel lessonIntro"><b>${icon('book',18)} 考え方</b><p>${t.info}</p>
  ${button('start:'+k,(active(k)?'分野の続きから':'分野を順番に解く')+icon('arrow',18),'primary')}</div>
  <h3>単元と成績</h3><p class="muted">各段階をタップすると、その段階を練習できます。正解数は各問の直近の結果です。累計には解き直しも含みます。</p>`+
    unitsFor(k).map(panelForUnit).join('')
}
function stageTotals(){
  return `<h3>段階ごとの正答率</h3><section class="panel stageStats">
  ${stages.map((label,i)=>{
    const ids=questions.filter(q=>steps[q.id].level===i).map(q=>q.id);
    const r=levelReport(ids,state),wrong=ids.filter(id=>state.wrong[id]);
    return `<div><div class="line"><b class="stageBadge lv${i}">${label}</b><span>正解 ${r.hits}・誤答 ${r.attempts-r.hits}</span><b>${r.attempts?Math.round(r.hits*100/r.attempts)+'％':'—'}</b></div>
    ${bar(r.hits,r.attempts)}
    ${wrong.length?button('levelreview:'+i,`${label}の復習 ${wrong.length}問`+icon('next',15),'link'):''}</div>`
  }).join('')}
  <p class="muted">単語・分野別・模試・復習の記録を集計。「勘定科目だけ」と未回答は正答率に含めません。</p>
  ${button('go:topics','単元ごとに成績を見る'+icon('next',16),'outline')}</section>`
}
function learningKey(k){return paths[k]?byId[paths[k][0]].topic:null}
function stepTrail(id){
  const step=steps[getQ(id).id];
  if(!step||exams[key]||only(id)||key==='word')return '';
  const u=units[step.uid];
  return `<div class="trail"><strong>${u.name}</strong><div>${u.levels.map((list,i)=>`<span ${i===step.level?`class="stageBadge lv${i}" aria-current="step"`:''}>${stages[i]}</span>`).join(icon('next',13))}</div></div>`
}
function runReport(){
  if(!learningKey(key))return '';
  const seen=[...new Set(run.ids.map(id=>steps[id].uid))];
  return `<h3>段階別の振り返り</h3>${seen.map(uid=>{
    const u=units[uid];
    return `<div class="panel recap"><b>${u.name}</b>
      ${u.levels.map((items,i)=>{
        const ids=items.filter(id=>run.ids.includes(id));
        if(!ids.length)return '';
        const missed=ids.filter(id=>!run.checked[id]);
        const skipped=ids.filter(id=>run.checked[id]===null).length;
        return `<div class="recaprow"><b class="stageBadge lv${i}">${stages[i]}</b><span>正解 ${ids.length-missed.length} / ${ids.length}${skipped?' ・ 未回答 '+skipped:''}</span>${missed.length?button('retryStep:'+uid+'_'+i,'復習','link'):icon('check',18)}</div>`
      }).join('')}
      <p class="advice">${guidance(u.levels.map(ids=>levelReport(ids,state)))}</p></div>`
  }).join('')}${button('go:units/'+learningKey(key),'単元と成績に戻る','outline')}`
}

function mockPage(){
  return header(names.mock)+`<div class="panel prose"><h2>時間制限なしで、本番形式に挑戦</h2><p>各問で答えを確認するか、確認せずに次へ進み、まとめて採点できます。確認済みの答案はその回の得点として確定します。</p><p>100点満点、合格の目安は70点。小問の配点はこのアプリ独自のものです。</p></div>`+
  Object.entries(exams).map(([k,qs],i)=>{
    const parts=Object.entries(examScore(qs,{}).parts);
    const labels=grade===2?['商業簿記の仕訳',i?'有価証券':'連結会計',i?'決算・税効果':'財務諸表','工業簿記の仕訳・総合原価計算',i?'標準原価計算':'CVP分析']:['仕訳',i?'商品有高帳・伝票':'利息・固定資産台帳','決算整理・財務諸表'];
    return `<section class="panel test"><div class="line"><h2>第${i+1}回</h2><span>大問${parts.length}題・小問${qs.length}問</span></div>
    ${parts.map(([n,p],j)=>`<div class="line"><span>第${n}問　${labels[j]}</span><b>${p.max}点</b></div>`).join('')}
    ${button('start:'+k,(active(k)?'続きから解く':'模試を始める')+icon('arrow'),'primary')}
    ${state.runs[k]?.finished?button('go:result/'+k,'前回の答案を見る','textbtn'):active(k)?button('reset:'+k,'最初からやり直す','textbtn'):''}</section>`
  }).join('')
}

let reviewFilter='all',reviewLevel='all';
function reviewIds(type=reviewFilter,stage=reviewLevel){
  return marked().filter(id=>(type==='all'||state[type][id])&&(stage==='all'||steps[getQ(id).id].level===Number(stage)))
}

function reviewPage(){
  const list=reviewIds();
  return header(names.review)+`<p class="muted">間違えた問題は正解すると一覧から外れます。自分で付けた★は外すまで残ります。</p>
  <div class="filters">${[['all','すべて'],['stars','★ 苦手'],['wrong','間違い']].map(([k,v])=>button('filter:'+k,v+' '+reviewIds(k).length,reviewFilter===k?'chosen':'')).join('')}</div>
  <div class="filters levels" aria-label="段階で絞り込み">${['全段階',...stages].map((label,i)=>{
    const lv=i?String(i-1):'all';
    return button('stageFilter:'+lv,label+' '+reviewIds(reviewFilter,lv).length,lv===reviewLevel?'chosen':'')
  }).join('')}</div>
  ${list.length?button('review:'+reviewFilter,`${list.length}問を復習する`+icon('arrow'),'primary')+`<div class="spaced">${list.map(id=>questionRow(id,'one:'+id)).join('')}</div>`:`<div class="empty">${art('review')}<h2>復習する問題はありません</h2><p>${marked().length?'絞り込み条件を変更してください。':'問題の「☆ 苦手」を押すとここに残せます。'}</p>${button('go:home','学習メニューへ','outline')}</div>`}`
}
function qText(q){return (q.caseId?cases[q.caseId].title+' ・ ':'')+q.text}
function questionRow(id,action,status){
  const q=getQ(id);
  return button(action,`<div class="copy"><small>${stages[steps[q.id].level]} ・ ${units[steps[q.id].uid].name}${only(id)?' ・ 科目のみ':''} ${state.stars[id]?' ★':''}</small><span class="excerpt">${qText(q)}</span></div>${status??''}${icon('next',17)}`,'qrow panel')
}
function musePanel(){return `<section class="panel musePanel"><div class="line"><b>Muse連携・学習記録</b><span id="museBadge">未連携</span></div><p class="muted">最初だけ連携キーを設定。以後は「更新」で最新の学習記録を表示。</p><div class="filters"><button type="button" id="museRefresh" class="smallbtn">更新</button><button type="button" id="museSettings" class="smallbtn">連携設定</button></div></section>`}
function statsPage(){
  const all=Object.values(state.record),n=all.reduce((s,r)=>s+r.n,0),hits=all.reduce((s,r)=>s+r.hits,0);
  return header(names.stats)+musePanel()+`<div class="panel line totals">${[[state.daily[day()]?.n||0,'今日の解答'],[n,'累計解答'],[n?Math.round(hits/n*100)+'％':'—','正答率']].map(([v,t])=>`<div><small>${t}</small><b>${v}</b></div>`).join('')}</div>
  ${stageTotals()}<h3>模試の記録</h3><div class="panel">${state.scores.length?state.scores.slice(0,20).map(s=>`<div class="line"><span>${esc(s.date)}　${esc(s.title)}</span><b>${s.score}点</b></div>`).join(''):'<p>模試を採点すると得点が残ります。</p>'}</div>
  <h3>分野ごとの正答率</h3><div class="panel">${Object.entries(topics).map(([k,t])=>{
    let cnt=0,ok=0;
    for(let [id,r] of Object.entries(state.record))if(getQ(id)?.topic===k){cnt+=r.n;ok+=r.hits}
    return `<div class="line"><span>${t.name}</span><b>${cnt?Math.round(ok/cnt*100)+'％':'—'}</b></div>${bar(ok,cnt)}`
  }).join('')}</div><p class="muted">正答率は繰り返し解いた回数を含みます。模試で未回答のまま提出した問題は、得点では0点、学習記録では回数に含めません。</p>`
}

function mix(a){
  a=a.slice();
  for(let j=a.length-1;j>0;j--){let t=Math.floor(Math.random()*(j+1));[a[j],a[t]]=[a[t],a[j]]}
  return a;
}
function begin(k,ids){
  if(!ids.length)return;
  const order={};
  for(const id of ids)if(getQ(id).options)order[id]=mix(getQ(id).options);
  state.runs[k]={ids,order,i:0,drafts:{},checked:{},finished:false};
  state.last=k;save();go('play/'+k)
}
function start(k){
  if(active(k)){state.last=k;save();go('play/'+k);return}
  let ids=exams[k]?.map(q=>q.id);
  if(!ids){
    ids=allList(k);
    if(k==='word'||k==='account'){
      ids=mix(ids).sort((a,b)=>(state.record[a]?.n||0)-(state.record[b]?.n||0)).slice(0,10)
    }
  }
  begin(k,ids)
}
const go=target=>{if(modal.open)modal.close(); if(location.hash==='#'+target)render();else location.hash=target};
let screenName='',key='',run;
function render(){
  queueMicrotask(()=>window.museSync?.paint());
  if(modal.open)modal.close();
  [screenName,key]=(location.hash.slice(1)||'home').split('/');
  run=Object.hasOwn(state.runs,key)?state.runs[key]:null;
  const views={home,review:reviewPage,topics:topicsPage,stats:statsPage,mock:mockPage};
  if(screenName==='units'&&Object.hasOwn(topics,key))app.innerHTML=shell(unitsPage(key));
  else if(Object.hasOwn(views,screenName))app.innerHTML=shell(views[screenName]());
  else if(run&&screenName==='play')app.innerHTML=play();
  else if(run?.finished&&screenName==='result')app.innerHTML=shell(resultPage());
  else {history.replaceState(null,'',location.pathname+'#home');return render()}
  window.scrollTo(0,0);
}
function materials(q){
  const c=cases[q.caseId];
  if(!c)return '';
  const table=c.table?`<details class="balance"><summary>決算整理前残高試算表（円）</summary><table><thead><tr><th>科目</th><th>借方</th><th>貸方</th></tr></thead><tbody>${Object.entries(c.table).map(([t,v])=>`<tr><th>${t}</th><td>${v>0?fmt(v):''}</td><td>${v<0?fmt(-v):''}</td></tr>`).join('')}</tbody></table></details>`:'';
  return `<section class="paper"><h3>${icon('book',18)} ${c.title}</h3>${table}<ol>${c.notes.map(t=>`<li>${t}</li>`).join('')}</ol></section>`
}
const current=()=>run.ids[run.i];
const drcr={debit:'借方',credit:'貸方'};
function form(q,id,d,locked){
  const dis=locked?'disabled':'';
  function input(name,aria,unit){
    return `<div class="amount"><input data-field="${name}" aria-label="${aria}" inputmode="numeric" enterkeyhint="done" maxlength="32" autocomplete="off" placeholder="金額" value="${esc(d[name])}" ${dis}><span>${unit}</span>${locked?'':button('paste:'+name,'貼る','pasteBtn',`aria-label="${aria}に貼る"`)}</div>`
  }
  if(q.type==='journal'){
    return `<div class="journal ${only(id)?'simple':q.options.some(o=>o.length>=9)?'long':''}">${Object.entries(drcr).map(([side,label])=>{
      return `<div><h3>${label}</h3>${q[side].map((_,i)=>{
        const f=side+i;
        return `<div class="entry"><select aria-label="${label}${i+1} 科目" data-field="${f}" ${dis}><option value="">科目を選択</option>${run.order[id].map(o=>`<option ${o===d[f]?'selected':''}>${o}</option>`).join('')}</select>${only(id)?'':input(f+'n',label+(i+1)+' 金額','円')}</div>`
      }).join('')}</div>`
    }).join('')}</div>`
  }
  if(q.type==='number')return input('v','解答（'+q.unit+'）',q.unit).replace('placeholder="金額"','placeholder="数字を入力"');
  return `<div class="choices">${run.order[id].map((v,i)=>button('choose:'+i,`<span>${'アイウエ'[i]}</span>${v}`,'choice'+(v===d.v?' picked':'')+(locked&&v===q.answer?' right':''),`${dis} aria-pressed="${v===d.v}"`)).join('')}</div>`;
}
function solution(q,id,ok){
  const ans=q.type==='journal'?`<div class="answerGrid">${Object.entries(drcr).map(([s,label])=>`<div><small>${label}</small>${q[s].map(([n,v])=>`<div>${n}${only(id)?'':` <strong>${fmt(v)}円</strong>`}</div>`).join('')}</div>`).join('')}</div>`:`<b>${q.type==='number'?fmt(q.answer)+q.unit:q.answer}</b>`;
  return `<section id="feedback" tabindex="-1" class="feedback ${ok?'good':'bad'}"><h2>${icon(ok?'check':'close',22)}${ok?'正解！':ok===null?'未回答':'不正解'}</h2><div class="solution"><small>正しい答え</small>${ans}</div><h3>解き方と理由</h3><p>${q.why}</p><details><summary>${topics[q.topic].name}の考え方</summary><p>${topics[q.topic].info}</p></details>${!ok?'<small>復習問題に追加しました。正解すると間違い一覧から外れます。</small>':''}</section>`
}
function flag(id){
  const mark=!!state.stars[id];return button('flag',icon('star',18,mark?'#f4b32b':'none')+(mark?'苦手に追加済み':'苦手'),'flag'+(mark?' marked':''),`aria-pressed="${mark}"`)
}
function play(){
  const id=current(),q=getQ(id),d=run.drafts[id]||{},checked=Object.hasOwn(run.checked,id),test=!!exams[key];
  const group=test?'第'+id[1]+'問'+(id[2]==='a'?' (1)':id[2]==='b'?' (2)':'')+' ・ '+q.points+'点':topics[q.topic].name;
  const bottom=run.i+1===run.ids.length;
  const type=only(id)?'借方・貸方の科目だけを選択':q.type==='journal'?'科目と金額を入力':q.type==='number'?'数字で解答':'1つ選択';
  return `<header class="playhead"><div class="work top">${ib('leave','back','学習を中断')}<div class="qname">${titleOf(key)}<small>${run.i+1} / ${run.ids.length} 問</small></div>${ib('calc','calc','電卓とメモ')}${ib('index','list','問題一覧')}</div>${bar(run.i+1,run.ids.length)}</header>
  <main class="work playing">
  <div class="line questiontop"><b>${group}</b>${flag(id)}</div>
  ${stepTrail(id)}${materials(q)}
  <section class="panel task"><div class="tag">Q${String(run.i+1).padStart(2,'0')} <span>${type}</span></div><h1>${q.text}</h1>
  ${!checked&&!only(id)&&['number','journal'].includes(q.type)?button('calc',icon('calc',17)+'<span>電卓</span><span class="lastvalue">'+(state.lastResult?'貼る値　'+(state.lastResult.approx?'≈ ':'')+esc(state.lastResult.value):'電卓の「＝」で貼る値を更新')+'</span>','valueTip'):''}
  ${form(q,id,d,checked)}
  ${q.type==='journal'?'<small class="hint">'+(grade===3?'商品売買は三分法。':'')+'消費税は指示がある場合のみ考慮。</small>':''}
  </section>
  ${checked?solution(q,id,run.checked[id]):''}
  <div class="controls">
  ${checked?'':button('check','答えを確認'+icon('check',19),'primary')}
  <div class="pager">${button('prev',icon('back',18)+'前へ','outline',run.i===0?'disabled':'')}
  ${button(bottom?'finish':'next',(bottom?(run.finished?'結果に戻る':'採点して終了'):checked?'次の問題へ':'次へ')+icon('next',18),checked?'primary':'outline')}</div>
  ${!checked?button('giveup','分からないので解説を見る','textbtn'):''}
  ${!bottom?button('finish',run.finished?'結果一覧に戻る':'ここまでで採点する','textbtn'):''}</div></main>`;
}
function checkOne(k,id){
  const r=state.runs[k];
  if(Object.hasOwn(r.checked,id))return;
  const q=getQ(id),d=r.drafts[id]||{},o=only(id);
  const ok=ready(q,d,o)?matches(q,d,o):null;
  r.checked[id]=ok;
  window.museSync?.enqueue({kind:'attempt',qid:id,ok,date:day()});
  if(ok)delete state.wrong[id];else state.wrong[id]=ok===null?'skipped':true;
  if(ok===null)return;
  const rec=state.record[id]??={n:0,hits:0};
  rec.n++;rec.hits+=+ok;rec.ok=ok;
  const today=state.daily[day()]??={n:0};today.n++;
}
function move(i){
  if(i<0||i>=run.ids.length)return;
  run.i=i;if(!run.finished)state.last=key;save();render()
}
function complete(){
  for(let id of run.ids)checkOne(key,id);
  run.finished=true;
  if(state.last===key)state.last=Object.keys(state.runs).reverse().find(k=>active(k)&&state.runs[k].ids.some(id=>!Object.hasOwn(state.runs[k].checked,id)))||'';
  if(exams[key]){
    const {score}=examScore(exams[key],run.drafts);
    state.scores.unshift({date:day(),title:titleOf(key),score});
    window.museSync?.enqueue({kind:'score',date:day(),title:titleOf(key),score});
  }
  save();go('result/'+key)
}
function finish(){
  if(run.finished)return go('result/'+key);
  const missing=run.ids.filter(id=>!ready(getQ(id),run.drafts[id]||{},only(id)));
  pop('採点して終了しますか？',`<p>${missing.length?`未回答または入力途中の問題が${missing.length}問あります。これらは0点になり、復習問題に入ります。`:'すべての問題に解答済みです。採点後も各問の解説を読み返せます。'}</p>
  ${button('submit','採点して終了','primary')}${missing.length?button('jump:'+run.ids.indexOf(missing[0]),'未回答の問題へ','textbtn'):button('close','解答に戻る','textbtn')}`)
}
function status(id){
  const v=run.checked[id],partial=run.drafts[id]||{};
  return `<span class="status ${v===true?'hit':v===false?'miss':''}">${v===true?'正解':v===false?'不正解':v===null?'未回答':ready(getQ(id),partial,only(id))?'入力済み':'未回答'}</span>`
}
function resultPage(){
  const test=!!exams[key],n=run.ids.length,c=Object.values(run.checked).filter(Boolean).length;
  const {score,parts}=test?examScore(exams[key],run.drafts):{score:c,parts:{}};
  const passed=test?score>=70:c===n;
  return header(titleOf(key)+'の結果')+`<section class="panel score">
  <b>${test?(passed?'合格ライン達成！':'合格ラインまであと'+(70-score)+'点'):(passed?'全問正解！':'おつかれさまでした')}</b>
  <div><strong>${score}</strong> / ${test?'100点':n+'問正解'}</div>
  ${Object.entries(parts).map(([t,v])=>`<div class="line">第${t}問 ${bar(v.got,v.max)} <b>${v.got} / ${v.max}点</b></div>`).join('')}
  ${c<n?button('retry','間違い・未回答を解き直す（'+(n-c)+'問）','primary'):''}
  ${button('again','同じ問題でもう一度','outline')}${button('go:home','ホームへ','textbtn')}</section>${runReport()}<h3>答案と解説</h3>
  ${run.ids.map((id,i)=>questionRow(id,'jump:'+i,status(id))).join('')}`
}
function showIndex(){
  pop('問題一覧',`<p class="muted">番号を押すとその問題に移動します。</p>`+run.ids.map((id,i)=>button('jump:'+i,`<span>${i+1}. ${exams[key]?'第'+id[1]+'問 ・ ':learningKey(key)?stages[steps[id].level]+' ・ ':''}${qText(getQ(id))}</span>${status(id)}`,'indexrow'+(run.i===i?' here':''))).join('')+button('finish',run.finished?'結果へ戻る':'採点して終了','primary'))
}
function help(){
  pop('使い方・参考資料',`<article class="prose"><h3>ホーム画面に追加</h3>
  <p>iPhoneではSafariの共有メニュー、AndroidではChromeのメニューから「ホーム画面に追加」を選びます。各級を別々に追加できます。</p>
  <h3>学習と記録</h3><p>単語と科目は解答回数が少ない順に最大10問。分野別では単元ごとに基本、応用、必要に応じて発展へ進みます。「単元と成績」で段階を選ぶと、その段階だけ練習できます。「答えを確認」で答案が確定します。未回答でも先に進めます。</p><p>★は手動で外すまで残り、間違いは同じ形式で正解すると外れます。科目だけの練習と金額を含む仕訳は別に記録します。復習一覧は段階で絞り込めます。</p><h3>電卓とメモ</h3><p>全角・半角に対応。式は入力順に計算し、括弧の中を優先します。「＝」で直近の結果が更新され、各数値欄の「貼る」で入力できます。「コピー」は端末のクリップボード用です。コピーが許可されなくても「貼る」は使えます。</p>
  <p>記録はこの端末のブラウザまたは追加したアプリ内のみ。同期はありません。閲覧データを削除すると消えます。初回はオンラインで開いてください。</p>
  <h3>出題の基準</h3><p>2022〜2026年度の出題区分に基づく自作教材です。2027年4月からの改定は未反映です。公式試験の採点結果を保証するものではありません。</p>
  ${[['出題区分表・勘定科目表','https://www.kentei.ne.jp/bookkeeping/exam-list'],['日本商工会議所のサンプル問題','https://www.kentei.ne.jp/bookkeeping/sample/'+(grade===2?'sample-two':'sample_3')],['ネットスクール 第174回対策模試','https://www.net-school.co.jp/event/nis/yosou/174_mogi/']].map(([n,url])=>`<a target="_blank" rel="noopener noreferrer" href="${url}">${n} ↗</a>`).join('')}
  <a href="../${grade===2?3:2}/">簿記${grade===2?3:2}級を開く ↗</a></article>`)
}


let calc;
const prettyFormula=s=>String(s).replaceAll('*','×').replaceAll('/','÷').replaceAll('-','−');
function calculator(){
  // 旧版で入力中だった数値・演算子を残す。
  const old=run.calc;
  const previous=old&&old.v!=='エラー'?(old.op?old.left+old.op+(old.fresh?'':old.v):old.v):'';
  calc=run.pad??={expr:previous,result:null};
  pop('電卓とメモ',`<div class="calcbox"><div class="calcintro">入力順に計算 ・ 全角もOK</div>
    <input id="formula" aria-label="計算式" maxlength="180" inputmode="text" autocomplete="off" enterkeyhint="done" placeholder="式を入力、または下のキーで計算" value="${esc(calc.expr)}">
    <div class="answerline"><output aria-live="polite" class="display"></output>${button('copy','コピー','copyresult')}</div>
    <span class="copymsg" role="status"></span></div>
    <div class="keys">${['AC','⌫','％','÷','7','8','9','×','4','5','6','−','1','2','3','＋','0','00','.','＝'].map(k=>button('key:'+k,k,k==='＝'?'equal':/[0-9.]/.test(k)?'':'fn')).join('')}</div>
    <textarea id="memo" maxlength="2000" rows="2" placeholder="この演習のメモ" aria-label="メモ">${esc(run.memo)}</textarea>${button('close','問題に戻る','outline')}`);
  paintCalc();
}
function paintCalc(error=''){
  const t=$('#formula');
  if(t.value!==calc.expr){t.value=calc.expr;t.scrollLeft=t.scrollWidth}
  const r=calc.result;
  $('.display').textContent=error||(r?(r.approx?'≈ ':'')+r.value:'—');
  $('.display').classList.toggle('calcerror',!!error);
  $('.copyresult').disabled=!r;
  $('.copymsg').textContent=r?(r.approx?'小数第12位まで表示':'解答欄の「貼る」で入力できます'):'';
}
function calcKey(k){
  let error='';
  let expr=cleanFormula(calc.expr);
  if(k==='＝'){
    try{
      const answer=calculate(expr);
      calc.expr=prettyFormula(expr.replace(/=$/,''));
      calc.result=answer;
      state.lastResult=answer;
      updatePasteTip();
    }catch(e){error=e.message;calc.result=null}
  }else{
    if(k==='AC')expr='';
    else if(k==='⌫')expr=expr.slice(0,-1);
    else{
      const c=cleanFormula(k);
      if(calc.result)expr=/^[\d.]/.test(c)?'':calc.result.value;
      if(/[+\-*/]$/.test(expr)&&/^[+*/-]$/.test(c))expr=expr.slice(0,-1);
      if(c==='.'&&expr.split(/[+*/-]/).pop().includes('.'))return;
      if(expr.length+c.length>180)return;
      expr+=c;
    }
    calc.expr=prettyFormula(expr);calc.result=null
  }
  paintCalc(error);save()
}
function formulaInput(t){
  calc.expr=t.value;
  calc.result=null;
  if(cleanFormula(t.value).endsWith('=')){calcKey('＝');return}
  paintCalc();save()
}
async function copyResult(){
  if(!calc.result)return;
  const output=$('.copymsg'), result=calc.result;
  const value=result.value;
  // 別の演習から戻ったときも、コピーした値と「貼る」の値を揃える。
  state.lastResult=result;updatePasteTip();save();
  let copied=false;
  try{
    if(!navigator.clipboard?.writeText)throw Error();
    await navigator.clipboard.writeText(value);
    copied=true
  }catch{
    // ダイアログの外は操作できないので、代替の選択欄は内側に置く。
    if(!modal.open||!output.isConnected||result!==calc.result)return;
    const tmp=document.createElement('textarea');
    tmp.value=value;tmp.setAttribute('readonly','');tmp.style.cssText='position:fixed;left:0;top:0;opacity:0';
    modal.append(tmp);
    try{tmp.select();tmp.setSelectionRange(0,value.length);copied=document.execCommand('copy')}catch{}
    tmp.remove()
  }
  if(output.isConnected&&result===calc.result)
    output.textContent=copied?'コピーしました':'端末へのコピー不可。アプリ内の「貼る」は使えます。';
}
function pasteResult(el){
  const input=el.parentElement.querySelector('input');
  if(!input||input.disabled||Object.hasOwn(run.checked,current()))return;
  const r=state.lastResult;
  if(!r){toast('先に電卓の「＝」で計算してください');return}
  input.value=r.value;
  input.dispatchEvent(new Event('input',{bubbles:true}));
  toast(r.approx||!Number.isSafeInteger(numeric(r.value))?'貼り付けました。解答は0以上の整数で入力してください':`${input.value} を貼り付けました`)
}
function updatePasteTip(){
  const el=$('.lastvalue');
  if(el)el.textContent=state.lastResult?'貼る値　'+(state.lastResult.approx?'≈ ':'')+state.lastResult.value:'電卓の「＝」で貼る値を更新';
}
document.addEventListener('keydown',e=>{
  if(e.isComposing||!modal.open||!$('#formula')||e.target.id==='memo'||e.altKey||e.ctrlKey||e.metaKey)return;
  const k=cleanFormula(e.key);
  if(k==='='||e.key==='Enter'&&e.target.id==='formula'){e.preventDefault();calcKey('＝');return}
  if(e.target.id!=='formula'&&(/^[\d.+*/%-]$/.test(k)||k==='Backspace')){
    e.preventDefault();calcKey(k==='Backspace'?'⌫':k)
  }
});
document.addEventListener('compositionend',e=>{
  if(e.target.id==='formula')formulaInput(e.target);
  else if(e.target.dataset.field)e.target.dispatchEvent(new Event('input',{bubbles:true}))
});

document.addEventListener('input',e=>{
  const t=e.target;
  if(t.id==='formula'){if(!e.isComposing)formulaInput(t);return}
  if(t.id==='memo'){run.memo=t.value;save();return}
  const field=t.dataset.field;
  if(!field||!run||t.disabled)return;
  if(t.tagName==='INPUT'&&!e.isComposing){
    const v=t.value.normalize('NFKC').trim();
    if(/^[\d,]+$/.test(v)&&v.replaceAll(',','').length<=15&&v.replaceAll(',','').length){
      const after=t.value.slice(t.selectionStart).replace(/[^0-9０-９]/g,'').length;
      t.value=fmt(v.replaceAll(',',''));
      let pos=t.value.length,count=after;
      while(pos>0&&count>0){if(t.value[--pos]!==',')count--}
      t.setSelectionRange(pos,pos);
    }
  }
  (run.drafts[current()]??={})[field]=t.value; save();
});
document.addEventListener('change',e=>{
  if(e.target.matches('select[data-field]')){(run.drafts[current()]??={})[e.target.dataset.field]=e.target.value;save()}
});
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-action]');if(!el||el.disabled)return;
  const [action,x]=el.dataset.action.split(':');
  switch(action){
    case 'go':go(x);break;
    case 'close':modal.close();break;
    case 'start':start(x);break;
    case 'goal':pop('今日の目標',`<p>毎日解きたい問題数を選んでください。</p><div class="filters">${[5,10,15,20,30].map(v=>button('goalset:'+v,v+'問',state.goal===v?'chosen':'')).join('')}</div>`);break;
    case 'goalset':state.goal=+x;save();render();break;
    case 'help':help();break;
    case 'calc':calculator();break;
    case 'key':calcKey(x);break;
    case 'copy':copyResult();break;
    case 'paste':pasteResult(el);break;
    case 'levelreview':reviewFilter='wrong';reviewLevel=x;go('review');break;
    case 'stageFilter':reviewLevel=x;render();break;
    case 'weak':begin('retry',paths[x].filter(id=>state.wrong[id]));break;
    case 'retryStep':begin('retry',paths[x].filter(id=>run.ids.includes(id)&&!run.checked[id]));break;
    case 'filter':reviewFilter=x;render();break;
    case 'review':begin('review',reviewIds());break;
    case 'one':begin('one',[x]);break;
    case 'reset':pop('この回の途中答案を消しますか？',`<p>すでに採点した問題の学習記録は残ります。</p>${button('new:'+x,'最初からやり直す','primary')}${button('close','キャンセル','textbtn')}`);break;
    case 'new':begin(x,exams[x].map(q=>q.id));break;
    case 'leave':go(run.finished?'result/'+key:exams[key]?'mock':topics[key]?'topics':learningKey(key)?'units/'+learningKey(key):['review','one'].includes(key)?'review':'home');break;
    case 'flag':{
      const id=current();
      if(state.stars[id])delete state.stars[id];else state.stars[id]=true;
      window.museSync?.enqueue({kind:'star',qid:id,on:!!state.stars[id]});
      save();el.outerHTML=flag(id);toast(state.stars[id]?'苦手に追加しました':'苦手から外しました');break
    }
    case 'choose':{
      const id=current();run.drafts[id]={v:run.order[id][+x]};save();
      document.querySelectorAll('.choice').forEach((c,i)=>{c.classList.toggle('picked',i===+x);c.setAttribute('aria-pressed',String(i===+x))});break
    }
    case 'giveup':
      pop('答えと解説を見ますか？','<p>この問題は未回答のまま0点で確定し、復習問題に入ります。</p>'+button('reveal','答えと解説を見る','primary')+button('close','解答に戻る','textbtn'));break;
    case 'reveal':
      modal.close();run.drafts[current()]={};checkOne(key,current());save();app.innerHTML=play();$('#feedback').scrollIntoView({block:'start'});break;
    case 'check':{
      const id=current(),q=getQ(id),d=run.drafts[id]||{};
      if(!ready(q,d,only(id)))return toast(q.type==='journal'?'すべての科目'+(only(id)?'':'と金額')+'を入力してください':q.type==='number'?'整数を入力してください':'選択肢を選んでください');
      checkOne(key,id);save();app.innerHTML=play();$('#feedback').focus({preventScroll:true});$('#feedback').scrollIntoView({block:'start'});break
    }
    case 'prev':move(run.i-1);break;
    case 'next':move(run.i+1);break;
    case 'index':showIndex();break;
    case 'jump':run.i=+x;save();go('play/'+key);break;
    case 'finish':finish();break;
    case 'submit':if(!run.finished)complete();break;
    case 'retry':begin('retry',run.ids.filter(id=>!run.checked[id]));break;
    case 'again':begin(key,[...run.ids]);break;
  }
});
window.addEventListener('hashchange',render);
window.addEventListener('pageshow',e=>{if(e.persisted){state=read(db,state);render()}});
window.addEventListener('storage',e=>{if(e.key===db&&e.newValue){state=read(db,state);render()}});
if('scrollRestoration' in history)history.scrollRestoration='manual';
render();
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>toast('オフライン用の保存ができませんでした'));
