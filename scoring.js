// APMC v0.3: question wording revised and character display added. All four component means remain equally weighted.
(function(root){
const letters='APMC';
const codes=['ACM','AAC','AAP','APM','PAC','PPA','PPM','PMC','MPA','MMP','MMC','MCA','CMP','CCM','CCA','CAP'];
function score(answers){
 if(!Array.isArray(answers)||answers.length!==40||answers.some((v,i)=>!(Number.isInteger(v)&&v>=1&&v<=5)&&!(i<36&&v==='na'))||Array.from({length:40},(_,i)=>answers[i]).some(v=>v===undefined)) throw Error('40問すべてに回答してください');
 const mean=ns=>{const a=ns.map(n=>answers[n-1]).filter(v=>v!=='na');return a.length?a.reduce((x,y)=>x+y,0)/a.length:null};
 const main={},ability={},understanding={};
 [...letters].forEach((l,i)=>{main[l]=mean([1+2*i,2+2*i]);ability[l]=mean([9+i]);understanding[l]=mean([29+2*i,30+2*i]);});
 const ranked=codes.map((code,i)=>{const parts=[main[code[0]],ability[code[1]],mean([13+i]),understanding[code[2]]];const missing=parts.filter(x=>x===null).length;return {code,parts,missing,score:parts.reduce((s,x)=>s+(x??3),0)/4,low:parts.reduce((s,x)=>s+(x??1),0)/4,high:parts.reduce((s,x)=>s+(x??5),0)/4}}).sort((a,b)=>b.score-a.score);
 // Input values in Q37–40 normalized: 1=I, 5=O, independently of visual side.
 const io=answers.slice(36).reduce((a,b)=>a+b,0)/4;
 const absent=answers.filter(v=>v==='na').length;
 const best=ranked[0].score;
 const near=ranked.filter(x=>best-x.score<=0.25+1e-9);
 const ioCandidates=Math.abs(io-3)<=0.25+1e-9?['I','O']:[io<3?'I':'O'];
 const tied=ranked.filter(x=>Math.abs(best-x.score)<1e-9);
 return {main,ability,understanding,ranked,near,tied,io,ioCandidates,absent,insufficient:answers.slice(0,36).every(x=>x==='na'),uncertainMissing:ranked.filter(x=>x.high>=Math.max(...ranked.map(y=>y.low))-1e-9).map(x=>x.code)};
}
const api={score,codes};if(typeof module==='object'&&module.exports)module.exports=api;else root.APMC=api;
})(typeof globalThis!=='undefined'?globalThis:this);
