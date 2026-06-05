/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Play, Volume2, Sparkles, CheckCircle2, XCircle, Award, RefreshCw, ChevronRight, HelpCircle, Flame } from 'lucide-react';
import { HANGUL_ALPHABET } from '../data';
import { HangulChar } from '../types';

interface QuizSectionProps {
  onQuizFinished: (score: number, total: number, xp: number) => void;
  onXpEarned: (xp: number) => void;
}

interface Question {
  type: 'symbol_to_trans' | 'trans_to_symbol' | 'audio_to_symbol';
  char: HangulChar;
  prompt: string;
  choices: string[];
  correct: string;
}

export default function QuizSection({ onQuizFinished, onXpEarned }: QuizSectionProps) {
  const [activeTab, setActiveTab] = useState<'setup' | 'playing' | 'results'>('setup');
  const [quizCategory, setQuizCategory] = useState<'all' | 'consonants' | 'vowels' | 'audio'>('all');
  
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [quizScore, setQuizScore] = useState(0);
  const [xpReward, setXpReward] = useState(0);

  // Helper: Play voice for a letter
  const speakAlphabet = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel(); // limit queues
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'ko-KR';
      utterance.rate = 0.75;
      window.speechSynthesis.speak(utterance);
    }
  };

  // Generate 10 random questions
  const generateQuiz = (category: typeof quizCategory) => {
    // 1. Filter characters by category
    let pool: HangulChar[] = [];
    if (category === 'all' || category === 'audio') {
      pool = HANGUL_ALPHABET;
    } else if (category === 'consonants') {
      pool = HANGUL_ALPHABET.filter(c => c.type.startsWith('consonant'));
    } else if (category === 'vowels') {
      pool = HANGUL_ALPHABET.filter(c => c.type.startsWith('vowel'));
    }

    if (pool.length === 0) pool = HANGUL_ALPHABET; // safety fallback

    // Shuffle pool
    const shuffledPool = [...pool].sort(() => Math.random() - 0.5);
    const size = Math.min(10, shuffledPool.length);
    const selectedChars = shuffledPool.slice(0, size);

    const generatedQs: Question[] = selectedChars.map((char) => {
      // Determine question type
      let qType: 'symbol_to_trans' | 'trans_to_symbol' | 'audio_to_symbol' = 'symbol_to_trans';
      if (category === 'audio') {
        qType = 'audio_to_symbol';
      } else {
        const rng = Math.random();
        if (rng < 0.35) {
          qType = 'symbol_to_trans';
        } else if (rng < 0.7) {
          qType = 'trans_to_symbol';
        } else {
          qType = 'audio_to_symbol';
        }
      }

      // Generate options (correct + 3 wrong)
      const correctOption = qType === 'symbol_to_trans' 
        ? `${char.romanization} (${char.cyrillic})`
        : char.char;

      const wrongOptionsPool = HANGUL_ALPHABET.filter(c => c.id !== char.id);
      const shuffledWrong = [...wrongOptionsPool].sort(() => Math.random() - 0.5);
      
      const wrongChoices = shuffledWrong.slice(0, 3).map(c => {
        return qType === 'symbol_to_trans'
          ? `${c.romanization} (${c.cyrillic})`
          : c.char;
      });

      const choices = [correctOption, ...wrongChoices].sort(() => Math.random() - 0.5);

      // Customize prompts
      let promptText = '';
      if (qType === 'symbol_to_trans') {
        promptText = `Какое чтение/произношение соответствует букве "${char.char}"?`;
      } else if (qType === 'trans_to_symbol') {
        promptText = `Какой символ соответствует звуку "${char.cyrillic}" / "${char.romanization}"?`;
      } else {
        promptText = 'Прослушайте аудио и выберите символ, который вы услышали:';
      }

      return {
        type: qType,
        char,
        prompt: promptText,
        choices,
        correct: correctOption
      };
    });

    setQuestions(generatedQs);
    setCurrentIdx(0);
    setSelectedAnswer(null);
    setIsAnswered(false);
    setQuizScore(0);
    setActiveTab('playing');

    // Auto voice if first question is audio
    if (generatedQs[0]?.type === 'audio_to_symbol') {
      setTimeout(() => speakAlphabet(generatedQs[0].char.char), 600);
    }
  };

  const handleAnswerSelect = (option: string) => {
    if (isAnswered) return;
    setSelectedAnswer(option);
  };

  const handleSubmit = () => {
    if (selectedAnswer === null || isAnswered) return;
    
    const isCorrect = (selectedAnswer === questions[currentIdx].correct);
    if (isCorrect) {
      setQuizScore(prev => prev + 1);
    } else {
      // Speak correct letter so user learns through reinforcement
      speakAlphabet(questions[currentIdx].char.char);
    }

    setIsAnswered(true);
  };

  const handleNext = () => {
    const nextIdx = currentIdx + 1;
    if (nextIdx < questions.length) {
      setCurrentIdx(nextIdx);
      setSelectedAnswer(null);
      setIsAnswered(false);
      // Auto-speak next question if audio
      if (questions[nextIdx]?.type === 'audio_to_symbol') {
        setTimeout(() => speakAlphabet(questions[nextIdx].char.char), 300);
      }
    } else {
      // Calculate XP
      const rawXp = quizScore * 10; // +10 XP per correct response
      const bonusXp = quizScore === questions.length ? 50 : 0; // Perfect score bonus
      const totalXp = rawXp + bonusXp;

      setXpReward(totalXp);
      onXpEarned(totalXp);
      onQuizFinished(quizScore, questions.length, totalXp);
      setActiveTab('results');
    }
  };

  return (
    <div className="card-glass rounded-3xl p-6 shadow-sm">
      {/* SECTION 1: QUIZ CONFIGURATION */}
      {activeTab === 'setup' && (
        <div className="flex flex-col items-center py-4">
          <div className="p-3 bg-indigo-50 dark:bg-indigo-900/30 rounded-full text-indigo-600 dark:text-indigo-400 mb-4 scale-110">
            <Award className="w-8 h-8" />
          </div>
          <h3 className="font-sans font-bold text-center text-slate-800 dark:text-white text-lg">
            Практические тесты & упражнения
          </h3>
          <p className="text-slate-500 text-xs text-center max-w-md mt-1 mb-6">
            Выберите категорию теста ниже. Каждый тест состоит из 10 интерактивных вопросов с мгновенным разбором ошибок.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-xl">
            {/* Category: All Mix */}
            <button
              onClick={() => setQuizCategory('all')}
              className={`p-4 rounded-2xl border-2 text-left transition-all duration-250 cursor-pointer hover-lift hover:scale-[1.025] ${
                quizCategory === 'all'
                  ? 'border-indigo-500 bg-indigo-50/10 dark:bg-indigo-950/25 shadow-md shadow-indigo-500/10 ring-1 ring-indigo-500/30'
                  : 'border-slate-100 dark:border-slate-800 bg-white/40 dark:bg-slate-900/35 hover:border-indigo-500/30'
              }`}
            >
              <div className="font-bold text-sm text-slate-850 dark:text-indigo-200">
                📚 Полный курс
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Все 40 букв алфавита. Случайные вопросы на знание форм, звуков и транскрипции.
              </p>
            </button>

            {/* Category: Consonants */}
            <button
              onClick={() => setQuizCategory('consonants')}
              className={`p-4 rounded-2xl border-2 text-left transition-all duration-250 cursor-pointer hover-lift hover:scale-[1.025] ${
                quizCategory === 'consonants'
                  ? 'border-indigo-500 bg-indigo-50/10 dark:bg-indigo-950/25 shadow-md shadow-indigo-500/10 ring-1 ring-indigo-500/30'
                  : 'border-slate-100 dark:border-slate-800 bg-white/40 dark:bg-slate-900/35 hover:border-indigo-500/30'
              }`}
            >
              <div className="font-bold text-sm text-slate-850 dark:text-indigo-200">
                자음 Согласные
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Простые и сдвоенные буквы (ㄱ, ㄴ, ㄲ, ㅉ...). Проверьте правильность чтения согласных.
              </p>
            </button>

            {/* Category: Vowels */}
            <button
              onClick={() => setQuizCategory('vowels')}
              className={`p-4 rounded-2xl border-2 text-left transition-all duration-250 cursor-pointer hover-lift hover:scale-[1.025] ${
                quizCategory === 'vowels'
                  ? 'border-indigo-500 bg-indigo-50/10 dark:bg-indigo-950/25 shadow-md shadow-indigo-500/10 ring-1 ring-indigo-500/30'
                  : 'border-slate-100 dark:border-slate-800 bg-white/40 dark:bg-slate-900/35 hover:border-indigo-500/30'
              }`}
            >
              <div className="font-bold text-sm text-slate-850 dark:text-indigo-200">
                모음 Гласные
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Базовые и сложные дифтонги (ㅏ, ㅑ, ㅘ, ㅢ...). Тренируйте чтение сложных звуков.
              </p>
            </button>

            {/* Category: Audio Speech Pronunciation */}
            <button
              onClick={() => setQuizCategory('audio')}
              className={`p-4 rounded-2xl border-2 text-left transition-all duration-250 cursor-pointer hover-lift hover:scale-[1.025] ${
                quizCategory === 'audio'
                  ? 'border-indigo-500 bg-indigo-50/10 dark:bg-indigo-950/25 shadow-md shadow-indigo-500/10 ring-1 ring-indigo-500/30'
                  : 'border-slate-100 dark:border-slate-800 bg-white/40 dark:bg-slate-900/35 hover:border-indigo-500/30'
              }`}
            >
              <div className="font-bold text-sm text-slate-850 dark:text-indigo-200">
                🎧 Аудио-тест на слух
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Узнайте произношение на слух! Прослушайте корейский звук и выберите верный элемент.
              </p>
            </button>
          </div>

          <button
            onClick={() => generateQuiz(quizCategory)}
            className="mt-8 btn-indigo-primary font-bold rounded-2xl px-10 py-3 shadow-lg shadow-indigo-500/20 transform transition active:scale-95 flex items-center gap-2 cursor-pointer"
          >
            <Play className="w-5 h-5 fill-current" />
            <span>Начать практический тест</span>
          </button>
        </div>
      )}

      {/* SECTION 2: ACTIVE PLAYING */}
      {activeTab === 'playing' && questions[currentIdx] && (
        <div>
          {/* Progress indicators wrapper */}
          <div className="flex items-center justify-between gap-3 text-xs mb-5 text-slate-400 font-mono">
            <span>ВОПРОС {currentIdx + 1} ИЗ {questions.length}</span>
            <div className="flex-1 max-w-xs h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div 
                className="h-full bg-indigo-600 transition-all duration-300"
                style={{ width: `${((currentIdx + 1) / questions.length) * 100}%` }}
              />
            </div>
            <span className="font-semibold text-slate-700 dark:text-slate-300">Точность: {quizScore}/{questions.length}</span>
          </div>

          {/* Core Question Card */}
          <div className="flex flex-col items-center mb-6">
            <h4 className="text-slate-800 dark:text-slate-150 text-base font-semibold text-center mt-2 max-w-lg">
              {questions[currentIdx].prompt}
            </h4>

            {/* Visual character or listening assistance helper */}
            <div className="my-5 w-48 h-48 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850 rounded-3xl flex flex-col items-center justify-center relative shadow-inner">
              {questions[currentIdx].type === 'audio_to_symbol' ? (
                <>
                  <button 
                    onClick={() => speakAlphabet(questions[currentIdx].char.char)}
                    className="p-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full shadow-md animate-radial-ping transition duration-200"
                  >
                    <Volume2 className="w-8 h-8" />
                  </button>
                  <span className="text-[10px] text-slate-400 mt-2 font-mono">(Нажмите для повтора)</span>
                </>
              ) : (
                <>
                  <span className="text-8xl font-black text-slate-900 dark:text-white font-korean">
                    {questions[currentIdx].char.char}
                  </span>
                  {isAnswered && (
                    <button 
                      onClick={() => speakAlphabet(questions[currentIdx].char.char)}
                      className="absolute bottom-2 p-1.5 bg-white dark:bg-slate-800 border dark:border-slate-700 hover:bg-slate-50 rounded-full text-slate-600 dark:text-slate-300"
                      title="Озвучить"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Options Grid selector */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
            {questions[currentIdx].choices.map((option) => {
              const isSelected = selectedAnswer === option;
              let btnClass = 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 hover:bg-slate-50';
              
              if (isSelected) {
                btnClass = 'border-indigo-600 bg-indigo-50/60 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-200';
              }

              if (isAnswered) {
                const isCorrect = option === questions[currentIdx].correct;
                if (isCorrect) {
                  btnClass = 'border-green-600 bg-green-50 dark:bg-green-950/40 text-green-700 dark:text-green-300 font-bold';
                } else if (isSelected) {
                  btnClass = 'border-red-600 bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-400 font-bold';
                } else {
                  btnClass = 'opacity-40 border-slate-100 dark:border-slate-850 bg-slate-50/50 dark:bg-slate-950 text-slate-400 cursor-not-allowed';
                }
              }

              return (
                <button
                  key={option}
                  onClick={() => handleAnswerSelect(option)}
                  disabled={isAnswered}
                  className={`p-4 rounded-xl border-2 text-center text-sm font-semibold transition ${btnClass}`}
                >
                  {option}
                </button>
              );
            })}
          </div>

          {/* Interaction controller status bar */}
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            {!isAnswered ? (
              <button
                onClick={handleSubmit}
                disabled={selectedAnswer === null}
                className={`py-3 px-8 rounded-xl font-bold text-sm shadow transition duration-150 flex items-center gap-1.5 ${
                  selectedAnswer === null
                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed dark:bg-slate-800 dark:text-slate-500 shadow-none'
                    : 'bg-indigo-600 hover:bg-indigo-755 text-white active:scale-95'
                }`}
              >
                <span>Ответить</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={handleNext}
                className="py-3 px-8 bg-green-600 hover:bg-green-700 text-white font-bold text-sm rounded-xl shadow active:scale-95 transition flex items-center gap-1.5"
              >
                <span>{currentIdx + 1 < questions.length ? 'Дальше' : 'Завершить'}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* SECTION 3: RESULTS SCREEN */}
      {activeTab === 'results' && (
        <div className="flex flex-col items-center text-center py-6">
          <div className="p-4 bg-amber-50 dark:bg-amber-950/40 rounded-full text-amber-500 mb-4 animate-bounce">
            <Award className="w-12 h-12" />
          </div>

          <h3 className="font-sans font-extrabold text-2xl text-slate-850 dark:text-white">
            Тест завершен!
          </h3>
          <p className="text-slate-500 text-xs mt-1">
            Отличная практическая тренировка, закрепляющая заложенные знания!
          </p>

          <div className="grid grid-cols-2 gap-4 w-full max-w-sm my-6">
            <div className="bg-slate-50 dark:bg-slate-950 border dark:border-slate-850 p-4 rounded-2xl flex flex-col items-center">
              <span className="text-xs text-slate-450 font-medium">Точность ответов</span>
              <span className="text-2xl font-black text-indigo-600 dark:text-indigo-400 mt-1">
                {Math.round((quizScore / questions.length) * 100)}%
              </span>
              <span className="text-[10px] text-slate-500 font-mono mt-0.5">({quizScore} из {questions.length})</span>
            </div>

            <div className="bg-slate-50 dark:bg-slate-950 border dark:border-slate-850 p-4 rounded-2xl flex flex-col items-center">
              <span className="text-xs text-slate-450 font-medium">Опыт получен</span>
              <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1 flex items-center gap-1">
                <Sparkles className="w-4 h-4 text-amber-500 fill-amber-500" />
                <span>+{xpReward} XP</span>
              </span>
              <span className="text-[10px] text-slate-500 font-mono mt-0.5">
                {quizScore === questions.length ? 'Бонус за 100%!' : 'Завершено'}
              </span>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => setActiveTab('setup')}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl px-6 py-2.5 shadow transition text-sm flex items-center gap-1"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Пройти еще раз</span>
            </button>
            <button
              onClick={() => setActiveTab('setup')}
              className="border border-slate-200 dark:border-slate-850 hover:bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-350 dark:hover:bg-slate-700 font-semibold rounded-xl px-6 py-2.5 transition text-sm"
            >
              Сменить тему теста
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
