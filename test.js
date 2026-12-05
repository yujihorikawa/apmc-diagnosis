const assert=require('node:assert/strict');const {score,codes}=require('./scoring.js');
for (const [i,code] of codes.entries()) for(const io of [1,5]){
 const a=Array(40).fill(1);const k='APMC'.indexOf(code[0]);a[k*2]=a[k*2+1]=5;a[8+'APMC'.indexOf(code[1])]=5;a[12+i]=5;const u='APMC'.indexOf(code[2]);a[28+u*2]=a[29+u*2]=5;a.fill(io,36);const r=score(a);assert.equal(r.ranked[0].code,code);assert.equal(r.tied.length,1);assert.deepEqual(r.ioCandidates,[io===1?'I':'O']);assert.equal(r.ranked[0].score,5);
}
const tie=score(Array(40).fill(3));assert.equal(tie.tied.length,16);assert.deepEqual(tie.ioCandidates,['I','O']);const missing=Array(40).fill(3);missing[0]='na';assert.equal(score(missing).main.A,3);missing.fill('na',0,36);assert.equal(score(missing).insufficient,true);assert.throws(()=>score(Array(40).fill(null)));console.log('PASS: 32 synthetic patterns, tie, missing, invalid inputs');
