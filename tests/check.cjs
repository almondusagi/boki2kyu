// node tests/check.cjs  (Node.js 20+、依存パッケージなし)
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const file = p => fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const sum = a => a.reduce((x,y)=>x+y,0);

function recalculate(g,bank){
  const expected={};
  const set=(k,...vals)=>vals.forEach((v,i)=>expected[k+'-'+(i+1)]=v);
  const drills=(...vals)=>vals.forEach((v,i)=>expected['n'+String(i+1).padStart(2,'0')]=v);
  if(g===2){
    let goodwill=600000-(500000+200000)*.8;
    let inter=60000-60000/1.25;
    let adjusted=150000-inter;
    set('A2',goodwill,goodwill*.9,adjusted*.2,(700000+adjusted-50000)*.2,1000000+(adjusted-50000)*.8-goodwill/10);
    let stock=290*950, cost=240000+1800000-300000+10*1000+290*50;
    let op=3100000-cost-620000-60000/2-2000000/25-(600000*.02-10000);
    // 負債・純資産側からも資産額を確認
    let total=420000+op*.3+2000000+390000+op*.7;
    assert.equal(total,150000+850000+600000*.98+stock+30000+1520000);
    set('A3',cost,op,op*.7,stock,total);
    const mat=500000/1000, proc=918000/(200*.5+700+100+200*.6);
    let loss=(mat+proc)*100;
    let completed=195000+100*proc+700*(mat+proc)+loss;
    assert.equal(completed+200*mat+120*proc,195000+500000+918000);
    set('A4b',mat*200,proc*120,loss,completed);
    const margin=2000-900-300,fixed=1600000+800000;
    set('A5',fixed/margin,fixed/margin*2000,(fixed+1200000)/margin*2000);
    let per=(200*1000+4000+100*1200)/300;
    set('B2',per,120*(1300-per),180*(1150-per),180*1150,480000+(500000-480000)/5);
    const gross=2400000-(200000+1400000-360000);
    const operating=gross-400000-1000000/5-(500000*.03-5000);
    const before=operating-500000*.04/2;
    set('B3',gross,operating,(before+50000)*.30,50000*.30,before*.70);
    assert.equal(105000+600000+500000*.97+360000+700000+15000,200000+500000+10000+(before+50000)*.3+1000000+before*.70);
    let mat2=(48000+452000)/1000, proc2=(16000+344000)/(800+200*.5);
    set('B4b',200*mat2,100*proc2,860000-200*mat2-100*proc2,mat2+proc2);
    set('B5',1580*(400-390),(1580-500*3)*400,1580*390-500*3*400);
    drills(240*(700-650),1200000*.6*.4,380000+30000,1800000+900000-350000,
      (70000-40000)*.3,85000+56000+40*1200,(830-400*2)*1500,(1600-1550)*500,
      (5000000-3800000)/5000000*100,400*(170-50),700+150*.4-100*.3,430000+10000-25000);
  }else{
    const interest=600000*.03/2;
    set('A2a','普通預金',interest,'未収利息','損益',interest);
    let price=450000+30000,annual=price/4,net=price-annual*1.5;
    set('A2b',price,annual,annual/2,net,Math.abs(300000-net));
    const cogs=100000+900000-140000,allow=300000*.02-4000;
    const profit=1700000-cogs-allow-320000-240000*.75-600000/5;
    const total=250000+800000+86000+profit;
    assert.equal(total,120000+380000+300000*.98+140000+600000-240000+60000);
    set('A3',cogs,allow,600000/5,240000*.75,240000*.25,profit,total);
    // 在庫を1個ずつ古い順に払い出す
    const pieces=(n,p)=>Array(n).fill(p);
    let inv=pieces(30,400).concat(pieces(50,480)),c1=sum(inv.splice(0,60)),qty=inv.length;
    inv.push(...pieces(40,510));let c2=sum(inv.splice(0,25));
    set('B2a',c1,qty,c2,sum(inv),60*700+25*750-c1-c2);
    set('B2b','売掛金',90000,'売掛金',90000-30000,'売上帳');
    const ar=200000-50000,expense=300000*.04*6/12,cost=120000+1100000-160000;
    const profit2=1900000-cost-350000-48000/2-800000/5-ar*.02-expense;
    const total2=210000+300000+expense+500000+48000+profit2;
    assert.equal(total2,90000+460000+ar*.98+160000+480000+24000);
    set('B3',410000+50000,ar*.98,800000-160000-800000/5,expense,cost,profit2,total2);
    drills(960000-370000,90000+120000-85000,(300*10+360*20)/30,2000-1200,400000-60000-6000+140000,88000*10/110);
  }
  const totals=g===2?[
    120000,(148-145)*1000,480000/6+(480000-450000)/6,560000,(800000-50000+150000)*.3,
    420000+80000,9600000/4800*380,45000,
    800000,550000-50000,1000*600,72000,80000*.3,300000+12000,240000+30000,90000+650000-120000,
    60000*.3,350000-300000,90000,(100000-80000)*.4,100000,240000*3/12,(150-147)*2000,2200,900000/5,300000,4000000*.015,300000,350000,40000,200*1000+4000,8000
  ]:[
    60000+2000,95000,48000,20000,70000,120000,210000,50000+5000,83000-82400,30000,5000*100,300000*1.01,
    400000*.02-3000,360000/5/2,900000-730000,150000,75000,9000,80000,100000,32000,40000,50000,4200,
    160000+45000,35000,160000,80000+8000,500000*.048/4,180000,3000,2500+800,50000,8000,150000,35000,25000,120000/3
  ];
  for(const q of bank.questions){
    if(q.type==='journal'){
      const side=s=>sum(q[s].map(t=>t[1]));
      assert.equal(side('debit'),side('credit'),q.id);
      assert.equal(side('debit'),totals.shift(),q.id)
    }else if(q.type!=='word'){
      assert.equal(q.answer,expected[q.id],q.id);delete expected[q.id]
    }
  }
  assert.equal(totals.length,0);assert.deepEqual(expected,{});
}
for(const grade of [2,3]){
  const c=vm.createContext({window:{}});
  vm.runInContext(file('core.js')+'\n'+file(grade+'/bank.js'),c);
  const bank=c.window.bank;
  recalculate(grade,bank);
  assert.equal(bank.questions.length,grade===2?108:110);
  for(const {table,notes} of Object.values(bank.cases)){
    if(table)assert.equal(sum(Object.values(table)),0);
    assert(notes.length>0)
  }
  const answers={};
  for(const q of bank.questions){
    assert(q.why.length>20&&q.text.length>=3&&bank.topics[q.topic].info);
    assert(!c.matches(q,{},false));
    if(q.options)assert.equal(new Set(q.options).size,q.options.length);
    let d={};
    if(q.type==='journal'){
      for(let side of ['debit','credit']){
        [...q[side]].reverse().forEach(([n,v],i)=>{
          assert(q.options.includes(n)&&Number.isInteger(v)&&v>0);
          d[side+i]=n;d[side+i+'n']=v.toLocaleString('ja-JP');
        });
      }
      assert(c.matches(q,d,true));
      assert(!c.matches(q,{...d,debit0:d.credit0},true));
      assert(!c.matches(q,{...d,debit0n:''},false));
      assert(!c.matches(q,{...d,debit0n:1},false));
    }else if(q.type==='number'){
      assert(Number.isSafeInteger(q.answer));
      d.v=q.answer.toLocaleString('ja-JP');
      assert(!c.matches(q,{v:q.answer+1},false));
    }else{
      assert.equal(q.options.length,4);
      d.v=q.answer;
      assert.equal(q.options.filter(v=>c.matches(q,{v},false)).length,1)
    }
    assert(c.matches(q,d,false),q.id);
    answers[q.id]=d;
  }
  for(const qs of Object.values(bank.exams)){
    const result=c.examScore(qs,answers);
    assert.equal(result.score,100);
    assert.equal(c.examScore(qs,{}).score,0);
    assert.equal(c.examScore(qs,{...answers,[qs[0].id]:{}}).score,grade===2?96:97);
    assert.deepEqual(Object.values(result.parts).map(x=>x.max),grade===2?[20,20,20,28,12]:[45,20,35]);
    assert(qs.every((q,i)=>!i||qs[i-1].id.localeCompare(q.id,'en',{numeric:true})<0));
  }
  assert.equal(c.numeric('１２３，４５６'),123456);
  assert(Number.isNaN(c.numeric(''))&&Number.isNaN(c.numeric('1e5')));
  console.log(grade+'級 '+bank.questions.length+'問 OK');
}
