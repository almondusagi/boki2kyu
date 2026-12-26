'use strict';
// 固定問題。仕訳の出題形式だけを切り替え、正解・解説は共通に保つ。
function makeBank(grade,build){
  const questions=[], topics={}, cases={}, exams={A:[],B:[]};
  const clean=s=>s.trim().split('\n').map(x=>x.trim().split('|'));
  function add(q){
    if(!topics[q.topic]||!q.why||questions.some(t=>t.id===q.id)) throw Error(q.id);
    questions.push(q);
    if(/^[AB]/.test(q.id)) exams[q.id[0]].push(q);
  }
  function topic(id,name,info){topics[id]={name,info}}
  function words(topic,s){
    clean(s).forEach(([text,choices,why],i)=>{
      const options=choices.split(' ');
      add({topic,id:'w'+topic+i,type:'word',text,options,answer:options[0],why});
    })
  }
  function entries(s){
    function side(v){return v.split(' ').map(t=>{const [name,value]=t.split(':');return [name,+value]})}
    clean(s).forEach(([id,topic,text,dr,cr,others,why])=>{
      const debit=side(dr),credit=side(cr);
      const options=debit.concat(credit).map(t=>t[0]).concat(others.split(' '));
      add({id,topic,text,debit,credit,options,why,type:'journal',points:grade===2?4:3});
    })
  }
  function group(prefix,topic,title,notes,s,table){
    cases[prefix]={title,notes:notes.trim().split('\n'),table};
    clean(s).forEach(([text,key,why,unit='円'],i)=>{
      const options=key.includes(' ')?key.split(' '):null;
      add({id:prefix+'-'+(i+1),topic,caseId:prefix,type:options?'choice':'number',text,options,answer:options?options[0]:+key,why,unit,points:grade===2?4:prefix[1]==='2'?2:5});
    })
  }
  function numbers(s){clean(s).forEach(([id,topic,text,n,why,unit='円'])=>add({id,topic,text,answer:+n,why,unit,type:'number'}))}
  build({topic,words,entries,group,numbers});
  // 仕訳と計算は別ブロックで執筆するため、模試では大問順に並べ直す。
  for(const set of Object.values(exams))set.sort((a,b)=>a.id.localeCompare(b.id,'en',{numeric:true}));
  return {grade,questions,topics,cases,exams,byId:Object.fromEntries(questions.map(q=>[q.id,q]))}
}
function numeric(v){
  const s=String(v??'').normalize('NFKC').trim();
  return /^(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(s)?Number(s.replaceAll(',','')):NaN;
}
function ready(q,d,only){
  if(q.type!=='journal') return q.type==='number'?Number.isSafeInteger(numeric(d.v)):!!d.v;
  return ['debit','credit'].every(side=>q[side].every((_,i)=>d[side+i]&&(only||numeric(d[side+i+'n'])>0)));
}
function matches(q,d,only){
  if(!ready(q,d,only)) return false;
  if(q.type==='number')return q.answer===numeric(d.v);
  if(q.type!=='journal')return q.answer===d.v;
  return ['debit','credit'].every(side=>{
    const wanted=q[side].map(([n,v])=>n+(only?'':':'+v));
    const got=q[side].map((_,i)=>d[side+i]+(only?'':':'+numeric(d[side+i+'n'])));
    return JSON.stringify(wanted.sort())===JSON.stringify(got.sort());
  })
}
function examScore(list,answers){
  const parts={};let score=0;
  list.forEach(q=>{
    const p=parts[q.id[1]]??={got:0,max:0};
    p.max+=q.points;
    if(matches(q,answers[q.id]||{},false)){p.got+=q.points;score+=q.points}
  });
  return {parts,score}
}

// 各行は 分野 | 単元 | 基本 | 応用 | 発展（任意）。問題のIDは模試・既存記録と共通。
const plans={
  2:`
sales|サービスの契約と履行|wsales0|A1-1|p06
sales|契約資産と売掛金・返金負債|wsales1|p17 n13|B1-1
sales|商品の費用と棚卸し|wsales2 p16|n14|n01
money|売買目的株式の原価と評価|wmoney0|p15 B2-1|B2-2 B2-3 B2-4
money|満期保有目的債券とその他有価証券|wmoney1|B2-5 n15|A1-4
money|外貨の換算と予約|n23|p07|A1-2
money|銀行勘定の調整|wmoney2|p08|n03
assets|資産にする支出と当期の費用|wassets0 wassets1|n16 p10
assets|償却方法と帳簿価額|wassets2|n02 p09
assets|リース・割賦と利息|n17|B1-2 n18|A1-3
tax|課税所得と納付額|wtax2|n19|A1-5
tax|一時差異と税金の調整|wtax0 wtax1|B1-5 p01|n05 p02
closing|株式の発行|wclosing1|B1-3
closing|引当金の設定と使用|wclosing2|p11 p12
closing|決算整理と利益の計算|wclosing0 n12|A3-4 A3-1|A3-2 A3-3 A3-5
closing|決算と税効果|B3-1|B3-2 B3-3|B3-4 B3-5
joint|のれんの計上と償却|wjoint2|A2-1|A2-2
joint|グループ内部の取引|n04|p03 p04
joint|非支配株主と未実現利益|wjoint0 wjoint1|n21 A2-3|A2-4 A2-5
joint|本店と支店の記帳|p05|B1-4
plant|材料・賃金の分類|wplant1 n20|B4a-1 A4a-1 B4a-2
plant|間接費の配賦と差異|wplant2|p14 A4a-2|A4a-3
plant|個別原価と製品への振替|wplant0 p13|B4a-3|n06
process|完成品換算量と平均法|wprocess0 wprocess1|B4b-1 B4b-2|B4b-3 B4b-4
process|先入先出法と正常仕損|wprocess2|n11 A4b-1 A4b-2|A4b-3 A4b-4
std|材料の価格差異と数量差異|wstd0 wstd2|B5-1 B5-2|B5-3
std|賃率と作業時間の差異|wstd1|n07 n08
cvp|損益分岐点と目標利益|wcvp1|A5-1 A5-2|A5-3
cvp|安全余裕率|wcvp2|n09
cvp|貢献利益と固定費の扱い|wcvp0|n22|n10`,
  3:`
base|借方・貸方と残高|wbase0|n07 n02 n01|p01
base|主要簿と補助簿|wbase1 wbase2|wbase3 B2b-5
base|伝票と掛け代金|B2b-1|B2b-2 B2b-3|B2b-4
cash|小切手と当座預金|wcash0 B1-1 wcash1|A1-3 B1-6|n08
cash|現金過不足の精算|wcash2|A1-9|n04
cash|小口現金の管理|wcash3|n09|p02
trade|掛け売買と返品|wtrade0 wtrade1|B1-3 p04|A1-1
trade|受払代金の内訳|n10|A1-2 B1-2|B1-4
trade|商品有高帳と払出原価|wtrade2 wtrade3|n03 B2a-1 B2a-2|B2a-3 B2a-4 B2a-5
debt|商品代金の前払い・前受け|wdebt1|A1-4|p09
debt|債権と手形・電子記録|wdebt0 wdebt3|B1-5 A1-5
debt|仮払いと仮受けの精算|wdebt2 B1-7|A1-10 p07
debt|貸付金と利息の記帳|n13 A2a-1|A2a-2 A1-12|A2a-3 A2a-4 A2a-5
asset|固定資産の取得と修理|wasset0 wasset3|A1-6 p06 A2b-1
asset|償却から売却まで|wasset1 wasset2|n15 A2b-2 A1-14 A2b-3|A2b-4 A2b-5 B1-10
expenses|給与と社会保険料|wexpenses0 wexpenses1|A1-7|B1-8
expenses|経費と法人税等|B1-9 wexpenses3|n14|p05
expenses|消費税の税抜処理|wexpenses2|A1-8 n06|B1-12
equity|出資と利益の振替|wequity0 wequity2|A1-11 A1-15
equity|配当と利益準備金|wequity1|p03 B1-13|n05
closing|財務諸表と商品の繰越し|wclosing0 wclosing1|B1-15 A3-1 B3-5
closing|売掛金の回収と貸倒れ|wclosing2 n11|A1-13 B1-11 B3-1|B3-2 A3-2
closing|費用と収益の期間配分|wclosing3 wclosing4 n12|B1-14 p08|A3-4 A3-5 B3-4
closing|償却・利益・資産合計|A3-3|B3-3 A3-6 B3-6|A3-7 B3-7`
};
const stages=['基本','応用','発展'];
function curriculum(bank){
  const units={},paths={},steps={};
  for(const row of plans[bank.grade].trim().split('\n')){
    const [topic,name,...parts]=row.split('|');
    const levels=parts.map(s=>s.split(' '));
    const uid='unit-'+levels[0][0];
    const ids=levels.flat();
    units[uid]={uid,name,topic,levels,ids};
    paths[uid]=ids;
    (paths[topic]??=[]).push(...ids);
    levels.forEach((items,level)=>{
      const skey=uid+'_'+level;
      paths[skey]=items;
      for(const id of items){
        if(steps[id]||bank.byId[id]?.topic!==topic)throw Error('単元の割当エラー '+id);
        steps[id]={uid,level,skey};
      }
    })
  }
  if(Object.keys(steps).length!==bank.questions.length)throw Error('単元未登録の問題があります');
  return {units,paths,steps}
}
// 既存の問題ごとの記録から再集計。未回答は誤答や基本未習得と決めつけない。
function levelReport(ids,state){
  const report={total:ids.length,correct:0,miss:0,skipped:0,hits:0,attempts:0};
  for(const id of ids){
    const r=state.record[id];
    report.hits+=r?.hits||0;
    report.attempts+=r?.n||0;
    if(state.wrong[id]==='skipped'||state.wrong[id]&&r?.ok!==false)report.skipped++;
    else if(r?.ok===true)report.correct++;
    else if(r?.ok===false)report.miss++;
  }
  return report
}
function guidance(reports){
  const index=reports.findIndex(r=>r.miss>0);
  if(index===0)return '基本に誤答あり。まず用語や考え方を確認しましょう。';
  if(index>0){
    const prior=reports.slice(0,index).every(r=>r.correct===r.total);
    return (prior?stages[index-1]+'は全問正解。':'')+stages[index]+'でつまずいています。';
  }
  if(reports.every(r=>r.correct===r.total))return '全段階で正解できました。';
  const i=reports.findIndex(r=>r.correct!==r.total);
  return reports.some(r=>r.correct||r.skipped)?stages[i]+'の未回答に挑戦しましょう。':'基本から始めましょう。';
}

// 数字・演算子を正規化。従来の電卓と同じく、同じ括弧内は入力順に計算。
function cleanFormula(s){
  return String(s).normalize('NFKC').replace(/[−ー–]/g,'-').replace(/[xX×]/g,'*').replace(/÷/g,'/').trim()
}
function calculate(s){
  const expr=cleanFormula(s).replace(/=$/,'').trim();
  if(!expr||expr.length>180)throw Error('計算式を確認してください');
  let pos=0;
  function spaces(){while(/\s/.test(expr.charAt(pos)))pos++}
  function fail(){throw Error('計算式を確認してください')}
  // 除算の途中で丸めず、最後に表示用の小数へ変換する。
  function atom(){
    spaces();
    let sign=1n;
    if(expr[pos]==='-'||expr[pos]==='+'){if(expr[pos]==='-')sign=-1n;pos++;spaces()}
    let a,b;
    if(expr[pos]==='('){
      pos++;[a,b]=sequence();
      if(expr[pos++]!==')')fail()
    }else{
      const m=expr.slice(pos).match(/^(?:(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d*)?|\.\d+)/);
      if(!m)fail();
      pos+=m[0].length;
      const [units,decimals='']=m[0].replaceAll(',','').split('.');
      a=BigInt(units+decimals);b=10n**BigInt(decimals.length)
    }
    spaces();
    if(expr[pos]==='%'){pos++;b*=100n;spaces()}
    return [a*sign,b]
  }
  function sequence(){
    let [a,b]=atom();
    while(pos<expr.length&&expr[pos]!==')'){
      const op=expr[pos++];
      if(!'+-*/'.includes(op))fail();
      const [c,d]=atom();
      if(op==='+'){a=a*d+c*b;b*=d}
      if(op==='-'){a=a*d-c*b;b*=d}
      if(op==='*'){a*=c;b*=d}
      if(op==='/'){if(!c)throw Error('0では割れません');a*=d;b*=c}
    }
    return [a,b]
  }
  let [a,b]=sequence();
  if(pos!==expr.length)fail();
  if(b<0n){b=-b;a=-a}
  const sign=a<0n?'-':'';
  if(a<0n)a=-a;
  if(a/b>999999999999999n)throw Error('整数部分は15桁までです');
  let out=String(a/b),rest=a%b,digits='';
  while(rest&&digits.length<12){rest*=10n;digits+=String(rest/b);rest%=b}
  if(digits)out+='.'+digits;
  return {value:sign+out,approx:!!rest}
}
