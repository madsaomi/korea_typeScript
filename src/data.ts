/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { HangulChar, VocabularyWord, Achievement } from './types';

// The 40 core letters of the Korean alphabet (Hangul)
export const HANGUL_ALPHABET: HangulChar[] = [
  // --- BASIC CONSONANTS (14) ---
  {
    id: 'g',
    char: 'ㄱ',
    name: '기역 (Giyeok)',
    romanization: 'g / k',
    cyrillic: 'к / г',
    type: 'consonant_basic',
    mnemonic: 'Shape looks like a gun or a neck/gallows. It sounds like \"g\" at the start of a word or \"k\" at the end.',
    strokes: ['M 20 20 L 80 20 L 80 80']
  },
  {
    id: 'n',
    char: 'ㄴ',
    name: '니은 (Nieun)',
    romanization: 'n',
    cyrillic: 'н',
    type: 'consonant_basic',
    mnemonic: 'Shape looks like a shoe or a nose. Corresponds to the English/Russian \"n\" sound.',
    strokes: ['M 20 20 L 20 80 L 80 80']
  },
  {
    id: 'd',
    char: 'ㄷ',
    name: '디귿 (Digeut)',
    romanization: 'd / t',
    cyrillic: 'т / д',
    type: 'consonant_basic',
    mnemonic: 'Looks like a door frame. Sounds like \"d\" or a soft \"t\" at the end.',
    strokes: ['M 20 20 L 80 20', 'M 20 50 L 20 80 L 80 80']
  },
  {
    id: 'r',
    char: 'ㄹ',
    name: '리을 (Rieul)',
    romanization: 'r / l',
    cyrillic: 'р / л',
    type: 'consonant_basic',
    mnemonic: 'Looks like a rattlesnake or a roller coaster. Sounds like a rolled \"r\" (initial) or \"l\" (final).',
    strokes: ['M 20 20 L 80 20 L 80 50 L 20 50 L 20 80 L 80 80']
  },
  {
    id: 'm',
    char: 'ㅁ',
    name: '미음 (Mieum)',
    romanization: 'm',
    cyrillic: 'м',
    type: 'consonant_basic',
    mnemonic: 'Looks like a closed mouth or a box. Corresponds to the letter \"m\".',
    strokes: ['M 20 20 L 20 80', 'M 20 20 L 80 20 L 80 80 L 20 80']
  },
  {
    id: 'b',
    char: 'ㅂ',
    name: '비읍 (Bieup)',
    romanization: 'b / p',
    cyrillic: 'п / б',
    type: 'consonant_basic',
    mnemonic: 'Looks like a bucket or a bag filled with water. Sounds like \"b\" or \"p\".',
    strokes: ['M 20 20 L 20 80', 'M 80 20 L 80 80', 'M 20 50 L 80 50', 'M 20 80 L 80 80']
  },
  {
    id: 's',
    char: 'ㅅ',
    name: '시옷 (Siot)',
    romanization: 's',
    cyrillic: 'с',
    type: 'consonant_basic',
    mnemonic: 'Looks like a summit, stand or a person walking. Sounds like \"s\", but becomes \"sh\" before \"i\".',
    strokes: ['M 50 20 L 20 80', 'M 50 20 L 80 80']
  },
  {
    id: 'ng',
    char: 'ㅇ',
    name: '이응 (Ieung)',
    romanization: '- / ng',
    cyrillic: '- / нъ',
    type: 'consonant_basic',
    mnemonic: 'Looks like a zero or ring. It is silent when at the start of a syllable, but sounds like \"ng\" at the end.',
    strokes: ['M 50 20 A 30 30 0 1 1 49.9 20']
  },
  {
    id: 'j',
    char: 'ㅈ',
    name: '지읒 (Jieut)',
    romanization: 'j',
    cyrillic: 'чж / цз',
    type: 'consonant_basic',
    mnemonic: 'Looks like \"s\" but with a roof. Sounds like a soft \"ch\" or \"j\".',
    strokes: ['M 20 20 L 80 20', 'M 50 20 L 20 80', 'M 50 20 L 80 80']
  },
  {
    id: 'ch',
    char: 'ㅊ',
    name: '치읓 (Chieut)',
    romanization: 'ch',
    cyrillic: 'ч',
    type: 'consonant_basic',
    mnemonic: 'Looks like \"j\" but has a small chimney/antenna cap. Pronounced with a sharp \"ch\" sound.',
    strokes: ['M 40 10 L 60 10', 'M 20 30 L 80 30', 'M 50 30 L 20 80', 'M 50 30 L 80 80']
  },
  {
    id: 'k',
    char: 'ㅋ',
    name: '키읔 (Kieuk)',
    romanization: 'k',
    cyrillic: 'к (прид.)',
    type: 'consonant_basic',
    mnemonic: 'An aspirated \"g\" with an extra key inside! Aspirated \"k\" with a puff of air.',
    strokes: ['M 20 20 L 80 20 L 80 80', 'M 20 50 L 80 50']
  },
  {
    id: 't',
    char: 'ㅌ',
    name: '티읕 (Tieut)',
    romanization: 't',
    cyrillic: 'т (прид.)',
    type: 'consonant_basic',
    mnemonic: 'An aspirated \"d\" with a teeth like comb structure. Aspirated \"t\".',
    strokes: ['M 20 20 L 80 20', 'M 20 50 L 80 50', 'M 20 80 L 80 80', 'M 20 20 L 20 80']
  },
  {
    id: 'p',
    char: 'ㅍ',
    name: '피읖 (Pieup)',
    romanization: 'p',
    cyrillic: 'п (прид.)',
    type: 'consonant_basic',
    mnemonic: 'Looks like Roman numeral II with crossbars, or pillars. Aspirated \"p\".',
    strokes: ['M 20 20 L 80 20', 'M 35 20 L 35 80', 'M 65 20 L 65 80', 'M 20 80 L 80 80']
  },
  {
    id: 'h',
    char: 'ㅎ',
    name: '히읗 (Hieut)',
    romanization: 'h',
    cyrillic: 'х',
    type: 'consonant_basic',
    mnemonic: 'Looks like a man wearing a top hat. Sounds like the English/Russian \"h\" / \"х\".',
    strokes: ['M 40 10 L 60 10', 'M 20 35 L 80 35', 'M 50 45 A 25 25 0 1 1 49.9 45']
  },

  // --- DOUBLE CONSONANTS (5) ---
  {
    id: 'kk',
    char: 'ㄲ',
    name: '쌍기역 (Ssang-giyeok)',
    romanization: 'kk',
    cyrillic: 'кк',
    type: 'consonant_double',
    mnemonic: 'Double \"g/k\". Tense, sharp sound without breathing/aspiration.',
    strokes: ['M 15 20 L 45 20 L 45 80', 'M 55 20 L 85 20 L 85 80']
  },
  {
    id: 'tt',
    char: 'ㄸ',
    name: '쌍디귿 (Ssang-digeut)',
    romanization: 'tt',
    cyrillic: 'тт',
    type: 'consonant_double',
    mnemonic: 'Double \"d/t\". Tense, explosive \"t\" sound.',
    strokes: ['M 15 20 L 45 20', 'M 15 50 L 15 80 L 45 80', 'M 55 20 L 85 20', 'M 55 50 L 55 80 L 85 80']
  },
  {
    id: 'pp',
    char: 'ㅃ',
    name: '쌍비읍 (Ssang-bieup)',
    romanization: 'pp',
    cyrillic: 'пп',
    type: 'consonant_double',
    mnemonic: 'Double \"b/p\". Tense, tense/un-aspirated \"p\" sound.',
    strokes: ['M 10 20 L 10 80', 'M 25 20 L 25 80', 'M 10 50 L 25 50', 'M 55 20 L 55 80', 'M 70 20 L 70 80', 'M 55 50 L 70 50']
  },
  {
    id: 'ss',
    char: 'ㅆ',
    name: '쌍시옷 (Ssang-siot)',
    romanization: 'ss',
    cyrillic: 'сс',
    type: 'consonant_double',
    mnemonic: 'Double \"s\". Very sharp, whistling, intense \"s\" sound.',
    strokes: ['M 30 20 L 10 80', 'M 30 20 L 45 80', 'M 70 20 L 55 80', 'M 70 20 L 85 80']
  },
  {
    id: 'jj',
    char: 'ㅉ',
    name: '쌍지읒 (Ssang-jieut)',
    romanization: 'jj',
    cyrillic: 'чч',
    type: 'consonant_double',
    mnemonic: 'Double \"j\". Strongly locked, intense \"j/ch\" sound with no air flow.',
    strokes: ['M 10 20 L 45 20', 'M 27 20 L 10 80', 'M 27 20 L 45 80', 'M 55 20 L 90 20', 'M 72 20 L 55 80', 'M 72 20 L 90 80']
  },

  // --- BASIC VOWELS (10) ---
  {
    id: 'a',
    char: 'ㅏ',
    name: '아 (A)',
    romanization: 'a',
    cyrillic: 'а',
    type: 'vowel_basic',
    mnemonic: 'A standing tall person looking to the Right (East/Sun). Sound \"ah\".',
    strokes: ['M 40 10 L 40 90', 'M 40 50 L 75 50']
  },
  {
    id: 'ya',
    char: 'ㅑ',
    name: '야 (Ya)',
    romanization: 'ya',
    cyrillic: 'я',
    type: 'vowel_basic',
    mnemonic: 'Two branches pointing Right. Adding a \"y\" sound to become \"yah\".',
    strokes: ['M 40 10 L 40 90', 'M 40 35 L 70 35', 'M 40 65 L 70 65']
  },
  {
    id: 'eo',
    char: 'ㅓ',
    name: '어 (Eo)',
    romanization: 'eo',
    cyrillic: 'о (откр.)',
    type: 'vowel_basic',
    mnemonic: 'A vertical person looking to the Left (West/Inside). Open \"oh\" sound.',
    strokes: ['M 40 10 L 40 90', 'M 15 50 L 40 50']
  },
  {
    id: 'yeo',
    char: 'ㅕ',
    name: '여 (Yeo)',
    romanization: 'yeo',
    cyrillic: 'ё (откр.)',
    type: 'vowel_basic',
    mnemonic: 'Two branches pointing Left. Sounds like \"y\" + \"eo\" (yaw).',
    strokes: ['M 40 10 L 40 90', 'M 15 35 L 40 35', 'M 15 65 L 40 65']
  },
  {
    id: 'o',
    char: 'ㅗ',
    name: '오 (O)',
    romanization: 'o',
    cyrillic: 'о (закр.)',
    type: 'vowel_basic',
    mnemonic: 'Branches pointing Upwards to the Sky. Pronounced as a round \"oh\".',
    strokes: ['M 50 30 L 50 60', 'M 15 60 L 85 60']
  },
  {
    id: 'yo',
    char: 'ㅛ',
    name: '요 (Yo)',
    romanization: 'yo',
    cyrillic: 'ё (закр.)',
    type: 'vowel_basic',
    mnemonic: 'Two vertical pins standing Up on a block. Sounds like \"yoh\".',
    strokes: ['M 35 30 L 35 60', 'M 65 30 L 65 60', 'M 15 60 L 85 60']
  },
  {
    id: 'u',
    char: 'ㅜ',
    name: '우 (U)',
    romanization: 'u',
    cyrillic: 'у',
    type: 'vowel_basic',
    mnemonic: 'Branch hanging Down to the Earth. Sound is round \"oo\".',
    strokes: ['M 15 40 L 85 40', 'M 50 40 L 50 80']
  },
  {
    id: 'yu',
    char: 'ㅠ',
    name: '유 (Yu)',
    romanization: 'yu',
    cyrillic: 'ю',
    type: 'vowel_basic',
    mnemonic: 'Two branches hanging Down to earth. Sounds like \"yoo\".',
    strokes: ['M 15 40 L 85 40', 'M 35 40 L 35 80', 'M 65 40 L 65 80']
  },
  {
    id: 'eu',
    char: 'ㅡ',
    name: '으 (Eu)',
    romanization: 'eu',
    cyrillic: 'ы',
    type: 'vowel_basic',
    mnemonic: 'A flat line representing Earth. Sound is \"uh\" as in raw / \"ы\".',
    strokes: ['M 15 50 L 85 50']
  },
  {
    id: 'i',
    char: 'ㅣ',
    name: '이 (I)',
    romanization: 'i',
    cyrillic: 'и',
    type: 'vowel_basic',
    mnemonic: 'A tall standing person standing straight. Sounds like \"ee\".',
    strokes: ['M 50 10 L 50 90']
  },

  // --- COMPLEX VOWELS (11) ---
  {
    id: 'ae',
    char: 'ㅐ',
    name: '애 (Ae)',
    romanization: 'ae',
    cyrillic: 'э',
    type: 'vowel_complex',
    mnemonic: 'Combination of ㅏ (a) and ㅣ (i). Sound matches \"eh\".',
    strokes: ['M 30 10 L 30 90', 'M 30 50 L 70 50', 'M 70 10 L 70 90']
  },
  {
    id: 'yae',
    char: 'ㅒ',
    name: '얘 (Yae)',
    romanization: 'yae',
    cyrillic: 'йэ',
    type: 'vowel_complex',
    mnemonic: 'Combination of ㅑ (ya) and ㅣ (i). Sounds like \"yeh\" (as in yes).',
    strokes: ['M 30 10 L 30 90', 'M 30 35 L 70 35', 'M 30 65 L 70 65', 'M 70 10 L 70 90']
  },
  {
    id: 'e',
    char: 'ㅔ',
    name: '에 (E)',
    romanization: 'e',
    cyrillic: 'е / э',
    type: 'vowel_complex',
    mnemonic: 'Combination of ㅓ (eo) and ㅣ (i). Sounds similar to \"eh\".',
    strokes: ['M 30 10 L 30 90', 'M 30 50 L 70 50', 'M 70 10 L 70 90']
  },
  {
    id: 'ye',
    char: 'ㅖ',
    name: '예 (Ye)',
    romanization: 'ye',
    cyrillic: 'е',
    type: 'vowel_complex',
    mnemonic: 'Combination of ㅕ (yeo) and ㅣ (i). Sounds similar to \"yeh\".',
    strokes: ['M 30 10 L 30 90', 'M 30 35 L 70 35', 'M 30 65 L 70 65', 'M 70 10 L 70 90']
  },
  {
    id: 'wa',
    char: 'ㅘ',
    name: '와 (Wa)',
    romanization: 'wa',
    cyrillic: 'ва',
    type: 'vowel_complex',
    mnemonic: 'Combination of ㅗ (o) and ㅏ (a) side-by-side. Sound is \"wah\".',
    strokes: ['M 30 30 L 30 60', 'M 10 60 L 50 60', 'M 60 10 L 60 90', 'M 60 50 L 85 50']
  },
  {
    id: 'wae',
    char: 'ㅙ',
    name: '왜 (Wae)',
    romanization: 'wae',
    cyrillic: 'вэ',
    type: 'vowel_complex',
    mnemonic: 'Combination of ㅗ (o) and ㅐ (ae). Sound is \"weh\" (e.g. why).',
    strokes: ['M 30 30 L 30 60', 'M 10 60 L 50 60', 'M 60 10 L 60 90', 'M 60 50 L 85 50', 'M 85 10 L 85 90']
  },
  {
    id: 'oe',
    char: 'ㅚ',
    name: '외 (Oe)',
    romanization: 'oe',
    cyrillic: 'ве',
    type: 'vowel_complex',
    mnemonic: 'Combination of ㅗ (o) and ㅣ (i). Sounds like \"weh\" or \"ö\".',
    strokes: ['M 40 30 L 40 60', 'M 20 60 L 60 60', 'M 75 10 L 75 90']
  },
  {
    id: 'wo',
    char: 'ㅝ',
    name: '워 (Wo)',
    romanization: 'wo',
    cyrillic: 'во',
    type: 'vowel_complex',
    mnemonic: 'Combination of ㅜ (u) and ㅓ (eo). Sounds like \"wuh\"/\"wo\".',
    strokes: ['M 15 40 L 50 40', 'M 35 40 L 35 70', 'M 65 10 L 65 90', 'M 45 50 L 65 50']
  },
  {
    id: 'we',
    char: 'ㅞ',
    name: '웨 (We)',
    romanization: 'we',
    cyrillic: 'ве',
    type: 'vowel_complex',
    mnemonic: 'Combination of ㅜ (u) and ㅔ (e). Sounds like \"weh\".',
    strokes: ['M 15 40 L 50 40', 'M 35 40 L 35 70', 'M 65 10 L 65 90', 'M 65 50 L 85 50', 'M 85 10 L 85 90']
  },
  {
    id: 'wi',
    char: 'ㅟ',
    name: '위 (Wi)',
    romanization: 'wi',
    cyrillic: 'ви',
    type: 'vowel_complex',
    mnemonic: 'Combination of ㅜ (u) and ㅣ (i). Sounds like French \"oui\" or \"wee\".',
    strokes: ['M 15 40 L 55 40', 'M 35 40 L 35 75', 'M 75 10 L 75 90']
  },
  {
    id: 'ui',
    char: 'ㅢ',
    name: '의 (Ui)',
    romanization: 'ui',
    cyrillic: 'ый / и / э',
    type: 'vowel_complex',
    mnemonic: 'Combination of ㅡ (eu) and ㅣ (i). Sound starts with \"eu\" and slides to \"ee\".',
    strokes: ['M 15 50 L 65 50', 'M 75 10 L 75 90']
  }
];

