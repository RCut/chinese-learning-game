/*
 * Learning journey — fresh sentences.
 *
 * The sentences written by hand in data/journey.js are the same every time. To make the exercises and tests worth doing
 * more than once — and to make you *think* in the language instead of remembering one fixed sentence — each unit also has
 * a few TEMPLATES. Every exercise run fills them with new random values (other numbers, other drinks, other times…),
 * so the sentence is new each time but built only from words and grammar the unit (or an earlier one) has taught.
 *
 *   MSC.data.journeyGen.templates[unitId] = [ { zh, en, slots, distinct? }, … ]
 *     zh / en    sentence with {slot} placeholders ({slot.field} reads another field of the chosen item)
 *     slots      name → one of
 *                  [ { zh, en, …extra fields }, … ]            pick one item
 *                  { num: [a, b], liang?, unit? }               a number a…b (liang: 2 is 两 before a measure word;
 *                                                               unit: ['cup', 'cups'] adds the noun to the English)
 *                  { digits: [3, 4, 4] }                        a phone number in groups
 *                  { clock: true }                              a time of day (三点半 → 3:30)
 *     distinct   slot names whose picks must differ
 *   MSC.data.journeyGen.make(unitId)            → one fresh { hanzi, english, tpl } or null
 *   MSC.data.journeyGen.near(inst, k)           → up to k other sentences from the same template that differ in one detail
 *                                                 (the wrong options of "which one did you hear?")
 *   MSC.data.journeyGen.known(unitId)           → templates usable in this unit (its own and earlier units')
 *
 * tools/check-data.js samples every template hundreds of times and checks that the Chinese only uses words taught so far.
 */
