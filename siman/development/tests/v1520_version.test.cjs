/* v1.5.20 regression: the ChatLLM account list is measured instead of assumed, the
   page replay no longer stops when the page size changes, and a catalog entry can no
   longer claim a completion the archived record does not back. */
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const root=path.resolve(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const app=f=>read(path.join('app',f));
const manifest=JSON.parse(app('manifest.json'));
const coreSrc=app('core.js'),pageSrc=app('page.js'),contentSrc=app('content.js'),searchSrc=app('search.js');
const netSrc=app('network.js'),storeSrc=app('store.js');
const htmlSrc=app('search.html'),csSrc=read('installer/SimanSetup.cs');
const cases=[];
const ok=(name,fn)=>cases.push([name,fn]);

ok('core.js exposes the single build identity',()=>{
 const m=coreSrc.match(/const BUILD_VERSION='([^']+)'/);
 assert.ok(m,'BUILD_VERSION constant missing');
 assert.strictEqual(m[1],manifest.version);
 /* The literal version is deliberately not pinned here: the exact bytes of each
    release are pinned by HANDOFF/BASELINE_MANIFEST_v15xx.json, and a literal in
    a test only guarantees that the next version fails this suite. What this
    check is for is drift between core.js and manifest.json, which is what
    shipped in v1.5.20 (manifest 1.5.20, core.js 1.5.19). */
 assert.ok(/G\.SimanCore=\{BUILD_VERSION,/.test(coreSrc),'BUILD_VERSION is not exported');
});

ok('every version label agrees with the manifest',()=>{
 assert.ok(htmlSrc.includes('v'+manifest.version),'options page label drifted');
 assert.ok(csSrc.includes('AppVersion = "'+manifest.version+'"'),'installer version drifted');
});

ok('the bridge tag stays at v1518 for installed profiles',()=>{
 const a=pageSrc.match(/TAG='([^']+)'/),b=contentSrc.match(/TAG='([^']+)'/);
 assert.ok(a&&b,'bridge tag missing');
 assert.strictEqual(a[1],b[1]);
 assert.strictEqual(a[1],'siman-heart-v1518','changing the tag orphans every installed profile');
});

ok('the page replay no longer stops when the page size changes',()=>{
 assert.ok(!/lastSignature/.test(netSrc),'the first-six-id signature comparison is still present');
 assert.ok(/const before=seen\.size;for\(const c of list\)seen\.add\(cid\(c\)\)/.test(netSrc),'new-id tracking missing');
 assert.ok(/if\(seen\.size===before\)break/.test(netSrc),'the loop does not stop on a page that adds no new id');
});

ok('the replay budget is wide enough for a large account',()=>{
 const m=netSrc.match(/totalMax=(\d+),deadline=Date\.now\(\)\+(\d+)/);
 assert.ok(m,'replay budget constants missing');
 assert.ok(Number(m[1])>=60,'page ceiling must be at least 60 (found '+m[1]+')');
 assert.ok(Number(m[2])>=180000,'deadline must be at least 180s (found '+m[2]+')');
});

ok('a capped page size falls back to offset probing',()=>{
 assert.ok(netSrc.includes("u.searchParams.set('offset',String(off))"),'offset probe missing');
 assert.ok(/if\(total>seen\.size&&seen\.size\)/.test(netSrc),'the probe is not gated on the server-reported total');
 assert.ok(/if\(total>seen\.size\)all=false/.test(netSrc),'an unproven list must not be reported complete');
});

ok('ChatLLM list completeness is measured, not hardcoded',()=>{
 assert.ok(!/const listComplete=false/.test(pageSrc),'the hardcoded false is still present');
 assert.ok(/let listComplete=false,listAttempted=0,listFailed=0/.test(pageSrc),'the replay counters are missing');
 assert.ok(pageSrc.includes('listComplete=listAttempted>0&&listFailed===0'),'completeness is not derived from the replay results');
 assert.ok(pageSrc.includes('if(result.complete)listComplete=true'),'a complete replay is not recorded');
});

ok('detail completeness is reported separately from list completeness',()=>{
 assert.ok(pageSrc.includes('const detailComplete=processed===rows.length&&failed===0&&!pausedError&&!cancelled'),'detail completeness is missing');
 assert.ok(pageSrc.includes('report(rows.length,read,skipped,failed,processed,listComplete&&detailComplete,'),'the DONE result still claims completion unconditionally');
});

ok('a stalled detail pass leaves the remainder pending instead of silent',()=>{
 assert.ok(pageSrc.includes('consecutiveEmpty>=8'),'the stall threshold is still four');
 assert.ok(pageSrc.includes("await markMany('chatllm',rest,'pending','상세 조회 중단')"),'the remainder is not parked as pending');
});

function storeBoot(){
 const data={};
 const chrome={storage:{local:{
  get:async k=>{if(Array.isArray(k)){const o={};for(const x of k)if(x in data)o[x]=data[x];return o}if(typeof k==='string')return k in data?{[k]:data[k]}:{};return {...data}},
  set:async o=>{Object.assign(data,o)},
  remove:async k=>{for(const x of [].concat(k))delete data[x]},
  getKeys:async()=>Object.keys(data)
 }}};
 const ctx={console,chrome,setTimeout,clearTimeout,Promise,Date,JSON,Math,String,Number,Array,Object,Error,RegExp,Map,Set};
 ctx.globalThis=ctx;
 vm.createContext(ctx);
 vm.runInContext(coreSrc,ctx);
 vm.runInContext(storeSrc,ctx);
 return ctx.SimanStore;
}

ok('a catalog claim is demoted only when the archived record contradicts it',async()=>{
 const S=storeBoot();
 await S.mark('chatllm','z1','complete');
 await S.mark('chatllm','z1','partial');
 let cat=(await S.getCatalogs()).chatllm;
 assert.strictEqual(cat.z1.status,'complete','a claim with no stored record must not be demoted');
 await S.save({provider:'chatllm',id:'z1',title:'t',source:'chatllm-api',complete:false,messages:[{role:'user',text:'A',index:0}]});
 cat=(await S.getCatalogs()).chatllm;
 assert.strictEqual(cat.z1.status,'partial','a partial record must demote the claim');
});

ok('the apply path accepts the v1.5.20 runner',()=>{
 const m=searchSrc.match(/const APPLY_VERSIONS=\[([^\]]+)\]/);
 assert.ok(m,'APPLY_VERSIONS missing');
 assert.ok(m[1].includes("'1.5.19'")&&m[1].includes("'1.5.20'"),'a live v1.5.19 runner must stay applicable');
});

ok('the v1.5.19 ranking and pacing behaviour is preserved',()=>{
 assert.ok(/PACE_BASE_MS=2700/.test(pageSrc),'base interval changed');
 const base=pageSrc.match(/RATE_BASE_MS=([^,]+),RATE_MAX_MS=([^;]+);/);
 assert.ok(base,'rate constants missing');
 assert.ok(Function('return '+base[1])()>=15*60*1000,'the fifteen-minute 429 floor was lowered');
 assert.ok(coreSrc.includes('phraseConversations'),'the phrase block was removed');
});

(async()=>{
 let failed=0;
 for(const [name,fn] of cases){
  try{await fn();console.log('ok   '+name)}
  catch(e){failed++;console.error('FAIL '+name+' :: '+e.message)}
 }
 console.log((failed?'FAILED ':'PASS ')+(cases.length-failed)+'/'+cases.length);
 process.exit(failed?1:0);
})();