// Core vocabulary for writing, dictionary building and export.
export const KOREAN_VOCABULARY: VocabularyWord[] = [
  {
    id: 'v1',
    word: '안녕하세요',
    romanization: 'An-nyeong-ha-se-yo',
    cyrillic: 'Аннёнхасэё',
    meaningEn: 'Hello / Good day (Polite)',
    meaningRu: 'Здравствуйте / Привет (Вежливо)',
    syllables: ['안', '녕', '하', '세', '요']
  },
  {
    id: 'v2',
    word: '감사합니다',
    romanization: 'Gam-sa-ham-ni-da',
    cyrillic: 'Камсахамнида',
    meaningEn: 'Thank you (Polite/Formal)',
    meaningRu: 'Спасибо (Официально)',
    syllables: ['감', '사', '합', '니', '다']
  },
  {
    id: 'v3',
    word: '한글',
    romanization: 'Han-geul',
    cyrillic: 'Хангыль',
    meaningEn: 'The Korean Alphabet',
    meaningRu: 'Корейский алфавит (Хангыль)',
    syllables: ['한', '글']
  },
  {
    id: 'v4',
    word: '한국',
    romanization: 'Han-guk',
    cyrillic: 'Хангук',
    meaningEn: 'Korea',
    meaningRu: 'Корея',
    syllables: ['한', '국']
  },
  {
    id: 'v5',
    word: '사랑',
    romanization: 'Sa-rang',
    cyrillic: 'Саранъ',
    meaningEn: 'Love',
    meaningRu: 'Любовь',
    syllables: ['사', '랑']
  },
  {
    id: 'v6',
    word: '친구',
    romanization: 'Chin-gu',
    cyrillic: 'Чхингу',
    meaningEn: 'Friend',
    meaningRu: 'Друг',
    syllables: ['친', '구']
  },
  {
    id: 'v7',
    word: '밥',
    romanization: 'Bap',
    cyrillic: 'Пап',
    meaningEn: 'Rice / Food / Meal',
    meaningRu: 'Рис / Еда / Миска риса',
    syllables: ['밥']
  },
  {
    id: 'v8',
    word: '물',
    romanization: 'Mul',
    cyrillic: 'Муль',
    meaningEn: 'Water',
    meaningRu: 'Вода',
    syllables: ['물']
  },
  {
    id: 'v9',
    word: '집',
    romanization: 'Jip',
    cyrillic: 'Тип (Чип)',
    meaningEn: 'House / Home',
    meaningRu: 'Дом',
    syllables: ['집']
  },
  {
    id: 'v10',
    word: '책',
    romanization: 'Chaek',
    cyrillic: 'Чхэк',
    meaningEn: 'Book',
    meaningRu: 'Книга',
    syllables: ['책']
  },
  {
    id: 'v11',
    word: '커피',
    romanization: 'Keo-pi',
    cyrillic: 'Кхопхи',
    meaningEn: 'Coffee',
    meaningRu: 'Кофе',
    syllables: ['커', '피']
  },
  {
    id: 'v12',
    word: '학교',
    romanization: 'Hak-gyo',
    cyrillic: 'Хаккё',
    meaningEn: 'School',
    meaningRu: 'Школа',
    syllables: ['학', '교']
  }
];

