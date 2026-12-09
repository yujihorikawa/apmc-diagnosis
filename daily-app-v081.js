'use strict';
const $=id=>document.getElementById(id);
const names={A:'行動',P:'計画',M:'管理',C:'発想'};
const axes={R:'自然に取る役割',S:'好む解決方法',U:'共感・納得しやすい考え方',IO:'考えを深める方法'};
const historyKey='apmc-daily-v081-last-completed';
let form=[],answers={},index=0,result=null,previous=null,selectedResultCode=null;
function readHistory(){try{const h=JSON.parse(localStorage.getItem(historyKey)||'null');return h&&Array.isArray(h.ids)&&h.ids.length===40&&new Set(h.ids).size===40&&h.ids.every(id=>Number.isInteger(id)&&id>=1&&id<=80)&&Array.isArray(h.candidates)?h:null}catch{return null}}
function saveHistory(){try{localStorage.setItem(historyKey,JSON.stringify({ids:form.map(q=>q.id),candidates:result.candidates,insufficient:result.insufficient,at:new Date().toISOString()}));return true}catch{return false}}
let scrollGeneration=0;
function navigateScroll(target){
 const generation=++scrollGeneration;
 const apply=()=>{if(generation!==scrollGeneration)return;if(target==='top'){const root=document.scrollingElement||document.documentElement;root.scrollTop=0;document.documentElement.scrollTop=0;document.body.scrollTop=0;window.scrollTo(0,0)}else{$('next').scrollIntoView({block:'center',inline:'nearest',behavior:'auto'})}};
 apply();requestAnimationFrame(()=>{if(generation!==scrollGeneration)return;apply();requestAnimationFrame(apply)});
}
function show(id){['home','quiz','result','relationships'].forEach(x=>$(x).hidden=x!==id);navigateScroll('top');}
function el(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;}
function panel(){return el('div',undefined,'panel')}
function typeKey(code){return code.slice(0,3)+'-'+code.slice(3)}
function start(){selectedResultCode=null;previous=readHistory();form=APMCDailyBank.draw(previous?.ids||[]);answers={};index=0;result=null;show('quiz');render()}
function render(focus=true){
 const q=form[index],chapter=Math.floor(index/5)+1;
 $('count').textContent='QUESTION '+(index+1)+' / 40';
 $('phase').textContent='第'+chapter+'章 / 8';
 $('chapter').textContent=q.theme;
 $('chapterProgress').textContent='このシーン '+(index%5+1)+' / 5';
 $('progress').value=Object.keys(answers).length;
 $('question').textContent=q.text;
 const choices=$('choices');choices.replaceChildren();
 [...q.options,{id:'na',text:q.axis==='IO'?'どちらも同じくらい・どちらも近くない':'どれも近くない・想像しにくい'}].forEach((o,i)=>{
 const b=el('button',undefined,'choice'+(o.id==='na'?' skipchoice':''));b.type='button';b.setAttribute('role','radio');b.setAttribute('aria-checked',String(answers[q.id]===o.id));b.append(el('span',undefined,'dot'),el('span',o.text));b.onclick=()=>{answers[q.id]=o.id;render(false);$('next').focus({preventScroll:true});navigateScroll('next')};choices.append(b)
 });
 $('back').disabled=index===0;$('next').disabled=answers[q.id]===undefined;
 $('next').textContent=index===39?'診断結果を見る →':'次へ →';
 if(focus){$('question').focus({preventScroll:true});navigateScroll('top')}
}
$('start').onclick=start;$('restart').onclick=start;
$('quit').onclick=()=>{if(confirm('途中の回答を破棄して最初に戻りますか？'))show('home')};
$('back').onclick=()=>{if(index>0){index--;render()}};
$('next').onclick=()=>{if(answers[form[index].id]===undefined)return;if(index<39){index++;render();return}result=APMCDailyBank.score(answers,form);show('result');renderResult();navigateScroll('top');if(!saveHistory())$('status').textContent='ブラウザに出題履歴を保存できませんでした。次回は重複する場合があります。'};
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
  el('h3','タイプの特徴（仮説）'),
  el('p',t.core),
  el('h3','I/O別の特徴（仮説）'),
  el('p',t[io])
 );
 card.append(intro);
 parent.append(card,el('h3','相関図で見るあなたの立ち位置'),APMCCircle.map(code));
 t.sections.forEach((s,i)=>{
  if(s.title==='タイプ相性')return;
  const d=el('details');
  d.open=i===0;
  d.append(el('summary',s.title));
  s.lines.forEach(line=>d.append(el('p',line)));
  parent.append(d);
 });
}

