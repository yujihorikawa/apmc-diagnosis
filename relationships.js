'use strict';
const APMCRelations=(()=>{
const order='APMC';
const groups={A:'勇者',P:'賢者',M:'僧侶',C:'魔法使い'};
const trait={A:'実際に動いて前へ進めること',P:'道筋や優先順位を考えること',M:'人や仕組みを整えて安定させること',C:'別の可能性や新しい方法を見つけること'};
function describe(a,b,types){
 const t=types[a.slice(0,3)],u=types[b.slice(0,3)];
 if(!t||!u||!['I','O'].includes(a[3])||!['I','O'].includes(b[3]))throw Error('Unknown type');
 const section=t.sections.find(s=>s.title==='タイプ相性');
 const work=section?.lines[0]?.split('：')[1]?.split('・')||[];
 const talk=section?.lines[1]?.split('：')[1]?.split('・')||[];
 const d=(order.indexOf(b[0])-order.indexOf(a[0])+4)%4;
 const circle=[
 ['似た視点を持つ仲間','同じ方向に関心が向きやすい一方、同じ見落としをする可能性もあります。'],
 ['尊敬・補完のパートナー','円環モデルでは、あなたが相手の得意な視点に魅力を感じる可能性があります。'],
 ['視点を広げるパートナー','重視することが異なり、意見が食い違うことも。違いを持ち寄ると新しい視点を得られるかもしれません。'],
 ['力を貸し合うパートナー','円環モデルでは、相手があなたの視点に魅力を感じる可能性があります。']
 ][d];
 const tag=work.includes(u.name)?'協力におすすめ':talk.includes(u.name)?'意見交換におすすめ':circle[0];
 const io=a[3]===b[3]?(a[3]==='I'?'二人とも情報を受け取って考える傾向。考えがまとまったら互いに言葉にしてみましょう。':'二人とも表現しながら考える傾向。互いに話す時間と聞く時間を作りましょう。'):'情報を集めて考える人と、表現して考える人の組み合わせ。返答を急がせず、途中の考えも共有するとよさそうです。';
 const friend=['好きなことが似ていても、やり方まで同じとは限りません。互いの希望を一つずつ聞いてみましょう。','相手の得意なことを頼ってみると、会話のきっかけになりそうです。','意見が違ったら、どちらが正しいかより、何を大切にしているか聞いてみましょう。','自分のやり方を押しつけず、相手が助けを求めたときに力を貸してみましょう。'][d];
 const team=d===2?'会議では隣り合わせで同じ資料を見ながら意見を出す方法を試してみてもよいでしょう。効果は未検証です。':'それぞれが担当したいことを話し合い、役割を分担してみましょう。';
 return {tag,circle:circle[0],explanation:circle[1],work:work.includes(u.name),talk:talk.includes(u.name),self:trait[a[0]],other:trait[b[0]],io,friend,team};
}
return {describe,groups};
})();
function renderRelationships(code,host){
 host.replaceChildren();
 host.append(el('div','RELATIONSHIP / 相性ガイド','eyebrow'),el('h2','あなたと仲間の関係性'),el('p','あなた：'+typeKey(code)+' '+TYPES[code.slice(0,3)].name),el('p','友達や気になる人の診断コードを選んで、二人の関わり方を見てみよう。','lead'));
 const label=el('label','相手のキャラクターを選ぶ');label.htmlFor='relation-target';
 const select=el('select');select.id='relation-target';select.className='relation-select';
 const all=APMCDailyBank.codes.flatMap(c=>['I','O'].map(i=>c+i));
 const first=el('option','相手のタイプを選択してください');first.value='';first.disabled=true;first.selected=true;select.append(first);
 const section=TYPES[code.slice(0,3)].sections.find(s=>s.title==='タイプ相性');
 const suggested=el('div',undefined,'relation-suggest');
 if(section){suggested.append(el('h3','あなたにおすすめの仲間（原案）'));for(const line of section.lines.slice(0,2)){const [title,names]=line.split('：');suggested.append(el('p',title));for(const name of names.split('・')){const base=APMCDailyBank.codes.find(c=>TYPES[c].name===name);if(!base)continue;const row=el('div',undefined,'relation-pair');for(const io of ['I','O']){const b=el('button',undefined,'relation-chip');b.type='button';const k=base+io;if(typeof CHARACTER_IMAGES!=='undefined'&&CHARACTER_IMAGES[typeKey(k)]){const img=el('img');img.src=CHARACTER_IMAGES[typeKey(k)];img.alt='';img.loading='lazy';b.append(img)}b.append(el('span',typeKey(k)+' '+name));b.onclick=()=>{select.value=k;renderPair(k);select.scrollIntoView({block:'start',behavior:'auto'})};row.append(b)}suggested.append(row)}}const details=el('details');details.append(el('summary','元のタイプ相性の解説を読む'));section.lines.slice(2).forEach(s=>details.append(el('p',s)));suggested.append(details)}
 for(const k of all){const o=el('option',typeKey(k)+' '+TYPES[k.slice(0,3)].name);o.value=k;select.append(o)}
 const pair=el('div',undefined,'relation-result');
 function renderPair(k){pair.replaceChildren();if(!k)return;const r=APMCRelations.describe(code,k,TYPES);const pictures=el('div',undefined,'relation-pair');for(const [caption,c] of [['あなた',code],['相手',k]]){const box=el('div',undefined,'relation-person');if(typeof CHARACTER_IMAGES!=='undefined'&&CHARACTER_IMAGES[typeKey(c)]){const img=el('img');img.src=CHARACTER_IMAGES[typeKey(c)];img.alt=TYPES[c.slice(0,3)].name;box.append(img)}box.append(el('strong',caption+'：'+typeKey(c)),el('span',TYPES[c.slice(0,3)].name));pictures.append(box)}pair.append(pictures,el('h3',r.tag),el('p',r.circle+'：'+r.explanation),el('p','あなたが重視する視点：'+r.self+'。相手が重視する視点：'+r.other+'。'),el('h3','友達・恋愛での関わり方'),el('p',r.friend),el('h3','考えを伝えるとき'),el('p',r.io),el('h3','チーム・会議での工夫'),el('p',r.team));}
 select.onchange=()=>renderPair(select.value);
 host.append(suggested,label,select,pair,el('p','相性は既存のタイプ相性原案とA→P→M→Cの円環仮説に基づく会話のヒントです。恋愛の成否や人間関係、仕事の成果を予測するものではなく、相性の優劣や適性の確定には使えません。','note'));
}