// Gamification milestones
export const TROPHIES: Achievement[] = [
  {
    id: 'first_steps',
    title: 'Первый Мазок',
    description: 'Изучите вашу самую первую букву',
    requirement: 'learnedCount >= 1',
    icon: 'Sparkles',
    unlocked: false
  },
  {
    id: 'consonant_novice',
    title: 'Повелитель Согласных',
    description: 'Изучите как минимум 5 корейских согласных',
    requirement: 'consonantsCount >= 5',
    icon: 'Layers',
    unlocked: false
  },
  {
    id: 'vowel_novice',
    title: 'Мастер Гласных звуков',
    description: 'Изучите как минимум 5 корейских гласных',
    requirement: 'vowelsCount >= 5',
    icon: 'Sun',
    unlocked: false
  },
  {
    id: 'syllable_champion',
    title: 'Сборщик Хангыля',
    description: 'Попробуйте свои силы в интерактивном Сборщике Слогов',
    requirement: 'syllablesCreated >= 1',
    icon: 'Puzzle',
    unlocked: false
  },
  {
    id: 'quiz_master',
    title: 'Академик Кореи',
    description: 'Наберите 100% точность в практическом тестировании',
    requirement: 'perfectQuizScore == true',
    icon: 'Award',
    unlocked: false
  },
  {
    id: 'streak_3',
    title: 'Корейская рутина',
    description: 'Сохраняйте серию занятий в течение 3 дней подряд',
    requirement: 'streak >= 3',
    icon: 'Flame',
    unlocked: false
  },
  {
    id: 'export_scholar',
    title: 'Вне Класса',
    description: 'Экспортируйте ваш персональный корейский словарь',
    requirement: 'vocabExported == true',
    icon: 'Download',
    unlocked: false
  }
];

