/* Siman search-quality corpus.
   Deterministic synthetic conversations with planted needles.
   Every query in the suite is DERIVED from a needle, so the expected answer is
   never hand-written and cannot drift away from the data. */
'use strict';

/* xorshift32: same corpus on every machine and every run. */
function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13; s >>>= 0;
    s ^= s >> 17;
    s ^= s << 5;  s >>>= 0;
    return s / 4294967296;
  };
}

const FILLER_USER = [
  '그건 좀 다르게 생각해볼 수도 있겠다',
  '일단 정리해서 다시 알려줘',
  '이 부분은 나중에 다시 보자',
  '지금은 그게 제일 중요해',
  '조금 더 구체적으로 설명해줄래',
  '그렇게 하면 될 것 같아',
  '확인해보고 말해줄게',
  '다음 단계로 넘어가자',
  '메모해두고 이따 보자',
  '오케이 이해했어',
];
const FILLER_ASSISTANT = [
  '정리하면 세 가지로 나눌 수 있습니다.',
  '그 판단이 합리적입니다. 다만 예외가 하나 있습니다.',
  '다음과 같이 진행하시면 됩니다.',
  '확인했습니다. 추가로 필요한 것이 있으면 말씀해 주세요.',
  '그 부분은 제가 잘못 이해했을 수 있습니다. 다시 확인하겠습니다.',
  '결론부터 말씀드리면 가능합니다.',
  '두 가지 선택지가 있고, 각각 장단점이 다릅니다.',
  '좋습니다. 그럼 그 방향으로 정리하겠습니다.',
];

/* Needles: a distinctive Korean noun phrase that a reader would actually
   remember. Each one is planted verbatim inside one conversation. */
const NEEDLES = [
  { text: '마군 3000원 합의',        topic: '협상' },
  { text: '준법 정신 세부 기준',      topic: '법률' },
  { text: '백절불굴 훈련 계획',       topic: '훈련' },
  { text: '심야 배송 기사 배차',      topic: '물류' },
  { text: '고압 세척기 노즐 교체',    topic: '정비' },
  { text: '월세 인상 통지 기한',      topic: '계약' },
  { text: '반도체 장비 유지보수',     topic: '설비' },
  { text: '동결 건조 커피 원두',      topic: '식품' },
  { text: '야간 순찰 인력 배치',      topic: '경비' },
  { text: '전기차 충전 요금 개편',    topic: '요금' },
  { text: '사내 교육 이수 기준',      topic: '인사' },
  { text: '폐수 처리 농도 한계',      topic: '환경' },
  { text: '임시 건축물 허가 절차',    topic: '건축' },
  { text: '원격 근무 장비 지급',      topic: '복지' },
  { text: '식중독 예방 온도 관리',    topic: '위생' },
  { text: '화물 적재 중량 초과',      topic: '운송' },
  { text: '소음 측정 기준 시간대',    topic: '환경' },
  { text: '재고 회전율 계산 방식',    topic: '재무' },
  { text: '계약서 도장 날인 순서',    topic: '계약' },
  { text: '비상 발전기 연료 보관',    topic: '안전' },
  { text: '문서 보존 연한 규정',      topic: '기록' },
  { text: '출입 기록 보관 기간',      topic: '보안' },
  { text: '설비 예방 점검 주기',      topic: '정비' },
  { text: '하도급 대금 지급 기일',    topic: '계약' },
  { text: '안전모 착용 의무 구역',    topic: '안전' },
  { text: '냉동 창고 결로 방지',      topic: '설비' },
  { text: '전력 사용량 피크 시간',    topic: '에너지' },
  { text: '용수 재활용 처리 공정',    topic: '환경' },
  { text: '품질 검사 샘플링 비율',    topic: '품질' },
  { text: '반품 처리 승인 권한',      topic: '물류' },
];

