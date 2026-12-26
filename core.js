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