function renderResult(){
 const host=$('resultContent');host.replaceChildren();$('status').textContent='';const r=result,p=panel();host.append(p);
 p.append(el('div','YOUR APMC STYLE / 日常診断','eyebrow'));
 $('copy').disabled=r.insufficient;$('openRelationships').hidden=r.insufficient;
 if(r.insufficient){p.append(el('h1','回答が不足しています'),el('p','各診断要素に6問以上の有効回答が必要です。今回はタイプを確定しません。'));return}
 p.append(el('h1',r.ambiguous?'あなたに近いタイプ':'あなたの診断結果','resulttitle'));
 if(r.ambiguous)p.append(el('p','複数の候補が近い得点でした。候補を比較してみましょう。','warning'));
 const buttons=el('div',undefined,'actions'),content=el('div');p.append(buttons,content);
 r.candidates.forEach((code,i)=>{const b=el('button',typeKey(code)+' '+TYPES[code.slice(0,3)].name,'selecttype');b.setAttribute('aria-pressed',String(i===0));if(i===0)b.classList.add('active');b.onclick=()=>{for(const x of buttons.children){x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b))}selectedResultCode=code;detail(code,content)};buttons.append(b)});
 selectedResultCode=r.candidates[0];detail(selectedResultCode,content);
 const stats=panel();host.append(stats);stats.append(el('h2','回答から見えた傾向'));
 for(const axis of ['R','S','U','IO']){stats.append(el('h3',axes[axis]+'（有効 '+r.n[axis]+'/10問）'));for(const [k,v] of Object.entries(r.proportions[axis])){const row=el('div',undefined,'barrow '+k.toLowerCase()),track=el('div',undefined,'track'),fill=el('div',undefined,'fill');fill.style.width=(v*100)+'%';track.append(fill);row.append(el('span',names[k]||k),track,el('b',Math.round(v*100)+'%'));stats.append(row)}}
 const ds=el('details');ds.append(el('summary','全16基本タイプの内部得点'));const list=el('ul',undefined,'candidates');r.ranked.forEach(x=>{const li=el('li');li.append(el('span',x.code+' '+TYPES[x.code].name),el('b',(x.score*100).toFixed(1)));list.append(li)});ds.append(list);stats.append(ds);
 if(previous){const overlap=form.filter(q=>previous.ids.includes(q.id)).length;const compare=panel();host.append(compare);compare.append(el('h2','前回の診断との比較'),el('p','前回と共通する質問：'+overlap+' / 40問'));if(!previous.insufficient){const common=r.candidates.filter(c=>previous.candidates.includes(c));compare.append(el('p','前回の候補：'+previous.candidates.map(typeKey).join(' / ')),el('p',common.length?'共通する候補：'+common.map(typeKey).join(' / '):'今回は前回と異なる候補でした。'))}else compare.append(el('p','前回は回答不足のためタイプを比較できません。'))}
 host.append(el('p','日常で好む行動から職場での役割を推測する試作版です。実際の能力や適性を証明するものではありません。割合は選択比率であり、診断確率ではありません。','note'))
}
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText('APMC日常診断（試作版）\n候補：'+result.candidates.map(c=>typeKey(c)+' '+TYPES[c.slice(0,3)].name).join(' / '));$('status').textContent='コピーしました。'}catch{$('status').textContent='コピーできませんでした。'}};
$('download').onclick=()=>{const rows=[['version','completed_at','position','question_id','theme','axis','option_order','selected_option_id','selected_key','candidates','insufficient'],...form.map((q,i)=>['0.8.1',new Date().toISOString(),i+1,q.id,q.theme,q.axis,q.options.map(o=>o.id).join(';'),answers[q.id],q.options.find(o=>o.id===answers[q.id])?.key||'na',result.candidates.join(';'),result.insufficient])];const csv=rows.map(row=>row.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(',')).join('\r\n');const url=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));const a=el('a');a.href=url;a.download='apmc-daily-response.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);$('status').textContent='CSV保存を開始しました。'};

$('openRelationships').onclick=()=>{if(!selectedResultCode||result?.insufficient)return;renderRelationships(selectedResultCode,$('relationshipContent'));show('relationships')};
$('returnResult').onclick=()=>show('result');
