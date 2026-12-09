'use strict';
const APMCCircle=(()=>{
const ORDER=["ACM","AAC","AAP","APM","PAC","PPA","PPM","PMC","MPA","MMP","MMC","MCA","CMP","CCM","CCA","CAP"];
function position(code){const i=ORDER.indexOf(code.slice(0,3));if(i<0)throw Error("Unknown type");return i+1}
function relation(a,b){const from=position(a),to=position(b),cw=(to-from+16)%16,distance=Math.min(cw,16-cw),opposite=Math.abs(Math.floor((from-1)/4)-Math.floor((to-1)/4))===2;let title,description;
if(cw===0){title="同じ立ち位置";description="基本の役割が同じです。共感しやすい可能性がある一方、同じ視点に偏らない工夫も大切です。"}
else if(distance===8){title="正反対の視点・対立しやすい関係";description="円環上の真正面です。判断や進め方が大きく異なるというモデルです。議論には異なる視点を持ち寄れますが、協働では目的や判断基準を事前に共有しましょう。"}
else if(opposite&&distance<=5){title="尊敬・相談を伴う意見交換";description="対角の領域ですが距離は比較的近く、尊敬や相談を通した意見交換が期待される関係です。"}
else if(opposite){title="異なる視点・意見交換";description="対角の領域で、互いの判断が食い違う可能性があります。真正面に近いほど対立が大きくなるという暫定モデルです。"}
else if(cw<8){title="尊敬・リスペクトの方向";description="相手の特徴から学び、得意な視点を取り入れる関係として考えます。"}
else{title="教育・相談を受ける方向";description="相手から相談され、自分の経験を伝えたり支えたりする関係として考えます。"}
const direction=cw===0?"同じ位置":cw===8?"真正面":cw<8?"時計回り・尊敬":"反時計回り・教育／相談";
return {from,to,cw,distance,opposite,title,description,direction}}
const shortNames=['開拓','突撃','遂行','攻略','創策','設計','守備','適応','統率','鉄壁','調和','支援','構想','発明','冒険','具現'];
const point=i=>({x:180+132*Math.cos((191.25+i*22.5)*Math.PI/180),y:180+132*Math.sin((191.25+i*22.5)*Math.PI/180)});
function map(a,b=null){
 const from=position(a),to=b?position(b):null,r=b?relation(a,b):null;
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 360 360');svg.setAttribute('role','img');svg.setAttribute('aria-label','あなたは'+from+'番'+(to?'、相手は'+to+'番':''));svg.classList.add('apmc-circle');
 function add(tag,attrs,value){const e=document.createElementNS(svg.namespaceURI,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));if(value!==undefined)e.textContent=value;svg.append(e);return e}
 [['#ff9991',0,0],['#62bff1',180,0],['#ffef72',180,180],['#9ae66d',0,180]].forEach(([fill,x,y])=>add('rect',{x,y,width:180,height:180,fill}));
 [[80,19,'行動型 A'],[280,19,'計画型 P'],[280,350,'管理型 M'],[80,350,'発想型 C']].forEach(([x,y,t])=>add('text',{x,y,'text-anchor':'middle','font-size':14,'font-weight':700,fill:'#17252e'},t));
 add('circle',{cx:180,cy:180,r:132,fill:'none',stroke:'#35434b','stroke-opacity':.35});
 if(r&&from!==to){const p=point(from-1),q=point(to-1);add('line',{x1:p.x,y1:p.y,x2:q.x,y2:q.y,stroke:r.distance===8?'#9d2634':'#176a59','stroke-width':4,'stroke-dasharray':r.distance===8?'none':'7 4'})}
 for(let i=0;i<16;i++){const p=point(i),n=i+1,me=n===from,other=n===to; if(me||other)add('circle',{cx:p.x,cy:p.y,r:20,fill:'none',stroke:me?'#fff':'#153f9e','stroke-width':4});if(me&&other)add('circle',{cx:p.x,cy:p.y,r:23,fill:'none',stroke:'#153f9e','stroke-width':2});add('circle',{cx:p.x,cy:p.y,r:15,fill:me?'#8d2440':other?'#153f9e':'#222'});add('text',{x:p.x,y:p.y+4.3,'text-anchor':'middle',fill:'white','font-size':12,'font-weight':700},String(n).padStart(2,'0'));const tx=180+(p.x-180)*.77,ty=180+(p.y-180)*.77;add('text',{x:tx,y:ty+4,'text-anchor':'middle','font-size':11,fill:'#17252e','font-weight':700},shortNames[i])}
 const title=el('div',undefined,'apmc-map');title.append(svg,el('p','あなた：'+String(from).padStart(2,'0')+' '+TYPES[a.slice(0,3)].name+(to?' ／ 相手：'+String(to).padStart(2,'0')+' '+TYPES[b.slice(0,3)].name:''),'apmc-map-key'),el('p','時計回り：尊敬・リスペクト ／ 反時計回り：教育・相談を受ける ／ 対角：意見交換・対立','note'));if(r)title.append(el('p',r.direction+'・最短距離 '+r.distance+' / 8','note'));return title;
}
function suggestions(a){const n=position(a)-1;const at=d=>ORDER[(n+d+16)%16];return [
{title:'一緒に仕事を進めたい・学びたい',note:'時計回りの近い仲間（暫定）',codes:[at(1),at(2),at(3)]},
{title:'教えたい・相談に乗りたい',note:'反時計回りの近い仲間（暫定）',codes:[at(-1),at(-2),at(-3)]},
{title:'建設的に意見交換したい',note:'対角の領域の中で距離が近い仲間（暫定）',codes:ORDER.filter(b=>{const r=relation(a,b);return r.opposite&&r.distance<=5})},
{title:'自分の考えを根本から見直したい',note:'真正面の仲間。協働時は進行役や判断基準の共有を検討',codes:[at(8)]}
]}
return {ORDER,position,relation,map,suggestions};
})();
