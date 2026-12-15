/*
 * JOURNEY — the learning journey: a short, linear path of units (the open world is the free-roaming alternative).
 *
 * One unit = one situation, ~10–14 words, a few phrases, one grammar point and a handful of simple characters:
 *   Meet → Listen → Say → Write → Use → Test (pass at 70%), then the next unit, which builds on the earlier ones.
 *
 *   id, level, title, blurb, goal    what the unit is about (English)
 *   npc          { id, name, hanzi }   who you meet (id = a sprite on the street / in the shops)
 *   words[]      the NEW words of this unit (every one must be in the dictionary). Words of earlier units may be used freely.
 *   scene[]      the "Meet" conversation: { who: 'npc' | 'you', hanzi, english }  — only words of this and earlier units
 *   phrases[]    { hanzi, english } sentences to say and build. Same vocabulary rule as the scene.
 *   grammar      { title, text, examples: [{ hanzi, english }] }
 *   core[]       characters you write in this unit and are tested on (2–4; each must be a building block or made of earlier ones)
 *   extra[]      optional characters that appear in this unit's words (bonus, never tested)
 *   ready        false → shown on the path as "coming soon"
 *
 * Names such as 小明 and 小红 may appear in sentences. Run `node tools/check-data.js` after editing: it checks every rule above.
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
    names: ['小明', '小红'],            // proper names that may appear in sentences
    units: [
      // ───────────── Level 1 ─────────────
      {
        id: 'l1u1', level: 1, title: 'Hello', blurb: 'Greet someone, say how you are and tell your name.', goal: 'Introduce yourself to a new friend.',
        npc: XH,
        words: ['你好', '你', '我', '好', '吗', '很', '叫', '什么', '名字', '是', '不', '谢谢', '再见', '见'],
        scene: [
          { who: 'npc', hanzi: '你好！', english: 'Hello!' },
          { who: 'you', hanzi: '你好！', english: 'Hello!' },
          { who: 'npc', hanzi: '我叫小红。你叫什么名字？', english: 'My name is Xiao Hong. What is your name?' },
          { who: 'you', hanzi: '我叫小明。', english: 'My name is Xiao Ming.' },
          { who: 'npc', hanzi: '你好吗？', english: 'How are you?' },
          { who: 'you', hanzi: '我很好，谢谢。', english: 'I am very well, thank you.' },
          { who: 'npc', hanzi: '你是小明吗？', english: 'Are you Xiao Ming?' },
          { who: 'you', hanzi: '是！', english: 'Yes!' },
          { who: 'npc', hanzi: '再见！', english: 'Goodbye!' },
        ],
        phrases: [
          { hanzi: '你好！', english: 'Hello!' },
          { hanzi: '你好吗？', english: 'How are you?' },
          { hanzi: '我很好，谢谢。', english: 'I am very well, thank you.' },
          { hanzi: '你叫什么名字？', english: 'What is your name?' },
          { hanzi: '我叫小明。', english: 'My name is Xiao Ming.' },
          { hanzi: '我不是小明。', english: 'I am not Xiao Ming.' },
          { hanzi: '再见！', english: 'Goodbye!' },
        ],
        grammar: { title: 'Yes/no questions with 吗, and 是 / 不', text: 'Put 吗 at the end of a statement to turn it into a yes/no question. 是 is “to be”; put 不 before a verb to negate it.',
          examples: [{ hanzi: '你好吗？', english: 'How are you?' }, { hanzi: '你是小明吗？', english: 'Are you Xiao Ming?' }, { hanzi: '我不是小明。', english: 'I am not Xiao Ming.' }] },
        tips: [
          { about: '你好吗', title: 'Nobody asks 你好吗 every day', text: 'It is the textbook “How are you?”, but people rarely ask it of someone they see often. It fits when you have not met for a long time, or someone looks unwell. Say it like locals do:',
            list: [{ when: 'Strangers, shops, first meetings', hanzi: '你好！', english: 'Hello (more respectful: 您好)' }, { when: 'Friends you see often', hanzi: '嗨！吃了吗？', english: 'Hi! Have you eaten? (a greeting, not an invitation)' }, { when: 'After a long time', hanzi: '好久不见！最近怎么样？', english: 'Long time no see! How have you been?' }, { when: 'Answering', hanzi: '还不错 / 挺好的 / 还行', english: 'Not bad / quite good / so-so' }] },
          { about: '很', title: '很 is not just “very”', text: 'An adjective does not take 是. 很 is the default link between the subject and an adjective, so 我很好 simply means “I am well” — the “very” is weak. Translating word for word from English goes wrong:',
            examples: [{ hanzi: '你很漂亮。', english: 'You are beautiful.' }, { hanzi: '你是漂亮。', english: 'Word for word from English — don’t say this', bad: true }] },
          { about: '不', title: 'No word for “yes” and “no”', text: 'Answer a question by repeating its verb. 是 only means “to be”. Also: before a 4th tone, 不 is said bú (不是 → bú shì).',
            examples: [{ hanzi: '你喝茶吗？', english: 'Do you drink tea?' }, { hanzi: '喝。', english: 'Yes (I drink).' }, { hanzi: '不喝。', english: 'No (I don’t drink).' }] },
        ],
        core: ['口', '不', '见'], extra: ['好', '叫', '名', '什', '么'],
      },
      {
        id: 'l1u2', level: 1, title: 'Numbers', blurb: 'Count to ninety-nine and ask how old someone is.', goal: 'Say your age and ask someone theirs.',
        npc: XH,
        words: ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '几', '岁', '多', '大', '个'],
        scene: [
          { who: 'npc', hanzi: '你好！你几岁？', english: 'Hello! How old are you?' },
          { who: 'you', hanzi: '我二十五岁。', english: 'I am twenty-five.' },
          { who: 'npc', hanzi: '我八岁。', english: 'I am eight.' },
          { who: 'npc', hanzi: '一，二，三，四，五！', english: 'One, two, three, four, five!' },
          { who: 'you', hanzi: '六，七，八，九，十！', english: 'Six, seven, eight, nine, ten!' },
          { who: 'npc', hanzi: '你多大？', english: 'How old are you? (to an adult)' },
          { who: 'you', hanzi: '我三十岁。', english: 'I am thirty.' },
          { who: 'npc', hanzi: '再见！', english: 'Goodbye!' },
        ],
        phrases: [
          { hanzi: '你几岁？', english: 'How old are you? (to a child)' },
          { hanzi: '你多大？', english: 'How old are you?' },
          { hanzi: '我二十五岁。', english: 'I am twenty-five.' },
          { hanzi: '我八岁。', english: 'I am eight.' },
          { hanzi: '一，二，三，四，五！', english: 'One, two, three, four, five!' },
        ],
        grammar: { title: 'Numbers 11–99', text: 'Chinese numbers are logical: ten + a digit is 11–19 (十一), a digit + ten is a multiple of ten (二十), and a digit + 十 + a digit is the rest (二十五).',
          examples: [{ hanzi: '十五', english: '15' }, { hanzi: '二十', english: '20' }, { hanzi: '九十九', english: '99' }, { hanzi: '五个', english: 'five (items)' }, { hanzi: '一零一', english: 'one-oh-one (room 101)' }] },
        tips: [
          { about: '二', title: '二 or 两?', text: 'Use 二 for counting and number sequences (一，二，三 · 二十). Before a measure word use 两.',
            examples: [{ hanzi: '两个人。', english: 'Two people.' }, { hanzi: '二个人。', english: 'Not with a measure word', bad: true }] },
          { about: '几', title: 'Asking age: 几 or 多大?', text: '几岁 expects a small number, so it is for children. For adults and people your age ask 你多大？. With someone much older it is often better not to ask at all.' },
          { about: '一', title: 'The tone of 一 changes', text: '一 is yī alone, but yí before a 4th tone (一个 yí gè) and yì before the others (一杯 yì bēi). In phone and room numbers it is said yāo, so it is never confused with 七.' },
        ],
        core: ['二', '三', '大'], extra: ['九', '四', '五', '六', '七', '岁', '个'],
      },
      {
        id: 'l1u3', level: 1, title: 'At the café', blurb: 'Order a drink and say please and thank you.', goal: 'Order a drink from Barista Lin.',
        npc: BA,
        words: ['茶', '水', '牛奶', '喝', '要', '请', '给', '杯', '不客气'],
        scene: [
          { who: 'npc', hanzi: '你好！你要什么？', english: 'Hello! What would you like?' },
          { who: 'you', hanzi: '我要一杯茶。', english: 'I would like a cup of tea.' },
          { who: 'npc', hanzi: '你喝水吗？', english: 'Do you drink water?' },
          { who: 'you', hanzi: '我不喝水。请给我牛奶。', english: 'I do not drink water. Please give me milk.' },
          { who: 'npc', hanzi: '好。', english: 'OK.' },
          { who: 'you', hanzi: '谢谢！', english: 'Thank you!' },
          { who: 'npc', hanzi: '不客气！', english: 'You are welcome!' },
        ],
        phrases: [
          { hanzi: '你要什么？', english: 'What would you like?' },
          { hanzi: '我要一杯茶。', english: 'I would like a cup of tea.' },
          { hanzi: '请给我牛奶。', english: 'Please give me milk.' },
          { hanzi: '我不喝水。', english: 'I do not drink water.' },
          { hanzi: '不客气！', english: 'You are welcome!' },
        ],
        grammar: { title: 'Counting things: number + measure word + noun', text: 'Between a number and a noun Chinese needs a measure word — here 杯 (cup, glass).',
          examples: [{ hanzi: '一杯茶', english: 'a cup of tea' }, { hanzi: '三杯水', english: 'three glasses of water' }] },
        tips: [
          { about: '要', title: '要 is direct — and fine', text: 'In a café 我要… is normal, not rude. Softer: 我想要… (“I would like…”). Friends order casually with 来一杯茶 (“make it a tea”). 请 is for real requests, not a word to add everywhere.' },
          { about: '杯', title: 'Measure words', text: 'Between a number and a noun there must be a measure word: 一杯茶 (a cup of tea) — never 一茶. The measure word depends on the noun: 杯 for cups and glasses, 个 for many everyday things.' },
          { about: '喝', title: '喝 for drinks, 吃 for food', text: '喝茶，喝水，喝汤 (soup is “drunk”). 吃 is for solid food — and even medicine: 吃药. Plain 水 usually means hot or warm water; many people drink it that way all year.' },
        ],
        core: ['水', '木'], extra: ['茶', '喝', '请', '要', '杯', '牛', '奶'],
      },
      {
        id: 'l1u4', level: 1, title: 'Eating', blurb: 'Say what you want to eat and what is tasty.', goal: 'Choose lunch and say what you like.',
        npc: BA,
        words: ['米饭', '面条儿', '面包', '苹果', '吃', '好吃', '想', '菜', '饭'],
        scene: [
          { who: 'npc', hanzi: '你想吃什么？', english: 'What would you like to eat?' },
          { who: 'you', hanzi: '我想吃米饭。', english: 'I would like to eat rice.' },
          { who: 'npc', hanzi: '你想吃菜吗？你吃面条儿吗？', english: 'Would you like some dishes? Do you eat noodles?' },
          { who: 'you', hanzi: '我不吃面条儿。我想吃面包。', english: 'I do not eat noodles. I would like bread.' },
          { who: 'npc', hanzi: '苹果很好吃。', english: 'The apples are tasty.' },
          { who: 'you', hanzi: '好，我要一个苹果。', english: 'OK, I would like an apple.' },
        ],
        phrases: [
          { hanzi: '你想吃什么？', english: 'What would you like to eat?' },
          { hanzi: '我想吃米饭。', english: 'I would like to eat rice.' },
          { hanzi: '我不想吃面条儿。', english: 'I do not want to eat noodles.' },
          { hanzi: '苹果很好吃。', english: 'The apples are tasty.' },
          { hanzi: '我想喝茶，不想喝水。', english: 'I want tea, not water.' },
        ],
        grammar: { title: '想 — to want to', text: '想 goes before another verb: 想吃 (want to eat), 想喝 (want to drink). To say you don\'t want to, use 不想.',
          examples: [{ hanzi: '我想吃饭。', english: 'I want to eat.' }, { hanzi: '我不想喝水。', english: 'I do not want to drink water.' }] },
        tips: [
          { about: '想', title: '想 or 要?', text: '想 is “would like to / feel like” — a wish, and softer. 要 is firmer: “I want / I need / I will”. 我想吃面条儿 is a wish; 我要面条儿 is an order. 不想 is also the polite way to say no.' },
          { about: '好吃', title: 'The pattern 好 + verb', text: '好 + a verb means “good to …”: 好吃 (tasty), 好喝 (nice to drink), 好看 (nice to look at), 好听 (nice to hear), 好玩儿 (fun). One of the most useful patterns in Chinese.' },
          { about: '饭', title: '饭 is “rice” and “a meal”', text: '饭 is cooked rice and also a meal in general: 吃饭 = to eat, 做饭 = to cook, 米饭 = rice itself. People greet each other with 吃了吗？ — a greeting, not an invitation.' },
        ],
        core: ['米', '心'], extra: ['吃', '饭', '菜', '想', '面', '包', '果', '苹'],
      },
      {
        id: 'l1u5', level: 1, title: 'Family', blurb: 'Talk about the people in your family.', goal: 'Tell Xiao Hong about your family.',
        npc: XH,
        words: ['爸爸', '妈妈', '哥哥', '姐姐', '弟弟', '妹妹', '家', '有', '没有', '人', '家人', '和'],
        scene: [
          { who: 'npc', hanzi: '你家有几个人？', english: 'How many people are in your family?' },
          { who: 'you', hanzi: '我家有四个人：爸爸，妈妈，姐姐和我。', english: 'There are four of us: dad, mum, my older sister and me.' },
          { who: 'npc', hanzi: '你有哥哥吗？', english: 'Do you have an older brother?' },
          { who: 'you', hanzi: '我没有哥哥。我有一个妹妹。', english: 'I do not have an older brother. I have a younger sister.' },
          { who: 'npc', hanzi: '我有弟弟。', english: 'I have a younger brother.' },
        ],
        phrases: [
          { hanzi: '你家有几个人？', english: 'How many people are in your family?' },
          { hanzi: '我家有四个人。', english: 'There are four people in my family.' },
          { hanzi: '我有妹妹。', english: 'I have a younger sister.' },
          { hanzi: '我没有哥哥。', english: 'I do not have an older brother.' },
          { hanzi: '爸爸，妈妈和我。', english: 'Dad, mum and me.' },
          { hanzi: '我家人很好。', english: 'My family is well.' },
        ],
        grammar: { title: '有 and 没有', text: '有 means “to have” and “there is”. Its negative is 没有 (never 不有).',
          examples: [{ hanzi: '我有姐姐。', english: 'I have an older sister.' }, { hanzi: '我没有弟弟。', english: 'I do not have a younger brother.' }] },
        tips: [
          { about: '哥哥', title: 'Older or younger?', text: 'There is no plain word for “brother” or “sister”: 哥哥 and 姐姐 are older, 弟弟 and 妹妹 are younger. To count a family use 口: 你家有几口人？ (“mouths”).' },
          { about: '没有', title: '没有, never 不有', text: '有 is negated with 没: 我没有哥哥. Never 不有. 没有 also answers 有 questions: 你有姐姐吗？ 有。/ 没有。' },
          { about: '家', title: '家 is “home” and “family”; drop the 的', text: '我家 means both my home and my family. With close relations people leave out 的: 我妈妈, 我姐姐 — not 我的妈妈.' },
        ],
        core: ['人', '女', '子'], extra: ['家', '爸', '妈', '哥', '姐', '弟', '妹', '有'],
      },
      {
        id: 'l1u6', level: 1, title: 'At the market', blurb: 'Ask prices and say it is too expensive.', goal: 'Buy some fruit and ask how much it is.',
        npc: GR,
        words: ['买', '钱', '块', '多少', '多少钱', '少', '贵', '便宜', '太', '了', '水果'],
        scene: [
          { who: 'npc', hanzi: '你好！你要买什么？', english: 'Hello! What would you like to buy?' },
          { who: 'you', hanzi: '我想买苹果。多少钱？', english: 'I would like to buy apples. How much is it?' },
          { who: 'npc', hanzi: '五块钱。', english: 'Five yuan.' },
          { who: 'you', hanzi: '太贵了！', english: 'Too expensive!' },
          { who: 'npc', hanzi: '三块钱，很便宜！', english: 'Three yuan, very cheap!' },
          { who: 'you', hanzi: '好，我要三个。', english: 'OK, I will take three.' },
        ],
        phrases: [
          { hanzi: '多少钱？', english: 'How much is it?' },
          { hanzi: '五块钱。', english: 'Five yuan.' },
          { hanzi: '太贵了！', english: 'Too expensive!' },
          { hanzi: '很便宜。', english: 'Very cheap.' },
          { hanzi: '我想买水果。', english: 'I would like to buy fruit.' },
        ],
        grammar: { title: '太…了 — too / so', text: 'Wrap an adjective in 太…了 to say “too …” or “so …!”.',
          examples: [{ hanzi: '太贵了！', english: 'Too expensive!' }, { hanzi: '太便宜了！', english: 'So cheap!' }] },
        tips: [
          { about: '贵', title: 'Bargaining is normal', text: 'At markets and stalls (not in big shops) people bargain. A common start is 太贵了！, then 便宜一点儿，好吗？ — “a little cheaper?”. Walking away often gets you the better price.' },
          { about: '块', title: 'Saying prices', text: '块 is what you say; 元 is what is written. A last digit after 块 is understood to be tenths: 三块五 = 3.50. 几块钱 is for small amounts, 多少钱 for anything.' },
          { about: '太', title: '太…了 and 不太', text: '太…了 means “too …” (太贵了) or “so …!” (太好了！). 不太 + adjective is “not very” and sounds gentler than a flat 不: 不太贵 = not too expensive.' },
        ],
        core: ['小', '少'], extra: ['买', '钱', '块', '贵', '太', '水', '果'],
      },
      {
        id: 'l1u7', level: 1, title: 'Where?', blurb: 'Say where things are and where you are going.', goal: 'Ask where something is and say where you go.',
        npc: XL,
        words: ['在', '哪儿', '这', '那', '这个', '这儿', '那儿', '这里', '那里', '去', '前', '后'],
        scene: [
          { who: 'npc', hanzi: '你好！你去哪儿？', english: 'Hello! Where are you going?' },
          { who: 'you', hanzi: '我去那儿。你在哪儿？', english: 'I am going over there. Where are you?' },
          { who: 'npc', hanzi: '我在这儿。', english: 'I am here.' },
          { who: 'you', hanzi: '茶在哪儿？', english: 'Where is the tea?' },
          { who: 'npc', hanzi: '茶在这里，水在那里。', english: 'The tea is here, the water is over there.' },
          { who: 'you', hanzi: '你在前，我在后。', english: 'You go in front, I follow behind.' },
        ],
        phrases: [
          { hanzi: '你在哪儿？', english: 'Where are you?' },
          { hanzi: '我在这儿。', english: 'I am here.' },
          { hanzi: '你去哪儿？', english: 'Where are you going?' },
          { hanzi: '我去那里。', english: 'I am going there.' },
          { hanzi: '茶在这里，水在那里。', english: 'The tea is here, the water is over there.' },
          { hanzi: '你在前，我在后。', english: 'You in front, me behind.' },
        ],
        grammar: { title: '在 — to be at', text: '在 tells you where someone or something is: person/thing + 在 + place.',
          examples: [{ hanzi: '我在这儿。', english: 'I am here.' }, { hanzi: '米饭在那里。', english: 'The rice is over there.' }] },
        tips: [
          { about: '在', title: 'The place comes BEFORE the verb', text: 'Chinese says “I at home eat”: 我在家吃饭. Never put the place at the end. On its own 在 means “to be at”: 我在这儿.' },
          { about: '去', title: '去 or 来: away or toward', text: '去 goes away from the speaker, 来 comes toward the speaker. When a friend calls you, you answer 我来了 (“I’m coming”), not “I’m going”.' },
          { about: '哪儿', title: '哪儿 or 哪里', text: '哪儿，这儿，那儿 are the spoken (and northern) forms; 哪里，这里，那里 are neutral and fit everywhere. They mean the same.' },
        ],
        core: ['去', '在', '里'], extra: ['这', '那', '前', '后', '哪', '儿'],
      },
      {
        id: 'l1u8', level: 1, title: 'Days and time', blurb: 'Say the time and talk about today and tomorrow.', goal: 'Say what time it is and make a plan.',
        npc: XL,
        words: ['今天', '明天', '昨天', '现在', '点', '分', '星期', '早上', '晚上', '时候', '上', '下'],
        scene: [
          { who: 'npc', hanzi: '现在几点？', english: 'What time is it now?' },
          { who: 'you', hanzi: '现在八点。', english: 'It is eight o\'clock.' },
          { who: 'npc', hanzi: '你今天去哪儿？', english: 'Where are you going today?' },
          { who: 'you', hanzi: '我今天去那里。明天见！', english: 'I am going there today. See you tomorrow!' },
          { who: 'npc', hanzi: '好！明天见！', english: 'Good! See you tomorrow!' },
        ],
        phrases: [
          { hanzi: '现在几点？', english: 'What time is it now?' },
          { hanzi: '现在八点。', english: 'It is eight o\'clock.' },
          { hanzi: '今天星期几？', english: 'What day of the week is it today?' },
          { hanzi: '明天见！', english: 'See you tomorrow!' },
          { hanzi: '你几点吃饭？', english: 'What time do you eat?' },
          { hanzi: '早上好！晚上好！', english: 'Good morning! Good evening!' },
          { hanzi: '昨天我在家。', english: 'Yesterday I was at home.' },
          { hanzi: '你什么时候去？', english: 'When are you going?' },
          { hanzi: '上星期，下星期。', english: 'Last week, next week.' },
        ],
        grammar: { title: 'Time words come before the verb', text: 'Say when first, then what: 我明天去。 Clock time is number + 点, and minutes use 分.',
          examples: [{ hanzi: '我今天去。', english: 'I am going today.' }, { hanzi: '现在八点十分。', english: 'It is ten past eight.' }] },
        tips: [
          { about: '昨天', title: 'No tenses', text: 'Chinese verbs never change for past or future — a time word does the work: 我昨天去 (I went yesterday), 我明天去 (I will go tomorrow). The time goes before the verb, never at the end.' },
          { about: '点', title: '两点, 半, 分', text: 'Two o’clock is 两点 (not 二点). Half past is 半: 八点半. Minutes use 分: 八点十分.' },
          { about: '早上', title: '早 is enough', text: 'Between friends a simple 早！ is the usual morning hello; 早上好 is for being polite. Good night is 晚安. And 周 is the short, everyday form of 星期.' },
        ],
        core: ['日', '月', '天'], extra: ['今', '明', '昨', '点', '分', '现', '星', '期', '早', '晚', '时', '上', '下'],
      },
      {
        id: 'l1u9', level: 1, title: 'Describing', blurb: 'Say how things and people are: hot, cold, pretty, happy.', goal: 'Describe the day and how you feel.',
        npc: XH,
        words: ['热', '冷', '新', '漂亮', '好看', '高兴', '真', '白天'],
        scene: [
          { who: 'npc', hanzi: '今天很热！', english: 'It is hot today!' },
          { who: 'you', hanzi: '是，太热了！我想喝水。', english: 'Yes, so hot! I want to drink water.' },
          { who: 'npc', hanzi: '你真好看！', english: 'You look really nice!' },
          { who: 'you', hanzi: '谢谢！我很高兴。', english: 'Thank you! I am very happy.' },
          { who: 'npc', hanzi: '明天很冷。', english: 'Tomorrow will be cold.' },
        ],
        phrases: [
          { hanzi: '今天很热。', english: 'It is hot today.' },
          { hanzi: '明天太冷了。', english: 'Tomorrow is too cold.' },
          { hanzi: '你真漂亮！', english: 'You are really pretty!' },
          { hanzi: '我很高兴。', english: 'I am very happy.' },
          { hanzi: '白天很热，晚上很冷。', english: 'It is hot in the daytime and cold at night.' },
          { hanzi: '这个很新，很好看。', english: 'This one is new and looks nice.' },
        ],
        grammar: { title: 'Adjectives: very / really, no 是 needed', text: 'In Chinese an adjective can be the predicate by itself — but it usually takes 很 or 真 in front: 我很高兴. Never 我是高兴.',
          examples: [{ hanzi: '我很高兴。', english: 'I am happy.' }, { hanzi: '今天真热！', english: 'It is really hot today!' }] },
        tips: [
          { about: '真', title: '很, 真 and 太', text: '很 is just a link (see Hello). 真 is “really!”, with feeling: 你真漂亮！ And 太…了 is “so …!”: 太好看了！ The same pattern can be praise or a complaint (太贵了).' },
          { about: '漂亮', title: 'Who is 漂亮?', text: '漂亮 is mostly for women, girls and things (clothes, views). 好看 is wider — anything nice to look at. For a man, 帅 is “handsome”.' },
          { about: '好看', title: 'Receiving a compliment', text: 'Traditionally you modestly deny it: 哪里哪里 or 没有没有 (“not at all”). Today many people simply say 谢谢 — both are fine.' },
        ],
        core: ['白', '火'], extra: ['热', '冷', '新', '漂', '亮', '看', '高', '兴', '真'],
      },
      {
        id: 'l1u10', level: 1, title: 'A day out', blurb: 'Put everything together: a short day in town.', goal: 'Use all your Level 1 Chinese in one conversation.',
        npc: XL,
        words: [],
        scene: [
          { who: 'npc', hanzi: '你好！今天你去哪儿？', english: 'Hello! Where are you going today?' },
          { who: 'you', hanzi: '我去买水果。你去吗？', english: 'I am going to buy fruit. Are you coming?' },
          { who: 'npc', hanzi: '好！苹果多少钱？', english: 'OK! How much are apples?' },
          { who: 'you', hanzi: '五块钱。不太贵。', english: 'Five yuan. Not too expensive.' },
          { who: 'npc', hanzi: '我想喝茶。现在几点？', english: 'I want some tea. What time is it?' },
          { who: 'you', hanzi: '现在九点。再见！', english: 'It is nine o\'clock. Goodbye!' },
        ],
        phrases: [
          { hanzi: '你今天去哪儿？', english: 'Where are you going today?' },
          { hanzi: '我去买水果。', english: 'I am going to buy fruit.' },
          { hanzi: '苹果多少钱？', english: 'How much are the apples?' },
          { hanzi: '我想喝茶。现在几点？', english: 'I want some tea. What time is it?' },
        ],
        grammar: { title: 'Putting it together', text: 'You now have questions with 吗, 几, 什么, 哪儿, 多少; counting with measure words; wanting with 想; places with 在 and 去; and times. Mix them freely!',
          examples: [{ hanzi: '我想去那里买茶。', english: 'I want to go there to buy tea.' }] },
        tips: [
          { about: '你今天去哪儿？', title: '去哪儿？ is a greeting', text: 'Asking where someone is going is friendly, not nosy — it is like saying “I see you!”. A vague answer is fine: 去买水果.' },
          { about: '我去买水果', title: 'Two verbs in a row', text: '去 + verb means “go and do”: 我去买水果, 去吃饭, 去喝茶. No word for “to” is needed — the verbs just follow each other.' },
          { about: '我想喝茶', title: 'The Chinese sentence recipe', text: 'Subject → time → place → verb → object. No plurals, no tenses, no 是 before adjectives. 我明天在家喝茶 = I will drink tea at home tomorrow.' },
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
})(window.MSC = window.MSC || {});
