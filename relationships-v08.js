'use strict';
function renderRelationships(code,host){
 host.replaceChildren();
 host.append(el('div','RELATIONSHIP / 相性ガイド','eyebrow'),el('h2','あなたと仲間の関係性'),el('p','目的に合わせて、どんな立ち位置の仲間が必要か考えてみよう。','lead'));
 const diagram=el('div');diagram.append(APMCCircle.map(code));host.append(diagram);
 const label=el('label','相手のキャラクターを選ぶ');label.htmlFor='relation-target';
 const select=el('select');select.id='relation-target';select.className='relation-select';const first=el('option','相手のタイプを選択してください');first.value='';first.disabled=true;first.selected=true;select.append(first);
 for(const base of APMCCircle.ORDER)for(const io of ['I','O']){const k=base+io,o=el('option',String(APMCCircle.position(k)).padStart(2,'0')+' '+typeKey(k)+' '+TYPES[base].name);o.value=k;select.append(o)}
 const pair=el('div',undefined,'relation-result');
 function renderPair(k){
  pair.replaceChildren();diagram.replaceChildren(APMCCircle.map(code,k));const r=APMCCircle.relation(code,k);
  const pictures=el('div',undefined,'relation-pair');for(const [caption,c] of [['あなた',code],['相手',k]]){const box=el('div',undefined,'relation-person');if(typeof CHARACTER_IMAGES!=='undefined'&&CHARACTER_IMAGES[typeKey(c)]){const img=el('img');img.src=CHARACTER_IMAGES[typeKey(c)];img.alt=TYPES[c.slice(0,3)].name;box.append(img)}box.append(el('strong',caption+'：'+typeKey(c)),el('span',TYPES[c.slice(0,3)].name));pictures.append(box)}
  const io=code[3]===k[3]?(code[3]==='I'?'二人とも情報を受け取って考える傾向。考えがまとまったら言葉にして共有しましょう。':'二人とも表現しながら考える傾向。互いに話す時間と聞く時間を作りましょう。'):'考えるために情報を受け取る人と、表現する人の組み合わせ。返答を急がせず、途中の考えも共有してみましょう。';
  pair.append(pictures,el('h3',r.title),el('p',r.description),el('h3','友達・恋愛での関わり方'),el('p',r.opposite?'意見が違ったら、正しさを争うより何を大切にしているか聞いてみましょう。':'相手の希望や得意なことを聞いて、互いの違いを尊重してみましょう。'),el('h3','考えを伝えるとき'),el('p',io),el('h3','チーム・会議での工夫'),el('p',r.opposite?'同じ資料を隣り合わせで見ながら意見交換する方法も検討できます。座席による効果は未検証です。':'それぞれが得意なことを話し合って役割を分けてみましょう。'));
 }
 select.onchange=()=>renderPair(select.value);host.append(label,select,pair);
 const choices=el('div',undefined,'relation-suggest');choices.append(el('h2','目的別：あなたに欲しい仲間'));
 const groups=APMCCircle.suggestions(code);
 for(const g of groups){
  choices.append(el('h3',g.title),el('p',g.note,'note'));
  if(!g.codes.length){choices.append(el('p','該当する候補なし'));continue}
  const grid=el('div',undefined,'relation-pair');
  for(const base of g.codes){const cell=el('div',undefined,'relation-person');cell.append(el('strong',String(APMCCircle.position(base)).padStart(2,'0')+' '+TYPES[base].name));for(const io of ['I','O']){const k=base+io,b=el('button',typeKey(k),'relation-chip');b.type='button';b.onclick=()=>{select.value=k;renderPair(k);diagram.scrollIntoView({block:'start',behavior:'auto'})};cell.append(b)}grid.append(cell)}choices.append(grid)
 }
 host.append(choices,el('p','相性はAPMCの円環モデルによる仮説です。04と09、04と12の違いを基準に他の距離へ暫定的に拡張しています。個別の関係性や仕事の成果を保証せず、採用・人事評価には使えません。','note'));
}
