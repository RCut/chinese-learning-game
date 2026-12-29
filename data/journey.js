/*
 * JOURNEY — the learning journey: a short, linear path of units (the open world is the free-roaming alternative).
 *
 * One unit = one situation, ~10–14 words, a few phrases, one grammar point and a handful of simple characters:
 *   Meet → Listen → Say → Write → Use → Test (pass at 70%), then the next unit, which builds on the earlier ones.
 *
 *   id, level, title, blurb, goal    what the unit is about (English)
 *   chapter      the phrase-book chapter its phrases go into (data/phrases.js; phrases not there yet are added automatically)
 *   npc          { id, name, hanzi }   who you meet (id = a sprite on the street / in the shops)
 *   words[]      the NEW words of this unit (every one must be in the dictionary). Words of earlier units may be used freely.
 *   scene[]      the "Meet" conversation: { who: 'npc' | 'you', hanzi, english }  — only words of this and earlier units
 *   phrases[]    { hanzi, english } sentences to say and build. Same vocabulary rule as the scene.
 *   dialogues[]  short overheard conversations that use the unit's words in another situation:
 *                { title, lines: [{ who: a key of `speakers`, hanzi, english }], question: { english, options: [right, wrong, wrong] } }
 *                (same vocabulary rule; the first option is the right answer — the game shuffles them)
 *                optional pick: { english, right: [words], wrong: [words] } — a "tap all that fit" question with
 *                words of this or earlier units (the game asks it or `question`, at random)
 *   wild         true → the exercises include “characters in the wild”: sentences where the characters you have written come bare,
 *                every other word with its pinyin, and you pick the meaning (or the reply). Units 1–3 so far.
 *   tips[]       up to 3 real-life tips { about, title, text, examples?, list? } — the 💡 shows where `about` first appears
 *   grammar      { about, title, text, examples: [{ hanzi, english }] } — or a list of them when a unit teaches more than one point.
 *                `about` is a word/phrase from the scene or a conversation: the grammar frame appears right after the first line that says it
 *                (never two frames on the same line — a later point moves to the next line). All of them are collected in the notebook's Grammar tab.
 *   core[]       characters you write in this unit and are tested on (2–4; each must be a building block or made of earlier ones;
 *                a unit may set coreMax to allow more — the Numbers unit makes all of 一…十 mandatory)
 *   extra[]      optional characters that appear in this unit's words (bonus, never tested)
 *   ready        false → shown on the path as "coming soon"
 *
 * Earlier units' words may appear only where it is natural for this situation (no drills of old material).
 * Names (see `names`) may appear in sentences. Run `node tools/check-data.js` after editing: it checks every rule above.
 */
