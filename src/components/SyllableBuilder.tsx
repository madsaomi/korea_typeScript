/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { Volume2, Sparkles, AlertCircle, Info, Trophy, Plus, RefreshCw, CheckCircle2 } from 'lucide-react';
import { SYLLABLE_COMPOSER_ITEMS, synthesizeHangulSyllable } from '../data';

interface SyllableBuilderProps {
  onXpEarned: (xp: number) => void;
  onSyllableCountIncrement: () => void;
}

const LEVEL_CHALLENGES = [
  { hangul: '한', roman: 'han', cyrillic: 'хан', meaning: 'Один / Корейский', parts: { ini: 'ㅎ', vow: 'ㅏ', fin: 'ㄴ' } },
  { hangul: '글', roman: 'geul', cyrillic: 'гыль', meaning: 'Письменность', parts: { ini: 'ㄱ', vow: 'ㅡ', fin: 'ㄹ' } },
  { hangul: '사', roman: 'sa', cyrillic: 'са', meaning: 'Четыре / Смерть', parts: { ini: '사', vow: 'ㅏ', fin: '' } }, // note: init counts asㅅ
  { hangul: '랑', roman: 'rang', cyrillic: 'ранъ', meaning: 'С / Вместе', parts: { ini: 'ㄹ', vow: 'ㅏ', fin: 'ㅇ' } },
  { hangul: '물', roman: 'mul', cyrillic: 'муль', meaning: 'Вода', parts: { ini: 'ㅁ', vow: 'ㅜ', fin: 'ㄹ' } },
  { hangul: '밥', roman: 'bap', cyrillic: 'пап', meaning: 'Рис / Еда', parts: { ini: 'ㅂ', vow: 'ㅏ', fin: 'ㅂ' } },
  { hangul: '집', roman: 'jip', cyrillic: 'чип', meaning: 'Дом', parts: { ini: 'ㅈ', vow: 'ㅣ', fin: 'ㅂ' } },
  { hangul: '책', roman: 'chaek', cyrillic: 'чхэк', meaning: 'Книга', parts: { ini: 'ㅈ', vow: 'ㅐ', fin: 'ㄱ' } } // simplified for default items list
];

