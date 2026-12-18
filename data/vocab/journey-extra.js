/* VOCABULARY — everyday words that the learning journey's 💡 tips mention (real-life alternatives and fixed expressions), and the names in its dialogues. Same format as data/dictionary.js. */
(function (MSC) {
  const w = (hanzi, pinyin, pinyinNum, english, pos, category, extra) => Object.assign({ hanzi, pinyin, pinyinNum, english, pos, category }, extra || {});
  MSC.data.dictionary.push(
    w('嗨', 'hāi', 'hai1', 'hi (casual greeting)', 'interj', 'Everyday Phrases'),
    w('最近', 'zuìjìn', 'zui4 jin4', 'recently, lately', 'time', 'Time & Adjectives'),
    w('挺', 'tǐng', 'ting3', 'quite, rather (casual)', 'adv', 'Time & Adjectives'),
    w('还行', 'háixíng', 'hai2 xing2', 'so-so, not bad', 'phrase', 'Everyday Phrases'),
    w('拜拜', 'báibái', 'bai2 bai2', 'bye-bye', 'interj', 'Everyday Phrases'),
    w('好久不见', 'hǎojiǔbújiàn', 'hao3 jiu3 bu2 jian4', 'long time no see', 'phrase', 'Everyday Phrases'),
    w('晚安', 'wǎn\'ān', 'wan3 an1', 'good night', 'phrase', 'Everyday Phrases'),
    w('汤', 'tāng', 'tang1', 'soup', 'noun', 'Food & Drink'),
    w('帅', 'shuài', 'shuai4', 'handsome', 'adj', 'Time & Adjectives'),
    w('热水', 'rèshuǐ', 're4 shui3', 'hot water', 'noun', 'Food & Drink'),
    w('小李', 'Xiǎo Lǐ', 'xiao3 li3', 'Xiao Li (a name)', 'name', 'Pronouns & People'),
    w('小王', 'Xiǎo Wáng', 'xiao3 wang2', 'Xiao Wang (a name)', 'name', 'Pronouns & People')
  );
  Object.assign(MSC.data.characters, {
    '嗨': { meaning: 'hi (a borrowed sound)', parts: '口 mouth + 亥 (sound)' },
    '挺': { meaning: 'quite; to stand straight', parts: '扌 hand + 廷 (sound)' },
    '拜': { meaning: 'to bow; to visit', parts: 'Two hands (手) pressed together in a bow' },
    '久': { meaning: 'long (time)', parts: 'Pictograph: a person leaning on a stick for a long time' },
    '安': { meaning: 'peace, calm', parts: '宀 roof + 女 woman: a woman safe under a roof' },
    '汤': { meaning: 'soup', parts: '氵 water + 昜 (sound)' },
    '帅': { meaning: 'handsome; commander', parts: '巾 cloth + 刂 (simplified)' }
  });
})(window.MSC = window.MSC || {});
