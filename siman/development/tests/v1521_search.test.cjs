/* v1.5.21 regression: typo tolerance is on by default and it does not invent
   matches. Three things are pinned here because each one was broken:
     1. bitapEnds reported no end at all for 43.8% of real one-edit matches, so
        the candidate generator downstream could never find them;
     2. a two-character word relaxed on its own matched almost every
        conversation ("휴가" -> 90 of 90), which is noise, not a result;
     3. an initial-consonant query carrying a number ("ㅁㄱ3000ㅇㅎㅇ") was
        searched as a literal string and never found. */
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const root=path.resolve(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const app=f=>read(path.join('app',f));
const manifest=JSON.parse(app('manifest.json'));
const coreSrc=app('core.js'),searchSrc=app('search.js'),htmlSrc=app('search.html');
const csSrc=read('installer/SimanSetup.cs');

const ctx={console};ctx.globalThis=ctx;vm.createContext(ctx);
/* bitapEnds is internal; expose it to the test without widening the shipped API. */
vm.runInContext(coreSrc.replace('})(globalThis);','G.__bitapEnds=bitapEnds;\n})(globalThis);'),ctx);
const C=ctx.SimanCore;

const cases=[];const ok=(name,fn)=>cases.push([name,fn]);

const recs=[
 {key:'a',provider:'chatllm',title:'협상 정리',projectName:'',url:'',updated:'',complete:true,messages:[
   {index:0,role:'user',text:'마군 3000원 합의 관련해서 정리한 내용입니다.',uid:'a-0'},
   {index:1,role:'assistant',text:'그 조건이면 받아들일 만합니다.',uid:'a-1'}]},
 {key:'b',provider:'chatllm',title:'법률 정리',projectName:'',url:'',updated:'',complete:true,messages:[
   {index:0,role:'user',text:'준법 정신 세부 기준을 정리했다.',uid:'b-0'}]},
 {key:'c',provider:'chatllm',title:'잡담',projectName:'',url:'',updated:'',complete:true,messages:[
   {index:0,role:'user',text:'오늘은 그냥 쉬고 싶다.',uid:'c-0'}]},
];

ok('core.js exposes the single build identity',()=>{
 const m=coreSrc.match(/const BUILD_VERSION='([^']+)'/);
 assert.ok(m,'BUILD_VERSION constant missing');
 assert.strictEqual(m[1],manifest.version);
 /* A floor, not a pin: this suite describes behaviour introduced in v1.5.21 and
    must keep running on later builds. The exact bytes of a release are pinned by
    its HANDOFF/BASELINE_MANIFEST_v15xx.json, never by a literal in a test. */
 const ver=v=>String(v).split('.').map(Number).reduce((x,y)=>x*100+y,0);
 assert.ok(ver(m[1])>=ver('1.5.21'),'this suite targets v1.5.21 or later, found '+m[1]);
 assert.ok(/G\.SimanCore=\{BUILD_VERSION,/.test(coreSrc),'BUILD_VERSION is not exported');
});

ok('every version label agrees with the manifest',()=>{
 assert.ok(htmlSrc.includes('v'+manifest.version),'options page label drifted');
 assert.ok(csSrc.includes('AppVersion = "'+manifest.version+'"'),'installer version drifted');
});

ok('the bridge tag is untouched by a search-only release',()=>{
 assert.strictEqual((app('page.js').match(/TAG='([^']+)'/)||[])[1],'siman-heart-v1518');
 assert.strictEqual((app('content.js').match(/TAG='([^']+)'/)||[])[1],'siman-heart-v1518');
});

ok('bitapEnds finds a planted one-edit match anywhere in the text',()=>{
 /* The old seed (-1) walked out of the m-bit window after m characters, so an
    end was reported only near the start of the text. Random text almost never
    contains a real one-edit match, so the match is planted rather than hoped
    for: the pattern is a slice of the text with exactly one edit applied, and
    the expected end is the last character of that slice. Every plant sits past
    the m-bit window, which is exactly where the old seed stopped looking. */
 let s=12345;const rnd=()=>{s^=s<<13;s>>>=0;s^=s>>17;s^=s<<5;s>>>=0;return s/4294967296};
 const alpha='가나다라마바사아자차카타파하거너더러머버서어저처커터퍼허';
 const pick=()=>alpha[Math.floor(rnd()*alpha.length)];
 let planted=0;const missed=[];
 for(let t=0;t<200;t++){
  const n=40+Math.floor(rnd()*40);
  let text='';for(let i=0;i<n;i++)text+=pick();
  const m=3+Math.floor(rnd()*3);
  const pos=8+Math.floor(rnd()*(n-m-16));
  const slice=text.slice(pos,pos+m);
  const kind=t%3;
  let pat;
  if(kind===0){
   const at=Math.floor(rnd()*m);let ch=pick();
   while(ch===slice[at])ch=pick();
   pat=slice.slice(0,at)+ch+slice.slice(at+1);
  }else if(kind===1){
   const at=Math.floor(rnd()*m);
   pat=slice.slice(0,at)+slice.slice(at+1);
  }else{
   const at=Math.floor(rnd()*(m+1));
   pat=slice.slice(0,at)+pick()+slice.slice(at);
  }
  const ends=new Set(ctx.__bitapEnds(text,pat,1));
  planted++;
  if(!ends.has(pos+m-1))missed.push({kind,pos,pat,slice});
 }
 assert.ok(planted>=200,'the planted corpus is too small to be meaningful');
 assert.deepStrictEqual(missed,[],missed.length+' of '+planted+' planted one-edit matches had no end reported');
});

ok('a typo in the first syllable is found without any option being set',()=>{
 const res=C.search(recs,'차군 3000원 합의',null,{perConversation:10,limit:100});
 assert.strictEqual(res.groups.length>0,true,'the relaxed pass did not run');
 assert.strictEqual(res.groups[0].key,'a');
 assert.strictEqual(res.relaxed,'fuzzy','the caller is not told the hits are approximate');
});

ok('a clean query never reports itself as relaxed',()=>{
 const res=C.search(recs,'마군 3000원 합의',null,{perConversation:10,limit:100});
 assert.strictEqual(res.groups[0].key,'a');
 assert.strictEqual(res.relaxed,undefined,'an exact hit must not be labelled approximate');
});

ok('a lone two-character word that exists nowhere returns nothing',()=>{
 for(const q of ['휴가','점심','연봉','회식','출장']){
  const res=C.search(recs,q,null,{perConversation:10,limit:100});
  assert.strictEqual(res.groups.length,0,q+' returned '+res.groups.length+' conversations');
 }
});

ok('a two-character word may relax when a longer word anchors the query',()=>{
 const res=C.search(recs,'차군 3000원',null,{perConversation:10,limit:100});
 assert.strictEqual(res.groups.length,1);
 assert.strictEqual(res.groups[0].key,'a');
});

ok('an all-short query relaxes one word and keeps the rest exact',()=>{
 const res=C.search(recs,'준법 정싱 세부 기준',null,{perConversation:10,limit:100});
 assert.strictEqual(res.groups.length,1,'one relaxed short word should still find the message');
 assert.strictEqual(res.groups[0].key,'b');
});

ok('an initial-consonant query may carry a number',()=>{
 const res=C.search(recs,'ㅁㄱ3000ㅇㅎㅇ',null,{perConversation:10,limit:100});
 assert.strictEqual(res.groups.length,1);
 assert.strictEqual(res.groups[0].key,'a');
});

ok('the options page explains an approximate result',()=>{
 assert.ok(/res\.relaxed==='fuzzy'/.test(searchSrc),'the relaxed notice is missing from search.js');
 assert.ok(/오타 허용으로 다시 찾았습니다/.test(searchSrc),'the relaxed notice has no text');
});

ok('the stale "turn on fuzzy search" advice is gone',()=>{
 assert.ok(!/퍼지 검색을 켜 보세요/.test(searchSrc),'the empty state still tells the reader to find a checkbox');
});

let failed=0;
for(const [name,fn] of cases){
 try{fn();console.log('  ok   '+name);}
 catch(e){failed++;console.log('  FAIL '+name+'\n       '+e.message);}
}
console.log(failed?('\n'+failed+' of '+cases.length+' checks failed'):('\nall '+cases.length+' checks passed'));
process.exit(failed?1:0);