export default function SyllableBuilder({ onXpEarned, onSyllableCountIncrement }: SyllableBuilderProps) {
  const [selectedInitial, setSelectedInitial] = useState('ㅎ');
  const [selectedVowel, setSelectedVowel] = useState('ㅏ');
  const [selectedFinal, setSelectedFinal] = useState('ㄴ'); // default is ㄴ -> ㅎ+ㅏ+ㄴ = 한

  const [currentChallengeIndex, setCurrentChallengeIndex] = useState(0);
  const [assembledSyllable, setAssembledSyllable] = useState('한');
  const [successAnimation, setSuccessAnimation] = useState(false);
  const [solvedChallenges, setSolvedChallenges] = useState<string[]>([]);

  const activeChallenge = LEVEL_CHALLENGES[currentChallengeIndex];

  // Recalculate assembled Korean block on selection changes
  useEffect(() => {
    const finalSymbol = selectedFinal === '(нет)' ? '' : selectedFinal;
    const block = synthesizeHangulSyllable(selectedInitial, selectedVowel, finalSymbol);
    setAssembledSyllable(block);
  }, [selectedInitial, selectedVowel, selectedFinal]);

  const speakCombined = () => {
    if ('speechSynthesis' in window) {
      // Speak the compound Korean syllable
      const utterance = new SpeechSynthesisUtterance(assembledSyllable);
      utterance.lang = 'ko-KR';
      utterance.rate = 0.8;
      window.speechSynthesis.speak(utterance);
    }
  };

  const checkSyllableMatch = () => {
    // Check if parts match the required challenge items or result block matches target
    const currentFinal = selectedFinal === '(нет)' ? '' : selectedFinal;

    const matchesName = assembledSyllable === activeChallenge.hangul;

    if (matchesName) {
      if (!solvedChallenges.includes(activeChallenge.hangul)) {
        setSolvedChallenges([...solvedChallenges, activeChallenge.hangul]);
        onXpEarned(25); // award robust experience
        onSyllableCountIncrement();
      }

      setSuccessAnimation(true);
      speakCombined();
      setTimeout(() => setSuccessAnimation(false), 2000);

      // Advance challenge index with circular modulo
      setTimeout(() => {
        setCurrentChallengeIndex((prev) => (prev + 1) % LEVEL_CHALLENGES.length);
      }, 1800);
    } else {
      // Play invalid buzzer vibration warning
      speakCombined();
    }
  };

  const getSyllableBreakdown = () => {
    const finalPartStr = selectedFinal === '(нет)' ? '' : ` + ${selectedFinal}`;
    return `${selectedInitial} + ${selectedVowel}${finalPartStr}`;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Interactive Assembly Workshop */}
      <div className="lg:col-span-8 flex flex-col card-glass rounded-3xl p-5 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <div className="p-1.5 bg-indigo-50 dark:bg-indigo-950/40 rounded-lg text-indigo-650 dark:text-indigo-400">
            <Trophy className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-sans font-bold text-slate-850 dark:text-white text-base tracking-tight">
              Конструктор корейских слогов (Сборка слов)
            </h3>
            <p className="text-xs text-slate-500">
              Корейское письмо объединяет буквы в слоги. Попробуйте собрать слог сами!
            </p>
          </div>
        </div>

        {/* Syllable Compound Generator Screen */}
        <div className="flex flex-col items-center justify-center py-6 px-4 bg-slate-100/30 dark:bg-slate-950/45 border border-slate-200 dark:border-slate-800/80 rounded-2xl mb-6 relative overflow-hidden">
          {successAnimation && (
            <div className="absolute inset-0 bg-green-500/10 dark:bg-green-500/5 flex flex-col items-center justify-center animate-fade-in z-10 backdrop-blur-[1px]">
              <div className="p-3 bg-green-500 text-white rounded-full scale-125 shadow-lg mb-2 animate-bounce">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <p className="text-sm font-semibold text-green-600 dark:text-green-400 animate-pulse">
                Правильно собран слог! +25 XP
              </p>
            </div>
          )}

          {/* Large dynamic korean character output */}
          <div className="relative group flex flex-col items-center justify-center">
            <div className="bg-slate-50 dark:bg-[#020617] border-2 border-dashed border-slate-300 dark:border-slate-800 w-36 h-36 rounded-3xl flex items-center justify-center shadow-inner relative hover:border-indigo-500 transition-colors">
              <span className="text-[72px] font-bold text-slate-900 dark:text-white font-korean drop-shadow">
                {assembledSyllable}
              </span>

              <button
                onClick={speakCombined}
                className="absolute right-2 bottom-2 p-2 bg-indigo-55/60 hover:bg-indigo-100 dark:bg-slate-800 dark:hover:bg-slate-750 text-indigo-650 dark:text-indigo-400 rounded-full transition hover:scale-105"
                title="Озвучить корейский слог"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="mt-4 text-center">
            <div className="text-xs font-semibold text-slate-400 dark:text-slate-500 tracking-wider">
              СХЕМА СЛОГА
            </div>
            <div className="text-base font-mono font-bold text-slate-700 dark:text-slate-300 mt-1">
              {getSyllableBreakdown()}
            </div>
            <div className="text-xs text-slate-500 mt-1 flex items-center justify-center gap-1">
              <Info className="w-3.5 h-3.5" />
              <span>
                (Чосон {selectedInitial} + Чжунсон {selectedVowel}{' '}
                {selectedFinal !== '(нет)' ? `+ Батчим ${selectedFinal}` : ''})
              </span>
            </div>
          </div>
        </div>

        {/* Picker Sections */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Initial block */}
          <div className="border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 p-3 rounded-xl">
            <h4 className="text-xs font-bold text-blue-600 dark:text-blue-400 mb-2 truncate">
              1. НАЧАЛЬНАЯ СОГЛАСНАЯ (초성)
            </h4>
            <div className="grid grid-cols-5 gap-1.5 max-h-[145px] overflow-y-auto pr-1">
              {SYLLABLE_COMPOSER_ITEMS.initials.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setSelectedInitial(item.symbol)}
                  className={`p-2 font-semibold text-sm rounded-lg border flex flex-col items-center transition ${
                    selectedInitial === item.symbol
                      ? 'bg-blue-600 border-blue-600 text-white'
                      : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-750'
                  }`}
                >
                  <span className="text-base font-bold">{item.symbol}</span>
                  <span className="text-[9px] opacity-75">{item.romanization}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Vowel block */}
          <div className="border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 p-3 rounded-xl">
            <h4 className="text-xs font-bold text-emerald-600 dark:text-emerald-400 mb-2 truncate">
              2. СРЕДНЯЯ ГЛАСНАЯ (중성)
            </h4>
            <div className="grid grid-cols-4 gap-1.5 max-h-[145px] overflow-y-auto pr-1">
              {SYLLABLE_COMPOSER_ITEMS.vowels.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setSelectedVowel(item.symbol)}
                  className={`p-2 font-semibold text-sm rounded-lg border flex flex-col items-center transition ${
                    selectedVowel === item.symbol
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-750'
                  }`}
                >
                  <span className="text-base font-bold">{item.symbol}</span>
                  <span className="text-[9px] opacity-75">{item.romanization}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Final block (Batchim) */}
          <div className="border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 p-3 rounded-xl">
            <h4 className="text-xs font-bold text-purple-600 dark:text-purple-400 mb-2 truncate">
              3. КОНЕЧНАЯ СОГЛАСНАЯ (종성)
            </h4>
            <div className="grid grid-cols-3 gap-1.5 max-h-[145px] overflow-y-auto pr-1">
              {SYLLABLE_COMPOSER_ITEMS.finals.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setSelectedFinal(item.symbol)}
                  className={`p-1.5 font-semibold text-xs rounded-lg border flex flex-col items-center justify-center transition ${
                    selectedFinal === item.symbol
                      ? 'bg-purple-600 border-purple-600 text-white'
                      : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-755'
                  }`}
                >
                  <span className="text-sm font-bold">{item.symbol}</span>
                  <span className="text-[9px] opacity-75">{item.romanization || 'none'}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Challenge Missions Section */}
      <div className="lg:col-span-4 flex flex-col card-glass rounded-3xl p-5">
        <h4 className="font-sans font-bold text-slate-850 dark:text-slate-100 text-sm flex items-center gap-1.5 mb-3">
          <Sparkles className="w-4 h-4 text-indigo-500 animate-pulse" />
          <span>Квесты сборщика (Челлендж)</span>
        </h4>

        <div className="bg-indigo-50/40 dark:bg-indigo-950/20 border-l-4 border-indigo-500 rounded-lg p-3 text-xs text-slate-600 dark:text-slate-400 mb-4">
          <span className="font-bold block text-indigo-700 dark:text-indigo-400">Ваша цель:</span>
          Используя три регулятора слева, воссоздайте требуемый слог. После этого нажмите кнопку проверки ниже!
        </div>

        {/* Current target block display */}
        <div className="bg-slate-100/40 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-4 flex flex-col items-center text-center shadow-inner mb-4">
          <span className="text-[10px] font-bold text-slate-400 dark:text-slate-550 tracking-wider">
            АКТИВНЫЙ ЧЕЛЛЕНДЖ
          </span>
          <span className="text-4xl font-black text-indigo-600 dark:text-indigo-400 my-2 font-korean drop-shadow-sm">
            {activeChallenge.hangul}
          </span>
          <div className="text-sm font-bold text-slate-850 dark:text-slate-200">
            {activeChallenge.roman.toUpperCase()} / {activeChallenge.cyrillic.toUpperCase()}
          </div>
          <div className="text-xs text-slate-500 mt-1 dark:text-slate-400">
            Значение: {activeChallenge.meaning}
          </div>
        </div>

        {/* Trigger Verification Action */}
        <button
          onClick={checkSyllableMatch}
          className="w-full btn-indigo-primary font-bold rounded-xl py-3 shadow-lg shadow-indigo-500/20 transition flex items-center justify-center gap-2 cursor-pointer"
        >
          <Volume2 className="w-5 h-5" />
          <span>Проверить и Озвучить</span>
        </button>

        {/* Completion scorecard tracker */}
        <div className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-800">
          <h5 className="text-xs font-bold text-slate-400 dark:text-slate-500 tracking-wider uppercase mb-2">
            Пройденные квесты ({solvedChallenges.length} / {LEVEL_CHALLENGES.length})
          </h5>
          <div className="flex flex-wrap gap-2 max-h-[140px] overflow-y-auto">
            {LEVEL_CHALLENGES.map((item, idx) => {
              const isCleared = solvedChallenges.includes(item.hangul);
              return (
                <button
                  key={item.hangul}
                  onClick={() => setCurrentChallengeIndex(idx)}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-all flex items-center gap-1.5 ${
                    currentChallengeIndex === idx
                      ? 'bg-indigo-100 border-indigo-400 text-indigo-750 dark:bg-indigo-900/40 dark:border-indigo-750 dark:text-indigo-300'
                      : isCleared
                      ? 'bg-green-50 border-green-200 text-green-700 dark:bg-green-950/30 dark:border-green-900/40 dark:text-green-400'
                      : 'bg-white border-slate-250 text-slate-500 dark:bg-slate-850 dark:border-slate-750 dark:text-slate-400 hover:border-indigo-550/30'
                  }`}
                >
                  {isCleared && <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />}
                  <span>{item.hangul}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
