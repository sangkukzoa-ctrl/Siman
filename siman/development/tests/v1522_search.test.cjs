/* v1.5.22 regression: the result list can be ordered by time, and a conversation
   found only by its title can finally be opened.
   Three things are pinned here because each one was broken or missing:
     1. there was no time ordering at all: the only sort was relevance, so a
        reader who remembered "the one from last week" had no way to ask for it;
     2. ordering after the limit slice would have shown the newest of the top 100
        by relevance instead of the newest conversations, which is the opposite
        of what a time sort is asked for;
     3. a title-only hit rendered "일치 0건" and its card did nothing when clicked,
        so a conversation the reader had just found could not be opened. */
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const root=path.resolve(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const app=f=>read(path.join('app',f));
const manifest=JSON.parse(app('manifest.json'));
const coreSrc=app('core.js'),searchSrc=app('search.js'),htmlSrc=app('search.html');
const csSrc=read('installer/SimanSetup.cs');

const ctx={console};ctx.globalThis=ctx;vm.createContext(ctx);
vm.runInContext(coreSrc,ctx);
const C=ctx.SimanCore;

const cases=[];const ok=(name,fn)=>cases.push([name,fn]);

/* A record shaped like the stored archive: `updated` is whatever the collector
   saw, `storedAt` is always written by record(). */
const rec=(key,title,updated,storedAt,texts)=>({key,provider:'chatllm',title,projectName:'',url:'',updated,storedAt,complete:true,
 messages:(texts||['마군 관련 공통 검색어']).map((t,i)=>({index:i,role:i%2?'assistant':'user',text:t,uid:key+'-'+i}))});
/* Array.from runs in this realm: a plain .map() on a vm array returns a vm array,
   and deepStrictEqual compares prototypes, so the check would fail on a correct result. */
const keys=res=>Array.from(res.groups,g=>g.key);

const A=rec('a','마군 협상','2026-01-01T00:00:00Z','2026-01-01T00:00:00Z');
const B=rec('b','마군 예산','2026-06-01T00:00:00Z','2026-06-01T00:00:00Z');
const D=rec('d','마군 회의','2026-03-01T00:00:00Z','2026-03-01T00:00:00Z');
const T=rec('t','마군 제목만','2026-02-01T00:00:00Z','2026-02-01T00:00:00Z',['전혀 다른 내용입니다']);
const opts=extra=>Object.assign({perConversation:10,limit:100},extra||{});

ok('core.js exposes the single build identity',()=>{
 const m=coreSrc.match(/const BUILD_VERSION='([^']+)'/);
 assert.ok(m,'BUILD_VERSION constant missing');
 assert.strictEqual(m[1],manifest.version);
 /* A floor, not a pin: this suite describes behaviour introduced in v1.5.22 and
    must keep running on later builds. The exact bytes of a release are pinned by
    its HANDOFF/BASELINE_MANIFEST_v15xx.json, never by a literal in a test. */
 const ver=v=>String(v).split('.').map(Number).reduce((x,y)=>x*100+y,0);
 assert.ok(ver(m[1])>=ver('1.5.22'),'this suite targets v1.5.22 or later, found '+m[1]);
 assert.ok(/G\.SimanCore=\{BUILD_VERSION,/.test(coreSrc),'BUILD_VERSION is not exported');
});

ok('every version label agrees with the manifest',()=>{
 assert.ok(htmlSrc.includes('v'+manifest.version),'options page label drifted');
 assert.ok(csSrc.includes('AppVersion = "'+manifest.version+'"'),'installer version drifted');
 assert.ok(String(manifest.description).includes('v'+manifest.version),'manifest description drifted');
});

ok('the installer reload handshake accepts this version',()=>{
 const list=(searchSrc.match(/const APPLY_VERSIONS=\[([^\]]+)\]/)||[])[1]||'';
 assert.ok(list.includes("'"+manifest.version+"'"),
  'APPLY_VERSIONS does not list '+manifest.version+': the installer would open the reload URL and search.js would return silently');
});

ok('the core default order stays relevance',()=>{
 /* The quality harness and find() call search() without a sort. If the default
    became a time order, R@10 and MRR would silently measure a different engine. */
 assert.strictEqual(C.SEARCH_DEFAULTS.sort,'relevance');
});

ok('timeValue reads ISO text, unix seconds and unix milliseconds',()=>{
 assert.strictEqual(C.timeValue({updated:'2026-01-01T00:00:00Z'}),Date.parse('2026-01-01T00:00:00Z'));
 assert.strictEqual(C.timeValue({updated:'1717200000'}),1717200000000);
 assert.strictEqual(C.timeValue({updated:'1717200000000'}),1717200000000);
 assert.strictEqual(C.timeValue({updated:'',storedAt:'2026-02-01T00:00:00Z'}),Date.parse('2026-02-01T00:00:00Z'));
 assert.strictEqual(C.timeValue({}),0);
 assert.strictEqual(C.timeValue({updated:'not a date'}),0);
});

ok('newest puts the most recently updated conversation first',()=>{
 assert.deepStrictEqual(keys(C.search([A,B,D],'마군',null,opts({sort:'newest'}))),['b','d','a']);
});