// Syllable blocks elements for syllable composer game
export const SYLLABLE_COMPOSER_ITEMS = {
  initials: [
    { id: 'i-ㄱ', symbol: 'ㄱ', type: 'initial', romanization: 'g/k' },
    { id: 'i-ㄴ', symbol: 'ㄴ', type: 'initial', romanization: 'n' },
    { id: 'i-ㄷ', symbol: 'ㄷ', type: 'initial', romanization: 'd/t' },
    { id: 'i-ㄹ', symbol: 'ㄹ', type: 'initial', romanization: 'r/l' },
    { id: 'i-ㅁ', symbol: 'ㅁ', type: 'initial', romanization: 'm' },
    { id: 'i-ㅂ', symbol: 'ㅂ', type: 'initial', romanization: 'b/p' },
    { id: 'i-ㅅ', symbol: 'ㅅ', type: 'initial', romanization: 's' },
    { id: 'i-ㅇ', symbol: 'ㅇ', type: 'initial', romanization: '(silent)' },
    { id: 'i-ㅈ', symbol: 'ㅈ', type: 'initial', romanization: 'j' },
    { id: 'i-ㅎ', symbol: 'ㅎ', type: 'initial', romanization: 'h' }
  ],
  vowels: [
    { id: 'v-ㅏ', symbol: 'ㅏ', type: 'vowel', romanization: 'a' },
    { id: 'v-ㅓ', symbol: 'ㅓ', type: 'vowel', romanization: 'eo' },
    { id: 'v-ㅗ', symbol: 'ㅗ', type: 'vowel', romanization: 'o' },
    { id: 'v-ㅜ', symbol: 'ㅜ', type: 'vowel', romanization: 'u' },
    { id: 'v-ㅡ', symbol: 'ㅡ', type: 'vowel', romanization: 'eu' },
    { id: 'v-ㅣ', symbol: 'ㅣ', type: 'vowel', romanization: 'i' },
    { id: 'v-ㅐ', symbol: 'ㅐ', type: 'vowel', romanization: 'ae' },
    { id: 'v-ㅔ', symbol: 'ㅔ', type: 'vowel', romanization: 'e' }
  ],
  finals: [
    { id: 'f-none', symbol: '(нет)', type: 'final', romanization: '' },
    { id: 'f-ㄱ', symbol: 'ㄱ', type: 'final', romanization: 'k' },
    { id: 'f-ㄴ', symbol: 'ㄴ', type: 'final', romanization: 'n' },
    { id: 'f-ㄹ', symbol: 'ㄹ', type: 'final', romanization: 'l' },
    { id: 'f-ㅁ', symbol: 'ㅁ', type: 'final', romanization: 'm' },
    { id: 'f-ㅂ', symbol: 'ㅂ', type: 'final', romanization: 'p' },
    { id: 'f-ㅇ', symbol: 'ㅇ', type: 'final', romanization: 'ng' }
  ]
};

