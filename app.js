'use strict';
const $=id=>document.getElementById(id);
const names={A:'行動',P:'計画',M:'管理',C:'発想'};
let answers=Array(40).fill(null),index=0,result=null;
function show(id){['home','quiz','result'].forEach(x=>$(x).hidden=x!==id);window.scrollTo(0,0);}
function el(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;}
function typeKey(code){return code.includes('-')?code:`${code.slice(0,3)}-${code.slice(3)}`;}
function render(focus=true){
 const q=QUESTIONS[index],io=index>=36,reverse=io&&index%2===1;
 $('count').textContent=`QUESTION ${index+1} / 40`;
 $('phase').textContent=io?'考えを進める起点':'普段の仕事での行動';
 $('progress').value=answers.filter(x=>x!==null).length;
 $('question').textContent=q.text;
 $('pair').hidden=!io;
 $('pair').replaceChildren();
 if(io){
  [reverse?q.O:q.I,reverse?q.I:q.O].forEach((s,i)=>{
   const d=el('div');
   d.append(el('b',i?'右':'左'),el('span',s));
   $('pair').append(d);
  });
 }
 const labels=io
  ?['左にかなり近い','やや左に近い','同じくらい','やや右に近い','右にかなり近い']
  :['ほとんど当てはまらない','あまり当てはまらない','どちらともいえない','やや当てはまる','とても当てはまる','そういう場面がなかった'];
 $('choices').replaceChildren();
 labels.forEach((label,i)=>{
  const value=i===5?'na':reverse?5-i:i+1;
  const b=el('button',undefined,'choice');
  b.type='button';
  b.setAttribute('role','radio');
  b.setAttribute('aria-checked',String(answers[index]===value));
  b.append(el('span',undefined,'dot'),el('span',label));
  b.onclick=()=>{answers[index]=value;render(false);$('choices').children[i].focus();};
  $('choices').append(b);
 });
 $('back').disabled=index===0;
 $('next').disabled=answers[index]===null;
 $('next').textContent=index===39?'診断結果を見る →':'次へ →';
 if(focus)$('question').focus({preventScroll:true});
}
function start(){answers=Array(40).fill(null);index=0;result=null;show('quiz');render();}
$('start').onclick=start;
$('restart').onclick=start;
$('quit').onclick=()=>{if(confirm('回答を破棄して最初に戻りますか？'))show('home');};
$('back').onclick=()=>{if(index>0){index--;render();}};
$('next').onclick=()=>{if(answers[index]===null)return;if(index<39){index++;render();}else{result=APMC.score(answers);show('result');renderResult();}};
function panel(){return el('div',undefined,'panel');}
function detail(code,parent){
 parent.replaceChildren();
 const base=code.slice(0,3),io=code.slice(-1),t=TYPES[base],key=typeKey(code);
 const card=el('div',undefined,'charcard');
 const figure=el('figure',undefined,'charfigure');
 if(typeof CHARACTER_IMAGES!=='undefined'&&CHARACTER_IMAGES[key]){
  const img=el('img');
  img.src=CHARACTER_IMAGES[key];
  img.alt=`${t.name}（${io==='I'?'インプット型':'アウトプット型'}）のキャラクター`;
  img.loading='lazy';
  figure.append(img);
  figure.append(el('figcaption','診断結果に対応するキャラクター','charcaption'));
  card.append(figure);
 }
 const intro=el('div',undefined,'charintro');
 intro.append(
  el('div',key,'typecode '+base[0].toLowerCase()),
  el('h2',t.name+'・'+(io==='I'?'インプット型':'アウトプット型')),
  el('p',t.tagline,'lead'),
  el('h3','中核能力'),
  el('p',t.core),
  el('h3','I/O別の能力（仮定義）'),
  el('p',t[io])
 );
 card.append(intro);
 parent.append(card);
 t.sections.forEach((s,i)=>{
  const d=el('details');
  d.open=i===0;
  d.append(el('summary',s.title));
  s.lines.forEach(line=>d.append(el('p',line)));
  parent.append(d);
 });
}
function renderResult(){
 const host=$('resultContent');
 host.replaceChildren();
 $('status').textContent='';
 const r=result,p=panel();
 host.append(p);
 p.append(el('div','YOUR WORK STYLE / 試作版','eyebrow'));
 if(r.insufficient){
  p.append(el('h1','判定に必要な回答が不足しています'),el('p','仕事場面の設問に回答できていないため、タイプは表示しません。CSV保存はできます。'));
  $('copy').disabled=true;
  return;
 }
 $('copy').disabled=false;
 const best=r.ranked[0],io=r.ioCandidates;
 const uncertain=r.near.length>1||io.length>1||r.absent>0;
 p.append(el('h1',uncertain?'あなたに近いタイプ':'あなたの診断結果','resulttitle'));
 if(uncertain){p.append(el('p','僅差・同点・欠損がある場合は、単一のタイプを確定しません。候補の解説とキャラクターを比較してください。','warning'));}
 if(r.absent)p.append(el('p',`該当なし：${r.absent}問。領域平均は有効回答のみ、要素全体が欠損した場合は暫定3点で計算。欠損によって首位になり得る基本タイプ：${r.uncertainMissing.join(' / ')}。`,'note'));
 p.append(el('h3','4領域の自己評価（1〜5点）'));
 Object.entries(r.main).forEach(([key,v])=>{
  const row=el('div',undefined,'barrow '+key.toLowerCase()),track=el('div',undefined,'track'),fill=el('div',undefined,'fill');
  fill.style.width=(v===null?0:v/5*100)+'%';
  track.append(fill);
  row.append(el('span',key+' '+names[key]),track,el('b',v===null?'—':v.toFixed(1)));
  p.append(row);
 });
 p.append(el('h3','I / O の傾向'),el('p',`I（1） ← ${r.io.toFixed(2)} / 5 → O（5）　${io.length===2?'両方が近い':io[0]==='I'?'インプット寄り':'アウトプット寄り'}`),el('h3','基本16タイプの採点結果'));
 const list=el('ul',undefined,'candidates');
 r.ranked.forEach(x=>{
  const li=el('li');
  li.append(el('span',`${x.code} ${TYPES[x.code].name}${r.near.includes(x)?' ／ 近い候補':''}`),el('b',x.score.toFixed(2)));
  list.append(li);
 });
 const ds=el('details');
 ds.append(el('summary','全16タイプの得点を表示'),list);
 p.append(ds);
 const report=panel(),buttons=el('div',undefined,'actions');
 report.append(el('h3','候補の詳細とキャラクターを見る'),buttons);
 const content=el('div');
 report.append(content);
 host.append(report);
 const candidates=r.ranked.filter(x=>r.near.includes(x)||(r.absent&&r.uncertainMissing.includes(x.code)));
 candidates.forEach(x=>io.forEach(s=>{
  const code=x.code+s,b=el('button',`${typeKey(code)} ${TYPES[x.code].name}`,'selecttype');
  b.onclick=()=>{
   [...buttons.querySelectorAll('button')].forEach(btn=>btn.classList.remove('active'));
   b.classList.add('active');
   detail(code,content);
  };
  buttons.append(b);
 }));
 const firstButton=buttons.querySelector('button');
 if(firstButton)firstButton.classList.add('active');
 detail(best.code+io[0],content);
 host.append(el('p','この結果は自己申告による未検証の傾向です。採点値は能力の絶対評価や診断の確率ではありません。','note'));
}
function summary(){
 const r=result;
 if(r.insufficient)return 'APMC診断：回答不足';
 return 'APMC診断（試作版）\n候補：'+r.near.flatMap(x=>r.ioCandidates.map(i=>typeKey(x.code+i)+' '+TYPES[x.code].name)).join(' / ')+'\nI/O平均：'+r.io.toFixed(2)+'\n該当なし：'+r.absent+'問';
}
$('copy').onclick=async()=>{
 try{await navigator.clipboard.writeText(summary());$('status').textContent='コピーしました。';}
 catch{$('status').textContent='コピーできませんでした。CSV保存をご利用ください。';}
};
$('download').onclick=()=>{
 const r=result;
 const rows=[
  ['version','completed_at',...QUESTIONS.map(q=>'Q'+q.n),...Object.keys(r.main).map(k=>'main_'+k),...APMC.codes.map(k=>'score_'+k),'io_mean','candidates','missing','insufficient'],
  ['0.3',new Date().toISOString(),...answers,...Object.values(r.main),...APMC.codes.map(k=>r.ranked.find(x=>x.code===k).score),r.io,r.insufficient?'':r.near.flatMap(x=>r.ioCandidates.map(i=>x.code+i)).join(';'),r.absent,r.insufficient]
 ];
 const csv=rows.map(row=>row.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(',')).join('\r\n');
 const url=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));
 const a=el('a');
 a.href=url;
 a.download='apmc-response.csv';
 a.click();
 setTimeout(()=>URL.revokeObjectURL(url),1000);
 $('status').textContent='CSVを保存する操作を開始しました。';
};