(function (MSC) {
  MSC.data = MSC.data || {};
  const XH = { id: 'xiaohong', name: 'Xiao Hong', hanzi: '小红' };
  const XL = { id: 'friend', name: 'Xiao Li', hanzi: '小李' };
  const BA = { id: 'barista', name: 'Barista Lin', hanzi: '林老板' };
  const GR = { id: 'grocer', name: 'the shopkeeper', hanzi: '老板' };

  MSC.data.journey = {
    levels: [
      { level: 1, title: 'Level 1 · First steps', blurb: 'Greetings, numbers, food, family, prices, places, time — everyday life with your first ~150 words.' },
      { level: 2, title: 'Level 2 · Everyday life', blurb: 'School, routines, clothes, getting around, weather, health, plans.' },
    ],
    names: ['小明', '小红', '小李', '小王'],     // proper names that may appear in sentences
    /** who speaks in the short dialogues (hanzi → English) */
    speakers: { '小明': 'Xiao Ming', '小红': 'Xiao Hong', '小李': 'Xiao Li', '小王': 'Xiao Wang', '老板': 'the owner', '妈妈': 'Mum', '老师': 'the teacher' },
    units: [
      // ───────────── Level 1 ─────────────
      {
        id: 'l1u1', wild: true, level: 1, chapter: 'introductions', title: 'Hello', blurb: 'Greet someone, tell your name and say who people are.', goal: 'Introduce yourself to a new classmate.',
        npc: XH,
        words: ['你好', '你', '我', '他', '她', '好', '吗', '呢', '也', '很', '叫', '什么', '名字', '是', '不', '谁', '老师', '学生', '朋友', '谢谢', '再见'],
        scene: [
          { who: 'npc', hanzi: '你好！', english: 'Hello!' },
          { who: 'you', hanzi: '你好！', english: 'Hello!' },
          { who: 'npc', hanzi: '我叫小红。你叫什么名字？', english: 'My name is Xiao Hong. What is your name?' },
          { who: 'you', hanzi: '我叫小明。你是老师吗？', english: 'I am Xiao Ming. Are you a teacher?' },
          { who: 'npc', hanzi: '不是，我是学生。你呢？', english: 'No, I am a student. And you?' },
          { who: 'you', hanzi: '我也是学生。', english: 'I am a student too.' },
          { who: 'npc', hanzi: '很好！再见！', english: 'Great! Bye!' },
          { who: 'you', hanzi: '再见！', english: 'Bye!' },
        ],
        phrases: [
          { hanzi: '你叫什么名字？', english: 'What is your name?' },
          { hanzi: '我叫小明。', english: 'My name is Xiao Ming.' },
          { hanzi: '我是学生。你呢？', english: 'I am a student. And you?' },
          { hanzi: '我也是学生。', english: 'I am a student too.' },
          { hanzi: '她是我朋友。', english: 'She is my friend.' },
          { hanzi: '他是谁？', english: 'Who is he?' },
          { hanzi: '我很好，谢谢。', english: 'I am well, thank you.' },
        ],
        dialogues: [
          { title: 'Who is she?', lines: [
            { who: '小明', hanzi: '她是谁？', english: 'Who is she?' },
            { who: '小红', hanzi: '她是我朋友。', english: 'She is my friend.' },
            { who: '小明', hanzi: '她叫什么名字？', english: 'What is her name?' },
            { who: '小红', hanzi: '她叫小李。她是老师。', english: 'Her name is Xiao Li. She is a teacher.' } ],
            question: { english: 'Who is Xiao Li?', options: ['Xiao Hong’s friend, a teacher', 'Xiao Hong’s teacher, not a friend', 'A student'] } },
          { title: 'An old friend', lines: [
            { who: '小王', hanzi: '小明！你好吗？', english: 'Xiao Ming! How are you? (they have not met for a long time)' },
            { who: '小明', hanzi: '我很好，谢谢！你呢？', english: 'I am well, thanks! And you?' },
            { who: '小王', hanzi: '我也很好。', english: 'I am well too.' } ],
            question: { english: 'How is Xiao Wang?', options: ['Well too', 'Not well', 'He does not say'] } },
        ],
        grammar: [
          { about: '吗', title: 'Questions with 吗 and 呢, and 是 / 不是', text: 'Put 吗 at the end of a statement to make a yes/no question. 呢 bounces a question back: 你呢？ = “and you?”. 是 is “to be” — say 不是 for “am not / is not”.',
          examples: [{ hanzi: '你是老师吗？', english: 'Are you a teacher?' }, { hanzi: '我不是老师。', english: 'I am not a teacher.' }, { hanzi: '我是学生，你呢？', english: 'I am a student, and you?' }] },
          { about: '我朋友', title: '我朋友 — “my friend”, with nothing in between', text: 'To say “my friend” or “my teacher”, put 我 straight in front: 我朋友, 我老师. Chinese needs no extra word for people close to you (a longer word, 的, comes later, in the next unit). 她, 他 and 你 work the same way.',
          examples: [{ hanzi: '她是我朋友。', english: 'She is my friend.' }, { hanzi: '他是我老师。', english: 'He is my teacher.' }, { hanzi: '我朋友是学生。', english: 'My friend is a student.' }] }
        ],
        tips: [
          { about: '不', title: 'No word for “yes” and “no”', text: 'Answer with the verb of the question: 你是老师吗？ — 是。/ 不是。 Before a 4th tone, 不 is said bú (不是 → bú shì).',
            examples: [{ hanzi: '你是学生吗？', english: 'Are you a student?' }, { hanzi: '是。', english: 'Yes (I am).' }, { hanzi: '不是。', english: 'No (I am not).' }] },
          { about: '很', title: '很 is not just “very”', text: 'An adjective does not take 是. 很 is the default link between the subject and an adjective, so 我很好 simply means “I am well” — the “very” is weak. Translating word for word from English goes wrong:',
            examples: [{ hanzi: '你很漂亮。', english: 'You are beautiful.' }, { hanzi: '你是漂亮。', english: 'Word for word from English — don’t say this', bad: true }] },
          { about: '你好吗', title: '你好吗 and more ways to greet', text: '你好吗？ is an everyday “How are you?” — you will hear it all the time, and 我很好，谢谢。你呢？ is the usual answer. Here are more greetings to mix in:',
            list: [{ when: 'Anyone, any time', hanzi: '你好！', english: 'Hello (more respectful: 您好)' }, { when: 'Asking after someone', hanzi: '你好吗？', english: 'How are you?' }, { when: 'Answering', hanzi: '我很好，谢谢。你呢？', english: 'I am well, thanks. And you?' }, { when: 'Morning', hanzi: '早上好！', english: 'Good morning!' }, { when: 'Friends you see often', hanzi: '嗨！吃了吗？', english: 'Hi! Have you eaten? (a greeting, not an invitation)' }, { when: 'After a long time', hanzi: '好久不见！', english: 'Long time no see!' }, { when: 'Leaving', hanzi: '再见！', english: 'Goodbye!' }] },
        ],
        core: ['口', '不', '见'], extra: ['好', '叫', '名', '什', '么', '他', '她', '也'],
      },
      {
        id: 'l1u2', wild: true, level: 1, chapter: 'introductions', title: 'Numbers', blurb: 'Numbers to 99: ages and phone numbers.', goal: 'Swap ages and phone numbers with Xiao Hong.',
        npc: XH,
        words: ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '几', '岁', '多', '大', '多少', '的', '电话'],
        scene: [
          { who: 'npc', hanzi: '小明，你多大？', english: 'Xiao Ming, how old are you?' },
          { who: 'you', hanzi: '我二十五岁。你呢？', english: 'I am twenty-five. And you?' },
          { who: 'npc', hanzi: '我二十二岁。', english: 'I am twenty-two.' },
          { who: 'npc', hanzi: '你的电话是多少？', english: 'What is your phone number?' },
          { who: 'you', hanzi: '一三九，八七六五，四三二一。', english: '139 8765 4321.' },
          { who: 'npc', hanzi: '谢谢！我的是一三八，零零九九，五六七八。', english: 'Thanks! Mine is 138 0099 5678.' },
        ],
        phrases: [
          { hanzi: '你多大？', english: 'How old are you?' },
          { hanzi: '我二十五岁。', english: 'I am twenty-five.' },
          { hanzi: '你几岁？', english: 'How old are you? (to a child)' },
          { hanzi: '你的电话是多少？', english: 'What is your phone number?' },
          { hanzi: '我的电话是一三九，八七六五，四三二一。', english: 'My phone number is 139 8765 4321.' },
        ],
        dialogues: [
          { title: 'A new student', lines: [
            { who: '老师', hanzi: '你叫什么名字？', english: 'What is your name?' },
            { who: '小王', hanzi: '我叫小王。', english: 'My name is Xiao Wang.' },
            { who: '老师', hanzi: '你多大？', english: 'How old are you?' },
            { who: '小王', hanzi: '我十九岁。', english: 'I am nineteen.' } ],
            question: { english: 'How old is Xiao Wang?', options: ['19', '9', '90'] } },
          { title: 'A little boy', lines: [
            { who: '小红', hanzi: '你好！你几岁？', english: 'Hello! How old are you?' },
            { who: '小李', hanzi: '他四岁。', english: 'He is four.' },
            { who: '小红', hanzi: '他叫什么名字？', english: 'What is his name?' },
            { who: '小李', hanzi: '他叫大大。', english: 'His name is Dada.' } ],
            question: { english: 'How old is the boy?', options: ['4', '10', '14'] } },
        ],
        grammar: [
          { about: '二十', title: 'Numbers 11–99 and asking “how many / how old”', text: 'Ten + a digit is 11–19 (十一), a digit + ten is a multiple of ten (二十), and the rest follows (二十五). Phone numbers are read digit by digit. 几 asks about a small number, 多少 about any number.',
          examples: [{ hanzi: '十五', english: '15' }, { hanzi: '九十九', english: '99' }, { hanzi: '你几岁？', english: 'How old are you? (child)' }, { hanzi: '你的电话是多少？', english: 'What is your phone number?' }] },
          { about: '的', title: '的 — whose it is', text: 'Put 的 after a person to say whose something is: 我的 (my, mine), 你的 (your), 她的 (her). The thing comes after it. With family and close friends it is often dropped: 我妈妈.',
          examples: [{ hanzi: '我的电话', english: 'my phone number' }, { hanzi: '你的名字', english: 'your name' }, { hanzi: '她的电话是多少？', english: 'What is her phone number?' }] },
        ],
        tips: [
          { about: '多大', title: 'Asking age: 几 or 多大?', text: '几岁 expects a small number, so it is for children. For adults and people your age ask 你多大？. With someone much older it is often better not to ask at all.' },
          { about: '一三九', title: 'The tone of 一 changes', text: '一 is yī alone, but yí before a 4th tone (一个 yí gè) and yì before the others (一杯 yì bēi). In phone and room numbers it is often said yāo, so it is never confused with 七.' },
          { about: '二十', title: '二 or 两?', text: 'Use 二 for counting and in numbers (二十, 一二三). Before a measure word (“two cups”, “two people”) use 两 — you will meet it at the café.',
            examples: [{ hanzi: '两个人。', english: 'Two people.' }, { hanzi: '二个人。', english: 'Not with a measure word', bad: true }] },
        ],
        core: ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十'], coreMax: 10, extra: ['大', '岁', '多', '的'],
      },
      {
        id: 'l1u3', wild: true, level: 1, chapter: 'cafe', title: 'At the café', blurb: 'Order drinks, say please and thank you.', goal: 'Order a coffee from Barista Lin.',
        npc: BA,
        words: ['咖啡', '茶', '水', '牛奶', '喝', '要', '不要', '请', '给', '可以', '杯', '两', '好的', '老板', '不客气'],
        scene: [
          { who: 'npc', hanzi: '你好！你要什么？', english: 'Hello! What would you like?' },
          { who: 'you', hanzi: '老板，我要一杯咖啡。', english: 'A cup of coffee, please. (老板 = boss — what people call the owner)' },
          { who: 'npc', hanzi: '好的。要牛奶吗？', english: 'Sure. With milk?' },
          { who: 'you', hanzi: '不要，谢谢。可以给我一杯水吗？', english: 'No, thanks. Could you give me a glass of water?' },
          { who: 'npc', hanzi: '一杯咖啡，一杯水。', english: 'One coffee, one water.' },
          { who: 'you', hanzi: '谢谢！', english: 'Thank you!' },
          { who: 'npc', hanzi: '不客气！', english: 'You are welcome!' },
        ],
        phrases: [
          { hanzi: '你要什么？', english: 'What would you like?' },
          { hanzi: '我要一杯咖啡。', english: 'I would like a cup of coffee.' },
          { hanzi: '不要，谢谢。', english: 'No, thanks.' },
          { hanzi: '请给我一杯水。', english: 'Please give me a glass of water.' },
          { hanzi: '可以给我一杯水吗？', english: 'Could you give me a glass of water?' },
          { hanzi: '两杯茶。', english: 'Two cups of tea.' },
          { hanzi: '不客气！', english: 'You are welcome!' },
        ],
        dialogues: [
          { title: 'Two friends order', lines: [
            { who: '小红', hanzi: '你喝什么？', english: 'What are you drinking?' },
            { who: '小明', hanzi: '我喝茶。你呢？', english: 'Tea. And you?' },
            { who: '小红', hanzi: '我要一杯牛奶。', english: 'I would like a glass of milk.' } ],
            question: { english: 'What does Xiao Hong order?', options: ['Milk', 'Tea', 'Coffee'] },
            pick: { english: 'Which drinks do they talk about?', right: ['茶', '牛奶'], wrong: ['咖啡', '水'] } },
          { title: 'A busy morning', lines: [
            { who: '小李', hanzi: '老板，两杯咖啡！', english: 'Two coffees, please!' },
            { who: '老板', hanzi: '好的。要牛奶吗？', english: 'Sure. With milk?' },
            { who: '小李', hanzi: '一杯要，一杯不要。', english: 'One with, one without.' } ],
            question: { english: 'How many coffees have milk?', options: ['One', 'Two', 'None'] },
            pick: { english: 'What does Xiao Li order?', right: ['咖啡', '牛奶'], wrong: ['茶', '水'] } },
        ],
        grammar: [
          { about: '杯', title: 'Number + measure word + noun', text: 'Between a number and a noun Chinese needs a measure word — here 杯 (cup, glass). “Two” before a measure word is 两, not 二.',
          examples: [{ hanzi: '一杯茶', english: 'a cup of tea' }, { hanzi: '两杯咖啡', english: 'two cups of coffee' }, { hanzi: '三杯水', english: 'three glasses of water' }] },
          { about: '可以', title: '可以 — may I, could you', text: '可以 + a verb asks for permission or a favour; add 吗 to make it a question. Answer 可以 (yes) or 不可以 (no).',
          examples: [{ hanzi: '可以给我一杯水吗？', english: 'Could you give me a glass of water?' }, { hanzi: '我可以喝茶吗？', english: 'May I have some tea?' }, { hanzi: '可以。', english: 'Sure.' }] },
        ],
        tips: [
          { about: '要', title: '要 is direct — and fine', text: 'In a café 我要… is normal, not rude. Softer: 我想要… (“I would like…”). Friends order casually with 来一杯茶 (“make it a tea”). 请 is for real requests, not a word to add everywhere.' },
          { about: '杯', title: 'Measure words', text: 'Between a number and a noun there must be a measure word: 一杯茶 (a cup of tea) — never 一茶. The measure word depends on the noun: 杯 for cups and glasses, 个 for many everyday things.' },
          { about: '水', title: '喝 for drinks — and warm water', text: '喝茶，喝水，喝汤 (soup is “drunk”). 吃 is for solid food. Plain 水 in China usually means hot or warm water; many people drink it that way all year. Ask for 冰水 (ice water) if you want it cold.' },
        ],
        core: ['水', '木'], extra: ['茶', '喝', '请', '要', '杯', '牛', '奶', '咖'],
      },
      {
        id: 'l1u4', level: 1, chapter: 'cafe', title: 'Eating', blurb: 'Say you are hungry, what you want and what you like.', goal: 'Decide on lunch with Xiao Hong.',
        npc: XH,
        words: ['饿', '吃', '饭', '米饭', '面条儿', '面包', '饺子', '包子', '个', '想', '喜欢', '好吃', '我们', '吧', '会', '做', '做饭'],
        scene: [
          { who: 'npc', hanzi: '小明，你饿吗？', english: 'Xiao Ming, are you hungry?' },
          { who: 'you', hanzi: '我很饿！', english: 'I am very hungry!' },
          { who: 'npc', hanzi: '你想吃什么？', english: 'What would you like to eat?' },
          { who: 'you', hanzi: '我想吃饺子。你喜欢饺子吗？', english: 'I feel like dumplings. Do you like dumplings?' },
          { who: 'npc', hanzi: '喜欢！饺子很好吃。', english: 'Yes! Dumplings are tasty.' },
          { who: 'you', hanzi: '好，我们吃饺子吧！', english: 'OK, let’s have dumplings!' },
        ],
        phrases: [
          { hanzi: '你饿吗？', english: 'Are you hungry?' },
          { hanzi: '你想吃什么？', english: 'What would you like to eat?' },
          { hanzi: '我想吃饺子。', english: 'I would like dumplings.' },
          { hanzi: '我喜欢吃面条儿。', english: 'I like eating noodles.' },
          { hanzi: '饺子很好吃。', english: 'Dumplings are tasty.' },
          { hanzi: '我们吃饭吧！', english: 'Let’s eat!' },
          { hanzi: '你会做饺子吗？', english: 'Can you make dumplings?' },
          { hanzi: '我不会做饭。', english: 'I can’t cook.' },
        ],
        dialogues: [
          { title: 'Breakfast', lines: [
            { who: '妈妈', hanzi: '小明，你吃米饭吗？', english: 'Xiao Ming, will you have rice?' },
            { who: '小明', hanzi: '不吃，我吃面包。', english: 'No, I will have bread.' },
            { who: '妈妈', hanzi: '面包好吃吗？', english: 'Is the bread good?' },
            { who: '小明', hanzi: '很好吃！', english: 'Very tasty!' },
            { who: '妈妈', hanzi: '你会做面包吗？', english: 'Can you make bread?' },
            { who: '小明', hanzi: '不会，我会做饺子。', english: 'No, but I can make dumplings.' } ],
            question: { english: 'What does Xiao Ming eat?', options: ['Bread', 'Rice', 'Noodles'] },
            pick: { english: 'Which foods come up?', right: ['米饭', '面包'], wrong: ['饺子', '面条儿', '包子'] } },
          { title: 'At a snack stall', lines: [
            { who: '老板', hanzi: '你好！吃什么？', english: 'Hello! What will you eat?' },
            { who: '小李', hanzi: '我要两个包子，一杯茶。', english: 'Two steamed buns and a cup of tea, please.' },
            { who: '老板', hanzi: '好的！', english: 'Sure!' } ],
            question: { english: 'What does Xiao Li order?', options: ['Two buns and a tea', 'Two dumplings and a coffee', 'Noodles and water'] },
            pick: { english: 'What does Xiao Li order?', right: ['包子', '茶'], wrong: ['饺子', '面条儿', '咖啡', '米饭'] } },
        ],
        grammar: [
          { about: '想', title: '想 and 喜欢 + a verb, and 吧', text: '想 (feel like / would like to) and 喜欢 (like) go before another verb: 想吃, 喜欢喝. 吧 at the end makes a suggestion: “let’s …”.',
          examples: [{ hanzi: '我想吃面条儿。', english: 'I feel like noodles.' }, { hanzi: '我喜欢喝茶。', english: 'I like drinking tea.' }, { hanzi: '我们吃饭吧！', english: 'Let’s eat!' }] },
          { about: '会', title: '会 — can (a skill you learned)', text: '会 + a verb says you know how to do something: 我会做饺子. Its negative is 不会. Use it for skills — cooking, languages, driving.',
          examples: [{ hanzi: '你会做饺子吗？', english: 'Can you make dumplings?' }, { hanzi: '我会做饺子。', english: 'I can make dumplings.' }, { hanzi: '我不会做饭。', english: 'I can’t cook.' }] },
        ],
        tips: [
          { about: '想', title: '想 or 要?', text: '想 is “would like to / feel like” — a wish, and softer. 要 is firmer: “I want / I need / I will”. 我想吃饺子 is a wish; 我要饺子 is an order. 不想 is also the polite way to say no.' },
          { about: '好吃', title: 'The pattern 好 + verb', text: '好 + a verb means “good to …”: 好吃 (tasty), 好喝 (nice to drink), 好看 (nice to look at), 好听 (nice to hear), 好玩儿 (fun). One of the most useful patterns in Chinese.' },
          { about: '饭', title: '饭 is “rice” and “a meal”', text: '饭 is cooked rice and also a meal in general: 吃饭 = to eat, 做饭 = to cook, 米饭 = rice itself. People greet each other with 吃了吗？ — a greeting, not an invitation.' },
        ],
        core: ['米', '心'], extra: ['吃', '饭', '个', '想', '面', '包', '饺', '饿'],
      },
      {
        id: 'l1u5', level: 1, chapter: 'family', title: 'Family', blurb: 'Talk about the people in your family.', goal: 'Tell Xiao Hong about your family.',
        npc: XH,
        words: ['家', '口', '人', '爸爸', '妈妈', '哥哥', '姐姐', '弟弟', '妹妹', '有', '没有', '和', '都', '他们', '你们'],
        scene: [
          { who: 'npc', hanzi: '你家有几口人？', english: 'How many people are in your family?' },
          { who: 'you', hanzi: '四口人：爸爸，妈妈，妹妹和我。', english: 'Four: dad, mum, my younger sister and me.' },
          { who: 'npc', hanzi: '你有哥哥吗？', english: 'Do you have an older brother?' },
          { who: 'you', hanzi: '没有。你呢？', english: 'No. And you?' },
          { who: 'npc', hanzi: '我有一个哥哥和一个弟弟。', english: 'I have an older brother and a younger brother.' },
          { who: 'you', hanzi: '他们都是学生吗？', english: 'Are they both students?' },
          { who: 'npc', hanzi: '弟弟是学生，哥哥是老师。', english: 'My younger brother is a student, my older brother is a teacher.' },
        ],
        phrases: [
          { hanzi: '你家有几口人？', english: 'How many people are in your family?' },
          { hanzi: '我家有四口人。', english: 'There are four people in my family.' },
          { hanzi: '我有一个妹妹。', english: 'I have a younger sister.' },
          { hanzi: '我没有哥哥。', english: 'I do not have an older brother.' },
          { hanzi: '爸爸，妈妈和我。', english: 'Dad, mum and me.' },
          { hanzi: '我哥哥是老师。', english: 'My older brother is a teacher.' },
        ],
        dialogues: [
          { title: 'Xiao Hong’s brothers', lines: [
            { who: '小李', hanzi: '小红有姐姐吗？', english: 'Does Xiao Hong have an older sister?' },
            { who: '小明', hanzi: '没有。她有哥哥和弟弟。', english: 'No. She has an older and a younger brother.' },
            { who: '小李', hanzi: '她弟弟多大？', english: 'How old is her younger brother?' },
            { who: '小明', hanzi: '他十岁。', english: 'He is ten.' } ],
            question: { english: 'How old is Xiao Hong’s younger brother?', options: ['10', '4', '22'] },
            pick: { english: 'Which brothers and sisters does Xiao Hong have?', right: ['哥哥', '弟弟'], wrong: ['姐姐', '妹妹'] } },
          { title: 'Dinner at home', lines: [
            { who: '妈妈', hanzi: '你们饿吗？', english: 'Are you (all) hungry?' },
            { who: '小明', hanzi: '我们都很饿！', english: 'We are all very hungry!' },
            { who: '妈妈', hanzi: '好，我们吃饺子吧。', english: 'OK, let’s have dumplings.' } ],
            question: { english: 'Who is hungry?', options: ['Everyone', 'Only Xiao Ming', 'Nobody'] } },
        ],
        grammar: [
          { about: '有', title: '有 and 没有; 和 and 都', text: '有 means “to have” and “there is”. Its negative is 没有 (never 不有). 和 joins nouns (爸爸和妈妈), and 都 (“all, both”) goes before the verb.',
          examples: [{ hanzi: '我有姐姐。', english: 'I have an older sister.' }, { hanzi: '我没有弟弟。', english: 'I do not have a younger brother.' }, { hanzi: '我们都是学生。', english: 'We are all students.' }] },
          { about: '没', title: '不 or 没?', text: 'Two words for “not”. 不 is for now, the future and habits: 不是, 不喝, 不要. 没 is for 有 (没有) and for things that did not happen. 不有 is always wrong.',
          examples: [{ hanzi: '我不是老师。', english: 'I am not a teacher.' }, { hanzi: '我不喝牛奶。', english: 'I don’t drink milk.' }, { hanzi: '我没有哥哥。', english: 'I don’t have an older brother.' }] },
        ],
        tips: [
          { about: '哥哥', title: 'Older or younger?', text: 'There is no plain word for “brother” or “sister”: 哥哥 and 姐姐 are older, 弟弟 and 妹妹 are younger. To count a family use 口 (“mouths”): 你家有几口人？' },
          { about: '没有', title: '没有, never 不有', text: '有 is negated with 没: 我没有哥哥. Never 不有. 没有 also answers 有 questions: 你有姐姐吗？ 有。/ 没有。' },
          { about: '弟弟是学生', title: 'Drop the 的 with family', text: 'With close relations people leave out 的: 我妈妈, 她弟弟, 我哥哥 — not 我的妈妈. And 家 means both home and family: 我家.' },
        ],
        core: ['人', '女', '子'], extra: ['家', '爸', '妈', '哥', '姐', '弟', '妹', '有'],
      },
      {
        id: 'l1u6', level: 1, chapter: 'market', title: 'At the market', blurb: 'Ask prices, point at things and bargain.', goal: 'Buy apples without paying too much.',
        npc: GR,
        words: ['买', '钱', '块', '多少钱', '斤', '贵', '便宜', '太', '了', '太好了', '一点儿', '这', '这个', '那', '水果', '苹果'],
        scene: [
          { who: 'npc', hanzi: '你好！要什么？', english: 'Hello! What can I get you?' },
          { who: 'you', hanzi: '这个苹果多少钱一斤？', english: 'How much are these apples per jin (half a kilo)?' },
          { who: 'npc', hanzi: '五块钱一斤。', english: 'Five yuan a jin.' },
          { who: 'you', hanzi: '太贵了！便宜一点儿，好吗？', english: 'Too expensive! A bit cheaper, OK?' },
          { who: 'npc', hanzi: '好，四块。', english: 'OK, four.' },
          { who: 'you', hanzi: '太好了！我买两斤。', english: 'Great! I will take two jin.' },
          { who: 'npc', hanzi: '八块钱。谢谢！', english: 'Eight yuan. Thank you!' },
        ],
        phrases: [
          { hanzi: '多少钱？', english: 'How much is it?' },
          { hanzi: '这个多少钱？', english: 'How much is this one?' },
          { hanzi: '五块钱一斤。', english: 'Five yuan a jin.' },
          { hanzi: '太贵了！', english: 'Too expensive!' },
          { hanzi: '便宜一点儿，好吗？', english: 'A bit cheaper, OK?' },
          { hanzi: '我买两斤。', english: 'I will take two jin.' },
        ],
        dialogues: [
          { title: 'A cheap stall', lines: [
            { who: '小红', hanzi: '老板，水果便宜吗？', english: 'Is your fruit cheap?' },
            { who: '老板', hanzi: '很便宜！苹果三块钱一斤。', english: 'Very cheap! Apples are three yuan a jin.' },
            { who: '小红', hanzi: '好，我买一斤。', english: 'OK, I will take one jin.' } ],
            question: { english: 'How much are the apples here?', options: ['3 yuan a jin', '5 yuan a jin', '8 yuan a jin'] } },
          { title: 'Mum says no', lines: [
            { who: '小明', hanzi: '妈妈，我想买那个面包。', english: 'Mum, I want to buy that bread.' },
            { who: '妈妈', hanzi: '多少钱？', english: 'How much is it?' },
            { who: '小明', hanzi: '二十块。', english: 'Twenty yuan.' },
            { who: '妈妈', hanzi: '太贵了！', english: 'Too expensive!' } ],
            question: { english: 'What does Mum think?', options: ['It is too expensive', 'It is cheap', 'It looks tasty'] } },
        ],
        grammar: { about: '块', title: 'Prices, and 太…了', text: 'Prices: number + 块 (钱). The unit comes after the price: 五块钱一斤 (five yuan a jin). Wrap an adjective in 太…了 for “too …” or “so …!”.',
          examples: [{ hanzi: '十块钱', english: 'ten yuan' }, { hanzi: '太贵了！', english: 'Too expensive!' }, { hanzi: '太好了！', english: 'Great!' }] },
        tips: [
          { about: '贵', title: 'Bargaining is normal', text: 'At markets and stalls (not in big shops) people bargain. A common start is 太贵了！, then 便宜一点儿，好吗？ — “a little cheaper?”. Walking away often gets you the better price.' },
          { about: '块', title: 'Saying prices', text: '块 is what you say; 元 is what is written. A last digit after 块 means tenths: 三块五 = 3.50. A 斤 is half a kilo — fruit and vegetables are priced by the 斤.' },
          { about: '太', title: '太…了 and 不太', text: '太…了 means “too …” (太贵了) or “so …!” (太好了！). 不太 + adjective is “not very” and sounds gentler than a flat 不: 不太贵 = not too expensive.' },
        ],
        core: ['小', '少'], extra: ['买', '钱', '块', '贵', '太', '果', '这', '斤'],
      },
      {
        id: 'l1u7', level: 1, chapter: 'getting-around', title: 'Where?', blurb: 'Say where people and places are, and where you are going.', goal: 'Meet Xiao Li on the street and go somewhere together.',
        npc: XL,
        words: ['在', '哪儿', '这儿', '那儿', '去', '来', '学校', '商店', '旁边', '一起', '喂'],
        scene: [
          { who: 'npc', hanzi: '小明！你去哪儿？', english: 'Xiao Ming! Where are you going?' },
          { who: 'you', hanzi: '我去商店。你呢？', english: 'To the shop. And you?' },
          { who: 'npc', hanzi: '我去学校。商店在哪儿？', english: 'To school. Where is the shop?' },
          { who: 'you', hanzi: '在学校旁边。', english: 'Next to the school.' },
          { who: 'npc', hanzi: '太好了！我们一起去吧！', english: 'Great! Let’s go together!' },
          { who: 'you', hanzi: '好！', english: 'OK!' },
        ],
        phrases: [
          { hanzi: '你去哪儿？', english: 'Where are you going?' },
          { hanzi: '我去商店。', english: 'I am going to the shop.' },
          { hanzi: '商店在哪儿？', english: 'Where is the shop?' },
          { hanzi: '在学校旁边。', english: 'Next to the school.' },
          { hanzi: '我们一起去吧！', english: 'Let’s go together!' },
          { hanzi: '我在家。', english: 'I am at home.' },
        ],
        dialogues: [
          { title: 'A phone call', lines: [
            { who: '小红', hanzi: '喂，小明！你在哪儿？', english: 'Hello (on the phone), Xiao Ming! Where are you?' },
            { who: '小明', hanzi: '我在家。你呢？', english: 'At home. And you?' },
            { who: '小红', hanzi: '我在商店。你来吗？', english: 'At the shop. Are you coming?' },
            { who: '小明', hanzi: '来！', english: 'Coming!' } ],
            question: { english: 'Where is Xiao Hong?', options: ['At the shop', 'At home', 'At school'] },
            pick: { english: 'Which places come up?', right: ['家', '商店'], wrong: ['学校', '旁边'] } },
          { title: 'Where is the tea?', lines: [
            { who: '小李', hanzi: '老板，茶在哪儿？', english: 'Where is the tea?' },
            { who: '老板', hanzi: '茶在那儿，水果在这儿。', english: 'The tea is over there, the fruit is here.' },
            { who: '小李', hanzi: '谢谢！', english: 'Thanks!' } ],
            question: { english: 'Where is the tea?', options: ['Over there', 'Right here', 'Next to the school'] },
            pick: { english: 'What does the shop have?', right: ['茶', '水果'], wrong: ['咖啡', '面包', '牛奶'] } },
        ],
        grammar: { about: '在', title: '在 — to be at; 去 and 来', text: '在 tells you where someone or something is: person/thing + 在 + place. 去 is to go (away), 来 is to come (here).',
          examples: [{ hanzi: '我在家。', english: 'I am at home.' }, { hanzi: '商店在学校旁边。', english: 'The shop is next to the school.' }, { hanzi: '你来吗？', english: 'Are you coming?' }] },
        tips: [
          { about: '在', title: 'The place comes BEFORE the verb', text: 'Chinese says “I at home eat”: 我在家吃饭. Never put the place at the end. On its own 在 means “to be at”: 我在这儿.' },
          { about: '去', title: '去 or 来: away or toward', text: '去 goes away from the speaker, 来 comes toward the speaker. When a friend calls you over, you answer 我来了 (“I’m coming”), not “I’m going”.' },
          { about: '喂', title: '喂 is only for the phone', text: '喂 (wéi) is how you pick up the phone or call out “hello?” on a call. Face to face, say 你好 — 喂 in person sounds like “hey, you!”.' },
        ],
        core: ['去', '在', '里'], extra: ['那', '哪', '儿', '来', '学', '校', '商', '店'],
      },
      {
        id: 'l1u8', level: 1, chapter: 'time', title: 'Days and time', blurb: 'Say the time and the day, and make a plan.', goal: 'Plan Saturday afternoon with Xiao Li.',
        npc: XL,
        words: ['今天', '明天', '昨天', '现在', '点', '半', '分', '星期', '早上', '下午', '晚上', '时候', '见', '能'],
        scene: [
          { who: 'npc', hanzi: '小明，明天下午你在家吗？', english: 'Xiao Ming, are you at home tomorrow afternoon?' },
          { who: 'you', hanzi: '明天是星期几？', english: 'What day is tomorrow?' },
          { who: 'npc', hanzi: '星期六。', english: 'Saturday.' },
          { who: 'you', hanzi: '在家。你呢？', english: 'Yes, at home. Why, what about you?' },
          { who: 'npc', hanzi: '我们去吃饺子吧！你能来吗？', english: 'Let’s go out for dumplings! Can you come?' },
          { who: 'you', hanzi: '能！几点？', english: 'Yes, I can! What time?' },
          { who: 'npc', hanzi: '下午两点半。', english: 'Half past two in the afternoon.' },
          { who: 'you', hanzi: '好，明天见！', english: 'OK, see you tomorrow!' },
        ],
        phrases: [
          { hanzi: '现在几点？', english: 'What time is it now?' },
          { hanzi: '现在八点半。', english: 'It is half past eight.' },
          { hanzi: '明天是星期几？', english: 'What day is tomorrow?' },
          { hanzi: '下午两点半。', english: 'Half past two in the afternoon.' },
          { hanzi: '你什么时候去？', english: 'When are you going?' },
          { hanzi: '明天见！', english: 'See you tomorrow!' },
          { hanzi: '你明天能来吗？', english: 'Can you come tomorrow?' },
        ],
        dialogues: [
          { title: 'Late for school', lines: [
            { who: '妈妈', hanzi: '小明，现在七点五十分！', english: 'Xiao Ming, it is ten to eight (7:50)!' },
            { who: '小明', hanzi: '早上七点五十？', english: '7:50 in the morning?' },
            { who: '妈妈', hanzi: '是！你去学校吧！', english: 'Yes! Off to school with you!' } ],
            question: { english: 'What time is it?', options: ['7:50 in the morning', '7:15 in the evening', '5:07 in the afternoon'] } },
          { title: 'Yesterday and today', lines: [
            { who: '小红', hanzi: '你昨天在哪儿？', english: 'Where were you yesterday?' },
            { who: '小李', hanzi: '昨天我在家。', english: 'Yesterday I was at home.' },
            { who: '小红', hanzi: '今天晚上你来吗？', english: 'Are you coming this evening?' },
            { who: '小李', hanzi: '来！晚上见！', english: 'Yes! See you tonight!' } ],
            question: { english: 'When will Xiao Li come?', options: ['This evening', 'Tomorrow morning', 'Yesterday'] },
            pick: { english: 'Which times come up?', right: ['昨天', '今天', '晚上'], wrong: ['明天', '早上', '下午'] } },
        ],
        grammar: [
          { about: '明天', title: 'Time words come before the verb', text: 'Say when first, then what: 我明天去。 Clock time is number + 点, half past is 半, and minutes use 分. Days of the week: 星期 + a number (Sunday is 星期天).',
          examples: [{ hanzi: '我今天去。', english: 'I am going today.' }, { hanzi: '现在八点十分。', english: 'It is ten past eight.' }, { hanzi: '今天星期一。', english: 'Today is Monday.' }] },
          { about: '能', title: '能 — can (it is possible)', text: '能 + a verb says you are able to, because the situation allows it: 你能来吗？ Compare: 会 is a learned skill (我会做饭), 可以 asks permission (我可以喝茶吗？). Negative: 不能.',
          examples: [{ hanzi: '你能来吗？', english: 'Can you come?' }, { hanzi: '我明天不能来。', english: 'I can’t come tomorrow.' }] },
        ],
        tips: [
          { about: '昨天', title: 'No tenses', text: 'Chinese verbs never change for past or future — a time word does the work: 我昨天在家 (I was at home yesterday), 我明天在家 (I will be at home tomorrow). The time goes before the verb, never at the end.' },
          { about: '两点半', title: '两点, 半, 分', text: 'Two o’clock is 两点 (not 二点). Half past is 半: 八点半. Minutes use 分: 八点十分.' },
          { about: '早上', title: '早 is enough', text: 'Between friends a simple 早！ is the usual morning hello; 早上好 is for being polite. Good night is 晚安. And 周 is the short, everyday form of 星期.' },
        ],
        core: ['日', '月', '天'], extra: ['今', '明', '昨', '点', '分', '现', '星', '期', '早', '晚', '时', '半'],
      },
      {
        id: 'l1u9', level: 1, chapter: 'weather', title: 'Describing', blurb: 'The weather, clothes and how you feel.', goal: 'Chat with Xiao Hong on a hot day.',
        npc: XH,
        words: ['天气', '热', '冷', '新', '衣服', '漂亮', '好看', '高兴', '真'],
        scene: [
          { who: 'npc', hanzi: '今天天气真热！', english: 'The weather is really hot today!' },
          { who: 'you', hanzi: '是，太热了！我们喝水吧。', english: 'Yes, so hot! Let’s drink some water.' },
          { who: 'you', hanzi: '你的衣服很漂亮！是新的吗？', english: 'Your clothes are lovely! Are they new?' },
          { who: 'npc', hanzi: '谢谢！是新的。', english: 'Thanks! Yes, they are new.' },
          { who: 'npc', hanzi: '明天很冷。', english: 'Tomorrow will be cold.' },
          { who: 'you', hanzi: '冷？太好了！', english: 'Cold? Great!' },
        ],
        phrases: [
          { hanzi: '今天天气真热！', english: 'The weather is really hot today!' },
          { hanzi: '太热了！', english: 'It is so hot!' },
          { hanzi: '你的衣服很漂亮。', english: 'Your clothes are lovely.' },
          { hanzi: '这个很好看。', english: 'This one looks nice.' },
          { hanzi: '明天很冷。', english: 'Tomorrow will be cold.' },
          { hanzi: '我很高兴。', english: 'I am happy.' },
        ],
        dialogues: [
          { title: 'Shopping for clothes', lines: [
            { who: '小红', hanzi: '这个好看吗？', english: 'Does this one look nice?' },
            { who: '小明', hanzi: '很好看！多少钱？', english: 'Very nice! How much is it?' },
            { who: '小红', hanzi: '九十块。', english: 'Ninety yuan.' },
            { who: '小明', hanzi: '太贵了！', english: 'Too expensive!' } ],
            question: { english: 'What does Xiao Ming think about the price?', options: ['Too expensive', 'Very cheap', 'He does not say'] } },
          { title: 'A good day', lines: [
            { who: '妈妈', hanzi: '你今天很高兴！', english: 'You are happy today!' },
            { who: '小明', hanzi: '是！今天天气很好。', english: 'Yes! The weather is nice today.' },
            { who: '妈妈', hanzi: '我们去吃饭吧！', english: 'Let’s go out to eat!' } ],
            question: { english: 'How is the weather?', options: ['Nice', 'Cold', 'Too hot'] } },
        ],
        grammar: { about: '真', title: 'Adjectives: 很, 真 and 太…了 — no 是', text: 'In Chinese an adjective is the predicate by itself, with 很 (neutral), 真 (really!) or 太…了 (so / too) in front: 我很高兴. Never 我是高兴.',
          examples: [{ hanzi: '我很高兴。', english: 'I am happy.' }, { hanzi: '今天真热！', english: 'It is really hot today!' }, { hanzi: '太冷了！', english: 'It is too cold!' }] },
        tips: [
          { about: '真', title: '很, 真 and 太', text: '很 is just a link (see Hello). 真 is “really!”, with feeling: 你真漂亮！ And 太…了 is “so …!”: 太好看了！ The same pattern can be praise or a complaint (太贵了).' },
          { about: '漂亮', title: 'Who is 漂亮?', text: '漂亮 is mostly for women, girls and things (clothes, views). 好看 is wider — anything nice to look at. For a man, 帅 is “handsome”.' },
          { about: '好看', title: 'Receiving a compliment', text: 'Traditionally you modestly deny it: 哪里哪里 or 没有没有 (“not at all”). Today many people simply say 谢谢 — both are fine.' },
        ],
        core: ['白', '火'], extra: ['热', '冷', '新', '漂', '亮', '看', '高', '兴', '真'],
      },
      {
        id: 'l1u10', level: 1, chapter: 'small-talk', title: 'A day out', blurb: 'Put everything together: a Saturday in town.', goal: 'Spend a day out with Xiao Li, using all your Level 1 Chinese.',
        npc: XL,
        words: [],
        scene: [
          { who: 'npc', hanzi: '小明！你今天去哪儿？', english: 'Xiao Ming! Where are you off to today?' },
          { who: 'you', hanzi: '我去商店买水果。你呢？', english: 'I am going to the shop to buy fruit. And you?' },
          { who: 'npc', hanzi: '我也去！我们一起去吧。', english: 'Me too! Let’s go together.' },
          { who: 'you', hanzi: '好！现在几点？', english: 'OK! What time is it?' },
          { who: 'npc', hanzi: '十点。下午我想去喝咖啡。', english: 'Ten. This afternoon I want to go for a coffee.' },
          { who: 'you', hanzi: '太好了！我也想喝咖啡。', english: 'Great! I want a coffee too.' },
        ],
        phrases: [
          { hanzi: '你今天去哪儿？', english: 'Where are you off to today?' },
          { hanzi: '我去商店买水果。', english: 'I am going to the shop to buy fruit.' },
          { hanzi: '我们一起去吧。', english: 'Let’s go together.' },
          { hanzi: '下午我想去喝咖啡。', english: 'This afternoon I want to go for a coffee.' },
          { hanzi: '现在几点？', english: 'What time is it?' },
        ],
        dialogues: [
          { title: 'Coffee for two', lines: [
            { who: '老板', hanzi: '你好！喝什么？', english: 'Hello! What will you drink?' },
            { who: '小李', hanzi: '两杯咖啡，一杯要牛奶。', english: 'Two coffees, one with milk.' },
            { who: '老板', hanzi: '好的。三十块。', english: 'Sure. Thirty yuan.' } ],
            question: { english: 'How much do they pay?', options: ['30 yuan', '13 yuan', '3 yuan'] },
            pick: { english: 'What do they order?', right: ['咖啡', '牛奶'], wrong: ['茶', '水', '面包'] } },
          { title: 'Mum calls in the evening', lines: [
            { who: '妈妈', hanzi: '喂，小明！你在哪儿？', english: 'Hello, Xiao Ming! Where are you?' },
            { who: '小明', hanzi: '我在商店。', english: 'At the shop.' },
            { who: '妈妈', hanzi: '晚上你在家吃饭吗？', english: 'Are you eating at home tonight?' },
            { who: '小明', hanzi: '在家吃！我想吃面条儿。', english: 'Yes, at home! I feel like noodles.' } ],
            question: { english: 'What does Xiao Ming want for dinner?', options: ['Noodles', 'Dumplings', 'Bread'] },
            pick: { english: 'Which come up in the call?', right: ['商店', '晚上', '面条儿'], wrong: ['学校', '早上', '饺子'] } },
        ],
        grammar: { about: '太好了', title: 'Putting it together', text: 'You now have questions with 吗, 呢, 几, 什么, 哪儿, 多少; measure words; wanting with 想; places with 在 and 去; and times. The order is: who → when → where → what.',
          examples: [{ hanzi: '我明天在家吃饭。', english: 'Tomorrow I will eat at home.' }, { hanzi: '下午我们去商店买水果吧！', english: 'Let’s go to the shop to buy fruit this afternoon!' }] },
        tips: [
          { about: '你今天去哪儿？', title: '去哪儿？ is a greeting', text: 'Asking where someone is going is friendly, not nosy — it is like saying “I see you!”. A vague answer is fine: 去买水果.' },
          { about: '我去商店买水果', title: 'Two verbs in a row', text: '去 + place + verb means “go somewhere to do”: 我去商店买水果, 去吃饭, 去喝咖啡. No word for “to” is needed — the verbs just follow each other.' },
          { about: '下午我想去喝咖啡', title: 'The Chinese sentence recipe', text: 'Subject → time → place → verb → object (the time may also come first). No plurals, no tenses, no 是 before adjectives. 我明天在家喝茶 = I will drink tea at home tomorrow.' },
        ],
        core: [], extra: [],
      },
      // ───────────── Level 2 (coming soon) ─────────────
      { id: 'l2u1', level: 2, title: 'School and classmates', blurb: 'Classes, teachers and friends.', ready: false },
      { id: 'l2u2', level: 2, title: 'Daily routine', blurb: 'Getting up, meals and going to bed.', ready: false },
      { id: 'l2u3', level: 2, title: 'Clothes and colours', blurb: 'Shopping for clothes, sizes and colours.', ready: false },
      { id: 'l2u4', level: 2, title: 'Getting around', blurb: 'Buses, taxis and asking the way.', ready: false },
      { id: 'l2u5', level: 2, title: 'Weather', blurb: 'Rain, snow and the seasons.', ready: false },
      { id: 'l2u6', level: 2, title: 'What happened', blurb: 'Talking about the past with 了 and 过.', ready: false },
      { id: 'l2u7', level: 2, title: 'Comparing', blurb: 'Bigger, cheaper, the best: 比 and 最.', ready: false },
      { id: 'l2u8', level: 2, title: 'Health', blurb: 'Feeling ill and visiting the doctor.', ready: false },
      { id: 'l2u9', level: 2, title: 'Phone and plans', blurb: 'Calling a friend and making plans together.', ready: false },
      { id: 'l2u10', level: 2, title: 'A trip', blurb: 'The Level 2 capstone: plan and enjoy a trip.', ready: false },
    ],
    };

  // every phrase you say in the journey also lives in the phrase book (chapter = the unit's `chapter`); ids are stable: jy-<unit>-<n>
  const PB = MSC.data.phrases;
  if (PB) {
    const norm = (t) => t.replace(/[^\u3400-\u9fff]/g, '');
    const have = new Set(PB.list.map((p) => norm(p.hanzi)));
    MSC.data.journey.units.forEach((u) => (u.phrases || []).forEach((p, i) => {
      if (have.has(norm(p.hanzi))) return;
      have.add(norm(p.hanzi));
      PB.list.push({ id: `jy-${u.id}-${i + 1}`, hanzi: p.hanzi, english: p.english, chapter: u.chapter || 'patterns' });
    }));
  }
})(window.MSC = window.MSC || {});