(function (MSC) {
  const D = (MSC.data = MSC.data || {});
  const G = (D.journeyGen = {});
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const DIG = '零一二三四五六七八九';
  const zhNum = (n) => (n < 10 ? DIG[n] : n < 20 ? `十${n % 10 ? DIG[n % 10] : ''}` : `${DIG[Math.floor(n / 10)]}十${n % 10 ? DIG[n % 10] : ''}`);
  const o = (zh, en, extra) => Object.assign({ zh, en }, extra || {});

  // ───────── building blocks ─────────
  const NAMES = [o('小明', 'Xiao Ming'), o('小红', 'Xiao Hong'), o('小李', 'Xiao Li'), o('小王', 'Xiao Wang')];
  const PERSON = [o('他', 'He', { be: 'is' }), o('她', 'She', { be: 'is' })];
  const ROLE = [o('老师', 'teacher'), o('学生', 'student'), o('朋友', 'friend')];
  const DRINK = [o('咖啡', 'coffee'), o('茶', 'tea'), o('水', 'water'), o('牛奶', 'milk')];
  const FOOD = [o('米饭', 'rice'), o('面条儿', 'noodles'), o('面包', 'bread'), o('饺子', 'dumplings'), o('包子', 'buns')];
  const COUNTED = [o('包子', 'buns'), o('饺子', 'dumplings'), o('面包', 'loaves of bread')];
  const KIN = [o('哥哥', 'an older brother'), o('姐姐', 'an older sister'), o('弟弟', 'a younger brother'), o('妹妹', 'a younger sister')];
  const KINPL = [o('哥哥', 'older brothers'), o('姐姐', 'older sisters'), o('弟弟', 'younger brothers'), o('妹妹', 'younger sisters')];
  const FAM = [o('爸爸', 'dad'), o('妈妈', 'mum'), o('哥哥', 'older brother'), o('姐姐', 'older sister'), o('弟弟', 'younger brother'), o('妹妹', 'younger sister')];
  const GOODS = [o('苹果', 'apple'), o('面包', 'bread'), o('包子', 'bun'), o('饺子', 'dumpling'), o('牛奶', 'milk')];
  const PLACE = [o('学校', 'school', { to: 'to school', at: 'at school' }), o('商店', 'the shop', { to: 'to the shop', at: 'at the shop' }), o('家', 'home', { to: 'home', at: 'at home' })];
  const WHEN = [o('今天', 'today', { c: 'this' }), o('明天', 'tomorrow', { c: 'tomorrow' })];
  const PART = [o('早上', 'morning', { in: 'in the morning' }), o('下午', 'afternoon', { in: 'in the afternoon' }), o('晚上', 'evening', { in: 'in the evening' })];
  const TO = PLACE.slice(0, 2);
  const WEEK = [o('一', 'Monday'), o('二', 'Tuesday'), o('三', 'Wednesday'), o('四', 'Thursday'), o('五', 'Friday'), o('六', 'Saturday')];
  const HOT = [o('热', 'hot'), o('冷', 'cold')];
  const ADJ = [o('漂亮', 'pretty'), o('好看', 'nice-looking'), o('高兴', 'happy')];

  const T = (zh, en, slots, distinct) => ({ zh, en, slots: slots || {}, distinct });
  const u = {};

  u.l1u1 = [
    T('我叫{n}。', 'My name is {n.en}.', { n: NAMES }),
    T('{p}是{r}。', '{p.en} is a {r.en}.', { p: PERSON, r: ROLE }),
    T('{p}不是{r}。', '{p.en} is not a {r.en}.', { p: PERSON, r: ROLE }),
    T('你是{r}吗？', 'Are you a {r.en}?', { r: ROLE }),
    T('{n}是我朋友。', '{n.en} is my friend.', { n: NAMES }),
    T('{n}是{r}，{m}也是{r}。', '{n.en} is a {r.en}, and {m.en} is a {r.en} too.', { n: NAMES, m: NAMES, r: ROLE }, ['n', 'm']),
    T('我不是{r}，我是{s}。', 'I am not a {r.en}, I am a {s.en}.', { r: ROLE, s: ROLE }, ['r', 's']),
  ];
  u.l1u2 = [
    T('我{n}岁。', 'I am {n} years old.', { n: { num: [11, 69] } }),
    T('{p}{n}岁。', '{p.en} is {n} years old.', { p: PERSON, n: { num: [11, 99] } }),
    T('{m}{n}岁。', '{m.en} is {n} years old.', { m: NAMES, n: { num: [11, 80] } }),
    T('我{n}岁，你几岁？', 'I am {n}. How old are you?', { n: { num: [11, 69] } }),
    T('你{n}岁吗？', 'Are you {n} years old?', { n: { num: [11, 69] } }),
    T('我朋友的电话是{d}。', 'My friend’s phone number is {d}.', { d: { digits: [3, 4, 4] } }),
    T('我的电话是{d}。', 'My phone number is {d}.', { d: { digits: [3, 4, 4] } }),
    T('你的电话是{d}。', 'Your phone number is {d}.', { d: { digits: [3, 4, 4] } }),
  ];
  u.l1u3 = [
    T('我要{c}杯{d}。', 'I would like {c} of {d.en}.', { c: { num: [1, 6], liang: true, unit: ['cup', 'cups'] }, d: DRINK }),
    T('请给我{c}杯{d}。', 'Please give me {c} of {d.en}.', { c: { num: [1, 6], liang: true, unit: ['cup', 'cups'] }, d: DRINK }),
    T('可以给我{c}杯{d}吗？', 'Could you give me {c} of {d.en}?', { c: { num: [1, 5], liang: true, unit: ['cup', 'cups'] }, d: DRINK }),
    T('我不要{d}，谢谢。', 'No {d.en}, thank you.', { d: DRINK }),
    T('{c}杯{d}，{e}杯{f}。', '{c} of {d.en} and {e} of {f.en}.', { c: { num: [1, 4], liang: true, unit: ['cup', 'cups'] }, e: { num: [1, 4], liang: true, unit: ['cup', 'cups'] }, d: DRINK, f: DRINK }, ['d', 'f']),
    T('你喝{d}吗？', 'Do you drink {d.en}?', { d: DRINK }),
  ];
  u.l1u4 = [
    T('我想吃{f}。', 'I feel like {f.en}.', { f: FOOD }),
    T('你喜欢{f}吗？', 'Do you like {f.en}?', { f: FOOD }),
    T('我要{c}个{f}。', 'I would like {c} {f.en}.', { c: { num: [1, 8], liang: true }, f: COUNTED }),
    T('{p}喜欢{f}。', '{p.en} likes {f.en}.', { p: PERSON, f: FOOD }),
    T('我们吃{f}吧！', 'Let’s eat {f.en}!', { f: FOOD }),
    T('我会做{f}。', 'I can make {f.en}.', { f: [o('饺子', 'dumplings'), o('面包', 'bread'), o('面条儿', 'noodles'), o('包子', 'buns')] }),
    T('{f}很好吃。', '{f.en} is tasty.', { f: [o('饺子', 'Dumplings'), o('面包', 'Bread'), o('面条儿', 'Noodles'), o('包子', 'Buns'), o('米饭', 'Rice')] }),
  ];
  u.l1u5 = [
    T('我有{k}。', 'I have {k.en}.', { k: KIN }),
    T('我没有{k}。', 'I do not have {k.en}.', { k: KIN }),
    T('我家有{n}口人。', 'There are {n} people in my family.', { n: { num: [3, 8] } }),
    T('我有{c}个{k}。', 'I have {c} {k.en}.', { c: { num: [2, 4], liang: true }, k: KINPL }),
    T('你有{k}吗？', 'Do you have {k.en}?', { k: KIN }),
    T('我{x}{n}岁。', 'My {x.en} is {n}.', { x: FAM, n: { num: [11, 59] } }),
    T('我爸爸和妈妈都是{r}。', 'My dad and mum are both {r.en}s.', { r: [o('老师', 'teacher'), o('学生', 'student')] }),
  ];
  u.l1u6 = [
    T('这个{g}{n}块钱。', 'This is {n} yuan.', { g: GOODS.slice(0, 4), n: { num: [2, 60] } }),
    T('苹果{n}块钱一斤。', 'Apples are {n} yuan a jin.', { n: { num: [2, 20] } }),
    T('我买{n}斤苹果。', 'I will buy {n} jin of apples.', { n: { num: [1, 9], liang: true } }),
    T('这个{g}多少钱？', 'How much is this {g.en}?', { g: GOODS.slice(0, 4) }),
    T('{n}块钱，太{j}了！', '{n} yuan — too {j.en}!', { n: { num: [11, 90] }, j: [o('贵', 'expensive')] }),
    T('太{j}了！', '{j.en}!', { j: [o('贵', 'Too expensive'), o('好吃', 'So tasty'), o('好', 'So good')] }),
    T('我买{c}个{g}，{n}块钱。', 'I buy {c} {g.en} for {n} yuan.', { c: { num: [2, 6], liang: true }, g: COUNTED, n: { num: [5, 40] } }),
  ];
  u.l1u7 = [
    T('我去{p}。', 'I am going {p.to}.', { p: TO }),
    T('我在{p}。', 'I am {p.at}.', { p: PLACE }),
    T('{p}在{q}旁边。', 'The {p.en} is next to the {q.en}.', { p: [PLACE[0], PLACE[1]], q: [PLACE[0], PLACE[1]] }, ['p', 'q']),
    T('我们一起去{p}吧！', 'Let’s go {p.to} together!', { p: TO }),
    T('{x}在这儿，{y}在那儿。', '{x.en} is here and {y.en} is there.', { x: [o('茶', 'the tea'), o('水', 'the water')], y: [o('面包', 'the bread'), o('苹果', 'the apples')] }),
    T('你来{p}吗？', 'Are you coming to {p.en}?', { p: [PLACE[0], PLACE[1]] }),
  ];
  u.l1u8 = [
    T('现在{t}。', 'It is {t} now.', { t: { clock: true } }),
    T('我{d}{a}{t}去{p}。', 'I am going {p.to} {d.c} {a.en} at {t}.', { d: WHEN, a: PART, t: { clock: true }, p: TO }),
    T('今天星期{w}。', 'Today is {w.en}.', { w: WEEK }),
    T('明天星期{w}，{d}见！', 'Tomorrow is {w.en}. See you {d.en}!', { w: WEEK, d: [o('明天', 'tomorrow')] }),
    T('你{d}{a}能来吗？', 'Can you come {d.c} {a.en}?', { d: WHEN, a: PART }),
    T('{a}{t}见！', 'See you {a.in} at {t}!', { a: PART, t: { clock: true } }),
  ];
  u.l1u9 = [
    T('今天天气很{h}。', 'The weather is {h.en} today.', { h: HOT }),
    T('今天天气真{h}！', 'The weather is really {h.en} today!', { h: HOT }),
    T('今天太{h}了！', 'It is too {h.en} today!', { h: HOT }),
    T('你的衣服很{a}！', 'Your clothes are {a.en}!', { a: ADJ.slice(0, 2) }),
    T('我今天真高兴！', 'I am so happy today!', {}),
    T('明天天气很{h}，我们去{p}吧。', 'It will be {h.en} tomorrow, let’s go {p.to}.', { h: HOT, p: TO }),
  ];
  u.l1u10 = [
    T('我{d}去{p}买{g}。', 'I am going {p.to} {d.en} to buy {g.en}.', { d: WHEN, p: TO, g: [o('水果', 'fruit'), o('苹果', 'apples'), o('面包', 'bread'), o('牛奶', 'milk')] }),
    T('{a}{t}我想去{p}喝{x}。', '{a.in} at {t} I want to go {p.to} for {x.en}.', { a: PART, t: { clock: true }, p: [PLACE[1]], x: [o('咖啡', 'coffee'), o('茶', 'tea')] }),
    T('我{c}岁，我家有{n}口人。', 'I am {c} years old and there are {n} people in my family.', { c: { num: [11, 60] }, n: { num: [3, 8] } }),
    T('我想买{c}斤苹果，{n}块钱。', 'I want to buy {c} jin of apples for {n} yuan.', { c: { num: [1, 9], liang: true }, n: { num: [5, 60] } }),
    T('{d}{a}{t}，我们在{p}见。', '{d.c} {a.en} at {t}, we meet {p.at}.', { d: WHEN, a: PART, t: { clock: true }, p: [PLACE[0], PLACE[1]] }),
  ];

  G.templates = u;
  const order = ['l1u1', 'l1u2', 'l1u3', 'l1u4', 'l1u5', 'l1u6', 'l1u7', 'l1u8', 'l1u9', 'l1u10'];
  /** templates usable in a unit: its own, plus (so older material keeps coming back in new clothes) a share of earlier units' */
  G.known = (id) => { const i = order.indexOf(id); return i < 0 ? [] : order.slice(0, i + 1).flatMap((x) => (u[x] || []).map((t) => ({ t, own: x === id }))); };

  // ───────── filling a template ─────────
  const draw = (spec, name, t) => {
    if (Array.isArray(spec)) return pick(spec);
    if (spec.num) { const n = rnd(spec.num[0], spec.num[1]); return numItem(n, spec); }
    if (spec.digits) {
      const groups = spec.digits.map((k, gi) => Array.from({ length: k }, (_, i) => (gi === 0 && i === 0 ? 1 : rnd(0, 9))));
      return { zh: groups.map((g) => g.map((d) => DIG[d]).join('')).join('，'), en: groups.map((g) => g.join('')).join(' '), digits: groups };
    }
    if (spec.clock) { const h = rnd(2, 12), m = pick([0, 30, 30, 5, 10, 15, 20, 25, 40, 45, 50]); return clockItem(h, m); }
    return { zh: '', en: '' };
  };
  const numItem = (n, spec) => {
    const zh = spec.liang && n === 2 ? '两' : zhNum(n);
    const en = spec.unit ? `${n} ${n === 1 ? spec.unit[0] : spec.unit[1]}` : String(n);
    return { zh, en, n };
  };
  const clockItem = (h, m) => ({ zh: `${h === 2 ? '两' : zhNum(h)}点${m === 0 ? '' : m === 30 ? '半' : `${m < 10 ? '零' : ''}${zhNum(m)}分`}`, en: `${h}:${String(m).padStart(2, '0')}`, h, m });
  const fill = (text, vals, lang) => text.replace(/\{(\w+)(?:\.(\w+))?\}/g, (_, k, f) => { const v = vals[k]; if (!v) return ''; if (f) return v[f] == null ? '' : v[f]; return lang === 'zh' ? v.zh : v.en; });
  const cap = (x) => x.charAt(0).toUpperCase() + x.slice(1);
  const build = (t, vals) => ({ hanzi: fill(t.zh, vals, 'zh'), english: cap(fill(t.en, vals, 'en')), tpl: t, vals, digits: Object.values(t.slots).some((x) => x.digits) });
  const sample = (t) => {
    for (let tries = 0; tries < 20; tries++) {
      const vals = {}; Object.keys(t.slots).forEach((k) => { vals[k] = draw(t.slots[k], k, t); });
      if ((t.distinct || []).some((a, i) => (t.distinct || []).slice(i + 1).some((b) => vals[a] && vals[b] && vals[a].zh === vals[b].zh))) continue;
      return vals;
    }
    return null;
  };
  /** one fresh sentence for a unit; the unit's own templates are twice as likely as earlier units' */
  G.make = (id, avoid) => {
    const pool = G.known(id); if (!pool.length) return null;
    const weighted = pool.flatMap((x) => (x.own ? [x, x, x] : [x]));
    for (let tries = 0; tries < 30; tries++) {
      const t = pick(weighted).t, vals = sample(t); if (!vals) continue;
      const inst = build(t, vals);
      if (!avoid || !avoid.has(inst.hanzi)) return inst;
    }
    return null;
  };
  // a near-miss: change just one slot (or swap a number's digits) so you must listen/read carefully
  const nearNum = (n, spec) => {
    const [a, b] = spec.num; const c = new Set();
    const sw = (n % 10) * 10 + Math.floor(n / 10); if (n >= 10 && sw !== n) c.add(sw);
    [n + 1, n - 1, n + 10, n - 10, n + 2, n - 2].forEach((x) => c.add(x));
    const ok = [...c].filter((x) => x >= a && x <= b && x !== n && x >= 1);
    return ok.length ? pick(ok) : rnd(a, b);
  };
  G.near = (inst, k) => {
    const out = [], seen = new Set([inst.hanzi, inst.english]);
    const t = inst.tpl, names = Object.keys(t.slots);
    for (let tries = 0; tries < 60 && out.length < k && names.length; tries++) {
      const vals = Object.assign({}, inst.vals), name = pick(names), spec = t.slots[name];
      if (spec.num) vals[name] = numItem(nearNum(vals[name].n, spec), spec);
      else if (spec.digits) { const g = vals[name].digits.map((x) => x.slice()); const gi = rnd(0, g.length - 1), di = rnd(gi === 0 ? 1 : 0, g[gi].length - 1); g[gi][di] = (g[gi][di] + rnd(1, 9)) % 10; vals[name] = { zh: g.map((x) => x.map((d) => DIG[d]).join('')).join('，'), en: g.map((x) => x.join('')).join(' '), digits: g }; }
      else if (spec.clock) { const v = vals[name], hh = (x) => ((x + 9) % 11) + 2; vals[name] = pick([clockItem(hh(v.h + 1), v.m), clockItem(hh(v.h - 1), v.m), clockItem(v.h, v.m === 0 ? 30 : v.m === 30 ? 0 : v.m + 5 > 55 ? v.m - 5 : v.m + 5)]); }
      else vals[name] = pick(spec);
      if ((t.distinct || []).some((a, i) => (t.distinct || []).slice(i + 1).some((b) => vals[a] && vals[b] && vals[a].zh === vals[b].zh))) continue;
      const s = build(t, vals);
      if (seen.has(s.hanzi) || seen.has(s.english)) continue;
      seen.add(s.hanzi); seen.add(s.english); out.push(s);
    }
    return out;
  };
  G.zhNum = zhNum;
})((window.MSC = window.MSC || {}));
