/* Siman search-quality harness.
   Runs the REAL app/core.js against a deterministic corpus and reports numbers
   instead of opinions. This is what lets the project improve without asking the
   user to install a build and click around.

   Usage:
     node tests/quality/run.cjs            # table + scorecard.json
     node tests/quality/run.cjs --gate     # exit 1 if any metric regresses vs baseline
     node tests/quality/run.cjs --json     # scorecard only
*/
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { buildCorpus } = require('./corpus.cjs');

const APP = path.join(__dirname, '../../app');
function loadCore() {
  const ctx = { console };
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(APP, 'core.js'), 'utf8'), ctx);
  return ctx.SimanCore;
}

const KINDS = ['exact', 'nospace', 'substring', 'typo', 'initial', 'wildcard', 'quoted'];

function rankOf(groups, key) {
  for (let i = 0; i < groups.length; i++) if (groups[i].key === key) return i + 1;
  return 0; /* not found */
}

function evaluate(C, corpus) {
  const perKind = {};
  for (const k of KINDS) perKind[k] = { n: 0, hit1: 0, hit5: 0, hit10: 0, rr: 0, miss: [] };

  let fragChecks = 0, fragBad = 0;
  const fragSamples = [];

  for (const nd of corpus.needles) {
    for (const q of nd.queries) {
      const opts = Object.assign({ perConversation: 10, limit: 100 }, q.opts || {});
      const res = C.search(corpus.records, q.q, null, opts);
      const groups = res.groups;
      const rank = rankOf(groups, nd.key);
      const bucket = perKind[q.kind];
      bucket.n++;
      if (rank === 1) bucket.hit1++;
      if (rank > 0 && rank <= 5) bucket.hit5++;
      if (rank > 0 && rank <= 10) bucket.hit10++;
      bucket.rr += rank > 0 ? 1 / rank : 0;
      if (!rank) bucket.miss.push({ needle: nd.needle, q: q.q });

      /* Fragmentation: the needle conversation must appear exactly once.
         A second card for the same key would mean the result list split it. */
      fragChecks++;
      const occurrences = groups.filter(g => g.key === nd.key).length;
      if (occurrences > 1) {
        fragBad++;
        fragSamples.push({ needle: nd.needle, q: q.q, cards: occurrences });
      }
    }
  }

  /* Negative queries: words that exist nowhere must return nothing. */
  /* v1.5.21: two-character words that exist nowhere. Before the short-token
     rule these came back with 90, 31 and 2 conversations — the relaxed pass was
     answering "no results" with "anything". They are here so that regression
     cannot come back quietly. */
  const negatives = ['존재하지않는단어xyz', 'ㅋㅋㅋㅋㅋ없는말', 'zzzqqqwww', '무한정렬테스트문자열',
                     '휴가', '점심', '연봉', '회식', '출장'];
  let negTotal = 0, negFalse = 0;
  const negSamples = [];
  for (const q of negatives) {
    negTotal++;
    const res = C.search(corpus.records, q, null, { perConversation: 10, limit: 100 });
    if (res.groups.length) { negFalse++; negSamples.push({ q, hits: res.groups.length }); }
  }

  /* The 준법 정신 case: a two-word query must not be satisfied by the words
     sitting far apart in a different sentence. */
  const phraseProbe = (() => {
    const recs = [{
      key: 'p1', provider: 'chatllm', title: 'A', projectName: '', url: '', updated: '', complete: true,
      messages: [
        { index: 0, role: 'user', text: '정신질환자의 처우에 관한 법률을 봐야 한다', uid: 'p1-0' },
        { index: 1, role: 'assistant', text: '준법 감시인 제도도 함께 확인하세요', uid: 'p1-1' },
      ],
    }, {
      key: 'p2', provider: 'chatllm', title: 'B', projectName: '', url: '', updated: '', complete: true,
      messages: [{ index: 0, role: 'user', text: '준법 정신 세부 기준을 정리했다', uid: 'p2-0' }],
    }];
    const loose = C.search(recs, '준법 정신', null, { perConversation: 10, limit: 100 });
    const strict = C.search(recs, '준법 정신', null, { perConversation: 10, limit: 100, exactOnly: true });
    return {
      looseKeys: loose.groups.map(g => g.key),
      strictKeys: strict.groups.map(g => g.key),
      strictFirst: strict.groups.length ? strict.groups[0].key : null,
    };
  })();

  const summary = {};
  for (const k of KINDS) {
    const b = perKind[k];
    summary[k] = {
      n: b.n,
      recall1: b.n ? b.hit1 / b.n : 0,
      recall5: b.n ? b.hit5 / b.n : 0,
      recall10: b.n ? b.hit10 / b.n : 0,
      mrr: b.n ? b.rr / b.n : 0,
      misses: b.miss.slice(0, 5),
    };
  }

  const overallN = KINDS.reduce((s, k) => s + perKind[k].n, 0);
  const overallHit5 = KINDS.reduce((s, k) => s + perKind[k].hit5, 0);
  const overallRR = KINDS.reduce((s, k) => s + perKind[k].rr, 0);

  return {
    corpus: { records: corpus.records.length, needles: corpus.needles.length, queries: overallN },
    overall: {
      recall5: overallN ? overallHit5 / overallN : 0,
      mrr: overallN ? overallRR / overallN : 0,
    },
    perKind: summary,
    fragmentation: { checks: fragChecks, bad: fragBad, rate: fragChecks ? fragBad / fragChecks : 0, samples: fragSamples.slice(0, 5) },
    negatives: { total: negTotal, falsePositives: negFalse, samples: negSamples },
    phraseProbe,
  };
}