/* Korean 초성 extraction, used to build 초성 queries from a needle. */
const CHO = ['ㄱ','ㄲ','ㄴ','ㄷ','ㄸ','ㄹ','ㅁ','ㅂ','ㅃ','ㅅ','ㅆ','ㅇ','ㅈ','ㅉ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];
function initials(text) {
  let out = '';
  for (const ch of text) {
    const c = ch.charCodeAt(0);
    if (c >= 0xAC00 && c <= 0xD7A3) out += CHO[Math.floor((c - 0xAC00) / 588)];
    else if (/[a-z0-9]/i.test(ch)) out += ch.toLowerCase();
  }
  return out;
}

/* A single-character substitution that keeps the word readable as a typo. */
function typo(text, rand) {
  const idx = [];
  for (let i = 0; i < text.length; i++) if (/[가-힣]/.test(text[i])) idx.push(i);
  if (!idx.length) return text;
  const at = idx[Math.floor(rand() * idx.length)];
  const pool = '가나다라마바사아자차카타파하거너더러머버서어저처커터퍼허';
  const rep = pool[Math.floor(rand() * pool.length)];
  return text.slice(0, at) + rep + text.slice(at + 1);
}

function buildCorpus(seed = 20261225) {
  const rand = rng(seed);
  const records = [];
  const needles = [];

  NEEDLES.forEach((n, i) => {
    const key = 'conv-' + String(i + 1).padStart(3, '0');
    const providers = ['chatllm', 'chatgpt', 'claude', 'gemini', 'deepseek', 'grok'];
    const provider = providers[i % providers.length];
    const msgCount = 6 + Math.floor(rand() * 8);
    const plantAt = 1 + Math.floor(rand() * (msgCount - 2));
    /* A second, later mention in the same conversation: this is what makes
       fragmentation measurable. One conversation, two hits, one card. */
    const plantAt2 = Math.min(msgCount - 1, plantAt + 2 + Math.floor(rand() * 3));

    const messages = [];
    for (let m = 0; m < msgCount; m++) {
      const role = m % 2 === 0 ? 'user' : 'assistant';
      const base = role === 'user'
        ? FILLER_USER[Math.floor(rand() * FILLER_USER.length)]
        : FILLER_ASSISTANT[Math.floor(rand() * FILLER_ASSISTANT.length)];
      let text = base;
      if (m === plantAt) text = n.text + ' 관련해서 정리한 내용입니다. ' + base;
      else if (m === plantAt2) text = base + ' 앞서 말한 ' + n.text + ' 건은 그대로 유지합니다.';
      else if (rand() < 0.25) text = base + ' ' + n.topic + ' 쪽 자료도 같이 보면 좋겠습니다.';
      messages.push({ index: m, role, text, uid: key + '-' + m });
    }

    records.push({
      key, provider,
      title: n.topic + ' 정리 ' + (i + 1),
      projectName: rand() < 0.3 ? '업무' : '',
      url: 'https://example.invalid/' + key,
      updated: '2026-11-' + String(1 + (i % 28)).padStart(2, '0') + 'T09:00:00Z',
      complete: true,
      messages,
    });

    needles.push({
      key, needle: n.text, topic: n.topic,
      /* Query families derived from the needle. */
      queries: [
        { kind: 'exact',       q: n.text },
        { kind: 'nospace',     q: n.text.replace(/\s+/g, '') },
        { kind: 'substring',   q: n.text.split(' ')[0] },
        /* v1.5.21: measured with the settings a reader actually has. The old
           line forced fuzzy:true, so the harness never exercised the automatic
           fallback and reported a number no user could reproduce. */
        { kind: 'typo',        q: typo(n.text, rand) },
        { kind: 'initial',     q: initials(n.text) },
        { kind: 'wildcard',    q: n.text.split(' ')[0] + '*' },
        { kind: 'quoted',      q: '"' + n.text + '"' },
      ],
    });
  });

  /* Distractor conversations that share topic words but never the needle. */
  for (let d = 0; d < 60; d++) {
    const key = 'dist-' + String(d + 1).padStart(3, '0');
    const msgCount = 4 + Math.floor(rand() * 6);
    const messages = [];
    for (let m = 0; m < msgCount; m++) {
      const role = m % 2 === 0 ? 'user' : 'assistant';
      const base = role === 'user'
        ? FILLER_USER[Math.floor(rand() * FILLER_USER.length)]
        : FILLER_ASSISTANT[Math.floor(rand() * FILLER_ASSISTANT.length)];
      const topic = NEEDLES[Math.floor(rand() * NEEDLES.length)].topic;
      messages.push({ index: m, role, text: base + ' ' + topic + ' 얘기였지', uid: key + '-' + m });
    }
    records.push({
      key, provider: 'chatllm', title: '잡담 ' + (d + 1), projectName: '',
      url: 'https://example.invalid/' + key, updated: '2026-10-01T09:00:00Z',
      complete: true, messages,
    });
  }

  return { records, needles };
}

module.exports = { buildCorpus, initials, typo, rng, NEEDLES };