// Syllable block converter algorithm logic helper (standard Unicode offsets formula)
// Hangul syllables start at AC00 (가). Formula:
// Block = (Initial_index * 588) + (Vowel_index * 28) + Final_index + AC00
export const INDEX_MAP_INITIALS = ['ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
export const INDEX_MAP_VOWELS = ['ㅏ', 'ㅐ', 'ㅑ', 'ㅒ', 'ㅓ', 'ㅔ', 'ㅕ', 'ㅖ', 'ㅗ', 'ㅘ', 'ㅙ', 'ㅚ', 'ㅛ', 'ㅜ', 'ㅝ', 'ㅞ', 'ㅟ', 'ㅠ', 'ㅡ', 'ㅢ', 'ㅣ'];
export const INDEX_MAP_FINALS = ['', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ', 'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];

export function synthesizeHangulSyllable(initial: string, vowel: string, final: string = ''): string {
  const iniIdx = INDEX_MAP_INITIALS.indexOf(initial);
  const vowIdx = INDEX_MAP_VOWELS.indexOf(vowel);
  const finIdx = INDEX_MAP_FINALS.indexOf(final);

  if (iniIdx === -1 || vowIdx === -1) {
    return initial + vowel + (final || ''); // fallback
  }

  const unicodeVal = (iniIdx * 588) + (vowIdx * 28) + finIdx + 44032;
  return String.fromCharCode(unicodeVal);
}