function pct(x) { return (x * 100).toFixed(1) + '%'; }

function table(sc) {
  const lines = [];
  lines.push('');
  lines.push('  Siman search quality — ' + sc.corpus.records + ' conversations, ' +
             sc.corpus.needles + ' needles, ' + sc.corpus.queries + ' derived queries');
  lines.push('  ' + '-'.repeat(66));
  lines.push('  ' + 'query kind'.padEnd(12) + 'R@1'.padStart(8) + 'R@5'.padStart(8) + 'R@10'.padStart(8) + 'MRR'.padStart(8));
  lines.push('  ' + '-'.repeat(66));
  for (const k of KINDS) {
    const s = sc.perKind[k];
    lines.push('  ' + k.padEnd(12) + pct(s.recall1).padStart(8) + pct(s.recall5).padStart(8) +
               pct(s.recall10).padStart(8) + s.mrr.toFixed(3).padStart(8));
  }
  lines.push('  ' + '-'.repeat(66));
  lines.push('  ' + 'OVERALL'.padEnd(12) + ''.padStart(8) + pct(sc.overall.recall5).padStart(8) +
             ''.padStart(8) + sc.overall.mrr.toFixed(3).padStart(8));
  lines.push('');
  lines.push('  fragmentation : ' + sc.fragmentation.bad + ' / ' + sc.fragmentation.checks +
             ' checks split a conversation  (' + pct(sc.fragmentation.rate) + ')');
  lines.push('  false positive: ' + sc.negatives.falsePositives + ' / ' + sc.negatives.total + ' negative queries returned hits');
  lines.push('  phrase probe  : loose=' + JSON.stringify(sc.phraseProbe.looseKeys) +
             '  strict=' + JSON.stringify(sc.phraseProbe.strictKeys));
  lines.push('');
  return lines.join('\n');
}

function main() {
  const args = process.argv.slice(2);
  const C = loadCore();
  const corpus = buildCorpus();
  const sc = evaluate(C, corpus);
  sc.version = C.BUILD_VERSION;
  sc.generated = new Date().toISOString();

  const outPath = path.join(__dirname, 'scorecard.json');
  fs.writeFileSync(outPath, JSON.stringify(sc, null, 2));

  if (args.includes('--json')) {
    console.log(JSON.stringify(sc, null, 2));
    return;
  }
  console.log(table(sc));

  if (args.includes('--gate')) {
    const basePath = path.join(__dirname, 'baseline.json');
    if (!fs.existsSync(basePath)) {
      console.log('  no baseline.json yet — recording current numbers as the baseline\n');
      fs.writeFileSync(basePath, JSON.stringify({
        overall: sc.overall, perKind: Object.fromEntries(KINDS.map(k => [k, {
          recall5: sc.perKind[k].recall5, mrr: sc.perKind[k].mrr }])),
        fragmentation: sc.fragmentation.rate, negatives: sc.negatives.falsePositives,
      }, null, 2));
      return;
    }
    const base = JSON.parse(fs.readFileSync(basePath, 'utf8'));
    const fails = [];
    const TOL = 0.005;
    if (sc.overall.recall5 < base.overall.recall5 - TOL)
      fails.push('overall recall@5 ' + pct(sc.overall.recall5) + ' < baseline ' + pct(base.overall.recall5));
    if (sc.overall.mrr < base.overall.mrr - TOL)
      fails.push('overall MRR ' + sc.overall.mrr.toFixed(3) + ' < baseline ' + base.overall.mrr.toFixed(3));
    for (const k of KINDS) {
      if (!base.perKind[k]) continue;
      if (sc.perKind[k].recall5 < base.perKind[k].recall5 - TOL)
        fails.push(k + ' recall@5 ' + pct(sc.perKind[k].recall5) + ' < baseline ' + pct(base.perKind[k].recall5));
      if (sc.perKind[k].mrr < base.perKind[k].mrr - TOL)
        fails.push(k + ' MRR ' + sc.perKind[k].mrr.toFixed(3) + ' < baseline ' + base.perKind[k].mrr.toFixed(3));
    }
    if (sc.fragmentation.rate > base.fragmentation + TOL)
      fails.push('fragmentation ' + pct(sc.fragmentation.rate) + ' > baseline ' + pct(base.fragmentation));
    if (sc.negatives.falsePositives > base.negatives)
      fails.push('false positives ' + sc.negatives.falsePositives + ' > baseline ' + base.negatives);
    if (fails.length) {
      console.log('  QUALITY GATE FAILED');
      for (const f of fails) console.log('    - ' + f);
      console.log('');
      process.exit(1);
    }
    console.log('  quality gate passed (no metric below baseline)\n');
  }
}

main();