ok('oldest puts the least recently updated conversation first',()=>{
 assert.deepStrictEqual(keys(C.search([A,B,D],'마군',null,opts({sort:'oldest'}))),['a','d','b']);
});

ok('an empty updated falls back to storedAt instead of sinking',()=>{
 const E=rec('e','마군 저장시각','','2026-05-01T00:00:00Z');
 const F=rec('f','마군 갱신시각','2026-04-01T00:00:00Z','2026-01-01T00:00:00Z');
 assert.deepStrictEqual(keys(C.search([E,F],'마군',null,opts({sort:'newest'}))),['e','f']);
 assert.deepStrictEqual(keys(C.search([E,F],'마군',null,opts({sort:'oldest'}))),['f','e']);
});

ok('a ChatGPT unix timestamp is not read as a 1970 date',()=>{
 const G=rec('g','마군 초단위','1717200000','');
 assert.deepStrictEqual(keys(C.search([G,A],'마군',null,opts({sort:'newest'}))),['a','g']);
});

ok('a conversation with no time at all stays last in both directions',()=>{
 const H=rec('h','마군 시각없음','','');
 assert.deepStrictEqual(keys(C.search([H,A],'마군',null,opts({sort:'newest'}))),['a','h']);
 assert.deepStrictEqual(keys(C.search([H,A],'마군',null,opts({sort:'oldest'}))),['a','h']);
});

ok('the order is applied before the result limit, not after it',()=>{
 const many=['2026-01-01T00:00:00Z','2026-02-01T00:00:00Z','2026-03-01T00:00:00Z','2026-04-01T00:00:00Z','2026-05-01T00:00:00Z']
  .map((t,i)=>rec('n'+i,'마군 '+i,t,t));
 const res=C.search(many,'마군',null,opts({sort:'newest',limit:2}));
 assert.deepStrictEqual(keys(res),['n4','n3'],'the two newest conversations must survive the slice');
 assert.strictEqual(res.conversations,5,'the total count must still describe every conversation');
 assert.strictEqual(res.truncated,true);
});

ok('relevance still puts the intact sentence first',()=>{
 const P=rec('p','구문','','',['마군 3000원 합의']);
 const Q=rec('q','부분','','',['마군 그리고 다른 말 3000원']);
 assert.deepStrictEqual(keys(C.search([Q,P],'마군 3000원',null,opts({sort:'relevance'}))),['p','q']);
});

ok('a title-only hit survives as a group with no rows',()=>{
 const res=C.search([T],'마군',null,opts({sort:'newest'}));
 assert.strictEqual(res.groups.length,1,'a title match must not be dropped');
 const g=res.groups[0];
 assert.strictEqual(g.messageCount,0);
 assert.strictEqual(g.rows.length,0);
 assert.strictEqual(g.titleMatch,true);
 assert.strictEqual(g.totalMessages,1);
 assert.strictEqual(g.storedAt,'2026-02-01T00:00:00Z','the group must carry storedAt for the time sort');
});

ok('the options page offers three orders with newest first',()=>{
 const m=htmlSrc.match(/<select id="sort"[^>]*>([\s\S]*?)<\/select>/);
 assert.ok(m,'the sort control is missing from search.html');
 const values=[...m[1].matchAll(/value="([^"]+)"/g)].map(x=>x[1]);
 assert.deepStrictEqual(values,['newest','oldest','relevance']);
});

ok('the sort control is read, bound and disabled while loading',()=>{
 assert.ok(/sort:\$\('sort'\)\?\.value\|\|'newest'/.test(searchSrc),'searchOptions does not read #sort');
 assert.ok(/\$\('sort'\)\.onchange=doSearch/.test(searchSrc),'changing the order does not re-run the search');
 assert.ok(/for\(const id of \['query','search','provider','role','sort'\]\)/.test(searchSrc),'the order control is not disabled while the archive loads');
});

ok('a title-only card can be opened',()=>{
 assert.ok(/head\.onclick=\(\)=>openGroup\(g\)/.test(searchSrc),'the card header is not wired to openGroup');
 assert.ok(/function openGroup\(g\)/.test(searchSrc),'openGroup is missing');
 assert.ok(/index:null/.test(searchSrc),'the title-only row does not carry index:null');
 assert.ok(/const focus=row\.index==null/.test(searchSrc),'the reader does not resolve a null index');
 assert.ok(/제목만 일치/.test(searchSrc),'the card still describes a title-only hit as a zero-count match');
 assert.ok(/if\(g\.messageCount\)parts\.push\('일치 '/.test(searchSrc),'the match count is printed without checking it');
});

ok('a unix updated value is shown as a date, not as ten digits',()=>{
 assert.ok(/function dateLabel\(v\)/.test(searchSrc),'dateLabel is missing');
 assert.ok(/dateLabel\(g\.updated\)/.test(searchSrc),'the card does not use dateLabel');
});

let failed=0;
for(const [name,fn] of cases){
 try{fn();console.log('  ok   '+name);}
 catch(e){failed++;console.log('  FAIL '+name+'\n       '+e.message);}
}
console.log(failed?('\n'+failed+' of '+cases.length+' checks failed'):('\nall '+cases.length+' checks passed'));
process.exit(failed?1:0);
