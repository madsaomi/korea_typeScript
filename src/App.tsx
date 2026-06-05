/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Flame, Award, BookOpen, Puzzle, HelpCircle, Calendar, 
  Download, Volume2, Cloud, Sun, Moon, Sparkles, CheckCircle2,
  Info, Search, ChevronRight, Bookmark, ArrowRight, ShieldCheck, Laptop
} from 'lucide-react';

import { HANGUL_ALPHABET, KOREAN_VOCABULARY } from './data';
import { HangulChar, UserStats, ProgressState } from './types';

// Import subcomponents
import TracingCanvas from './components/TracingCanvas';
import SyllableBuilder from './components/SyllableBuilder';
import QuizSection from './components/QuizSection';
import StatsDashboard from './components/StatsDashboard';
import VocabularySection from './components/VocabularySection';
import SyncPanel from './components/SyncPanel';

export default function App() {
  // --- Standard Themes Toggle (Twilight dark theme is default!) ---
  const [isDarkMode, setIsDarkMode] = useState<boolean>(true);

  // --- Core State Variables ---
  const [activeTab, setActiveTab] = useState<'alphabet' | 'composer' | 'tests' | 'stats' | 'vocab' | 'sync'>('alphabet');
  
  // Hangul Selection State
  const [selectedCharId, setSelectedCharId] = useState<string>('g');
  const [alphabetCategory, setAlphabetCategory] = useState<'all' | 'consonant_basic' | 'consonant_double' | 'vowel_basic' | 'vowel_complex'>('all');
  const [charSearchQuery, setCharSearchQuery] = useState<string>('');

  // Flashcard Mode state
  const [isFlashcardMode, setIsFlashcardMode] = useState<boolean>(false);
  const [flashcardChar, setFlashcardChar] = useState<any | null>(null);
  const [isFlipped, setIsFlipped] = useState<boolean>(false);
  const [flashcardStats, setFlashcardStats] = useState<{ correct: number; total: number }>({ correct: 0, total: 0 });

  // Daily alarm reminders simulation schema
  const [remindersEnabled, setRemindersEnabled] = useState<boolean>(true);
  const [reminderHour, setReminderHour] = useState<number>(20); // 20:00 (Evening study hour)

  // XP and general metrics states
  const [stats, setStats] = useState<UserStats>({
    learnedCount: 0,
    quizCount: 0,
    correctAnswers: 0,
    streak: 1,
    lastActiveDate: new Date().toISOString().split('T')[0],
    activeDates: [new Date().toISOString().split('T')[0]],
    xp: 120 // base starting xp for nice UI motivation
  });

  const [progress, setProgress] = useState<ProgressState>({
    charactersState: {}, // ID -> 'new' | 'learning' | 'learned'
    quizAccuracy: {},
    achievements: [],
    vocabularyProgress: {},
    syncKey: null,
    syncEmail: null,
    lastSyncedAt: null
  });

  // --- Initial Loading on Mounting ---
  useEffect(() => {
    // 1. Theme recovery
    const savedTheme = localStorage.getItem('hangul_theme');
    if (savedTheme === 'light') {
      setIsDarkMode(false);
    } else {
      setIsDarkMode(true);
    }

    // 2. Load Stats
    const savedStats = localStorage.getItem('hangul_stats');
    const savedProgress = localStorage.getItem('hangul_progress');
    const savedRemindersEnabled = localStorage.getItem('hangul_reminders_enabled');
    const savedRemindersHour = localStorage.getItem('hangul_reminders_hour');

    if (savedStats) {
      try {
        const parsedStats = JSON.parse(savedStats);
        setStats(parsedStats);
      } catch (e) {
        console.error('Error loading stats', e);
      }
    }

    if (savedProgress) {
      try {
        const parsedProgress = JSON.parse(savedProgress);
        setProgress(parsedProgress);
      } catch (e) {
        console.error('Error loading progress', e);
      }
    }

    if (savedRemindersEnabled) {
      setRemindersEnabled(savedRemindersEnabled === 'true');
    }
    if (savedRemindersHour) {
      setReminderHour(Number(savedRemindersHour));
    }

    // Daily streak check calculations
    updateSessionStreak();
  }, []);

  // --- Save State trigger triggers ---
  const saveAllToLocalStorage = (newStats: UserStats, newProgress: ProgressState) => {
    localStorage.setItem('hangul_stats', JSON.stringify(newStats));
    localStorage.setItem('hangul_progress', JSON.stringify(newProgress));
  };

  useEffect(() => {
    localStorage.setItem('hangul_reminders_enabled', String(remindersEnabled));
    localStorage.setItem('hangul_reminders_hour', String(reminderHour));
  }, [remindersEnabled, reminderHour]);

  // Adjust theme dynamically inside CSS document roots
  useEffect(() => {
    const root = window.document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
      localStorage.setItem('hangul_theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('hangul_theme', 'light');
    }
  }, [isDarkMode]);

  // Streak update check algorithm
  const updateSessionStreak = () => {
    const today = new Date().toISOString().split('T')[0];
    
    setStats((prev) => {
      let currentStreak = prev.streak || 1;
      let dates = [...(prev.activeDates || [])];

      if (!dates.includes(today)) {
        dates.push(today);
      }

      const lastDate = prev.lastActiveDate;
      if (lastDate && lastDate !== today) {
        // Calculate days difference
        const lastDateObj = new Date(lastDate);
        const todayObj = new Date(today);
        const timeDiff = Math.abs(todayObj.getTime() - lastDateObj.getTime());
        const diffDays = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));

        if (diffDays === 1) {
          currentStreak += 1; // adjacent study logs -> increment streak campfire!
        } else if (diffDays > 1) {
          currentStreak = 1; // streak interrupted -> start again from 1
        }
      }

      const updated = {
        ...prev,
        streak: currentStreak,
        lastActiveDate: today,
        activeDates: dates
      };

      localStorage.setItem('hangul_stats', JSON.stringify(updated));
      return updated;
    });
  };

  // --- Custom Progress action modifiers ---
  const handleXpEarned = (reward: number) => {
    setStats((prev) => {
      const updated = { ...prev, xp: prev.xp + reward };
      saveAllToLocalStorage(updated, progress);
      return updated;
    });
  };

  const handleSyllableComposerCompleted = () => {
    setProgress((prev) => {
      const achievementsList = [...prev.achievements];
      if (!achievementsList.includes('syllable_champion')) {
        achievementsList.push('syllable_champion');
      }
      const updated = { ...prev, achievements: achievementsList };
      saveAllToLocalStorage(stats, updated);
      return updated;
    });
  };

  const handleVocabExportedStats = () => {
    setProgress((prev) => {
      const achievementsList = [...prev.achievements];
      if (!achievementsList.includes('export_scholar')) {
        achievementsList.push('export_scholar');
      }
      const updated = { ...prev, achievements: achievementsList };
      saveAllToLocalStorage(stats, updated);
      return updated;
    });
  };

  const handleCharacterStatusToggle = (charId: string) => {
    setProgress((prev) => {
      const states = { ...prev.charactersState };
      const current = states[charId] || 'new';
      
      let nextState: 'new' | 'learning' | 'learned' = 'learning';
      let xpDelta = 0;

      if (current === 'new') {
        nextState = 'learning';
        xpDelta = 10;
      } else if (current === 'learning') {
        nextState = 'learned';
        xpDelta = 30; // significant reward on full learning mastering!
      } else {
        nextState = 'new';
        xpDelta = -40; // subtraction check
      }

      states[charId] = nextState;

      // Check achievements triggers
      const achievementsList = [...prev.achievements];
      
      // Look up total learned
      const learnedListCount = Object.values(states).filter(s => s === 'learned').length;
      if (learnedListCount >= 1 && !achievementsList.includes('first_steps')) {
        achievementsList.push('first_steps');
      }

      // Check consonants learned
      const consonantsLearned = Object.entries(states).filter(([id, state]) => {
        const item = HANGUL_ALPHABET.find(c => c.id === id);
        return state === 'learned' && item?.type.startsWith('consonant');
      }).length;
      if (consonantsLearned >= 5 && !achievementsList.includes('consonant_novice')) {
        achievementsList.push('consonant_novice');
      }

      // Check vowels learned
      const vowelsLearned = Object.entries(states).filter(([id, state]) => {
        const item = HANGUL_ALPHABET.find(c => c.id === id);
        return state === 'learned' && item?.type.startsWith('vowel');
      }).length;
      if (vowelsLearned >= 5 && !achievementsList.includes('vowel_novice')) {
        achievementsList.push('vowel_novice');
      }

      const updatedProgress = { ...prev, charactersState: states, achievements: achievementsList };
      
      setStats((prevStats) => {
        const updatedStats = {
          ...prevStats,
          learnedCount: learnedListCount,
          xp: Math.max(0, prevStats.xp + xpDelta)
        };
        saveAllToLocalStorage(updatedStats, updatedProgress);
        return updatedStats;
      });

      return updatedProgress;
    });
  };

  const handleQuizFinished = (score: number, total: number, earnedXp: number) => {
    setProgress((prev) => {
      const achievementsList = [...prev.achievements];
      if (score === total && !achievementsList.includes('quiz_master')) {
        achievementsList.push('quiz_master');
      }

      const updatedProgress = { ...prev, achievements: achievementsList };
      
      setStats((prevStats) => {
        const updatedStats = {
          ...prevStats,
          quizCount: prevStats.quizCount + 1,
          correctAnswers: prevStats.correctAnswers + score
        };
        saveAllToLocalStorage(updatedStats, updatedProgress);
        return updatedStats;
      });

      return updatedProgress;
    });
  };

  // --- Restore user profile / sync configuration settings from API ---
  const handleSyncRestore = (loadedStats: UserStats, loadedProgress: ProgressState, email: string, key: string) => {
    const updatedStats = { ...loadedStats };
    const updatedProgress = {
      ...loadedProgress,
      syncEmail: email,
      syncKey: key,
      lastSyncedAt: new Date().toISOString()
    };

    setStats(updatedStats);
    setProgress(updatedProgress);
    saveAllToLocalStorage(updatedStats, updatedProgress);
  };

  const handleSyncLink = (email: string, key: string) => {
    setProgress((prev) => {
      const updated = {
        ...prev,
        syncEmail: email,
        syncKey: key,
        lastSyncedAt: new Date().toISOString()
      };
      saveAllToLocalStorage(stats, updated);
      return updated;
    });
  };

  // Speaks character selection
  const speakCharacter = (char: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(char);
      utterance.lang = 'ko-KR';
      utterance.rate = 0.75;
      window.speechSynthesis.speak(utterance);
    }
  };

  // Start flashcard mode
  const startFlashcardMode = () => {
    const pool = searchedCharacters.length > 0 ? searchedCharacters : HANGUL_ALPHABET;
    const randomChar = pool[Math.floor(Math.random() * pool.length)];
    setFlashcardChar(randomChar);
    setIsFlipped(false);
    setIsFlashcardMode(true);
    setFlashcardStats({ correct: 0, total: 0 });
    if (randomChar) {
      setTimeout(() => speakCharacter(randomChar.char), 150);
    }
  };

  // Pick another random character
  const nextFlashcard = () => {
    const pool = searchedCharacters.length > 0 ? searchedCharacters : HANGUL_ALPHABET;
    let randomChar = pool[Math.floor(Math.random() * pool.length)];
    if (pool.length > 1 && flashcardChar) {
      let attempts = 0;
      while (randomChar.id === flashcardChar.id && attempts < 10) {
        randomChar = pool[Math.floor(Math.random() * pool.length)];
        attempts++;
      }
    }
    setFlashcardChar(randomChar);
    setIsFlipped(false);
    if (randomChar) {
      setTimeout(() => speakCharacter(randomChar.char), 150);
    }
  };

  // Log answer correctly
  const handleFlashcardCorrect = () => {
    if (flashcardChar) {
      const currentStatus = progress.charactersState[flashcardChar.id] || 'new';
      if (currentStatus === 'new') {
        setProgress((prev) => {
          const newState = { ...prev, charactersState: { ...prev.charactersState, [flashcardChar.id]: 'learning' } };
          saveAllToLocalStorage(stats, newState);
          return newState;
        });
      }
      handleXpEarned(5); // 5 XP reward
    }
    setFlashcardStats(prev => ({ correct: prev.correct + 1, total: prev.total + 1 }));
    nextFlashcard();
  };

  const handleFlashcardForgot = () => {
    setFlashcardStats(prev => ({ ...prev, total: prev.total + 1 }));
    nextFlashcard();
  };

  // Filter HANGUL alphabet depending on sidebar categories & search input
  const searchedCharacters = HANGUL_ALPHABET.filter((char) => {
    const matchesSearch = 
      char.char.toLowerCase().includes(charSearchQuery.toLowerCase()) ||
      char.name.toLowerCase().includes(charSearchQuery.toLowerCase()) ||
      char.romanization.toLowerCase().includes(charSearchQuery.toLowerCase()) ||
      char.cyrillic.toLowerCase().includes(charSearchQuery.toLowerCase());

    const matchesCategory = 
      alphabetCategory === 'all' || 
      char.type === alphabetCategory;

    return matchesSearch && matchesCategory;
  });

  const selectedChar = HANGUL_ALPHABET.find(c => c.id === selectedCharId) || HANGUL_ALPHABET[0];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#020617] text-slate-800 dark:text-slate-100 transition-colors duration-200 relative overflow-x-hidden">
      
      {/* Ambient gradient backgrounds for premium polish */}
      <div className="absolute top-[-100px] left-[-100px] md:top-[80px] md:left-[15%] w-[350px] md:w-[600px] h-[350px] md:h-[600px] bg-indigo-500/10 dark:bg-indigo-500/5 rounded-full blur-[80px] md:blur-[140px] pointer-events-none -y-10 z-0" />
      <div className="absolute bottom-[10%] right-[5%] w-[350px] md:w-[500px] h-[350px] md:h-[500px] bg-emerald-500/10 dark:bg-emerald-500/5 rounded-full blur-[80px] md:blur-[140px] pointer-events-none -y-10 z-0" />

      {/* HEADER SECTION BAR */}
      <header className="border-b border-slate-200 dark:border-slate-850 bg-white dark:bg-[#0f172a]/90 sticky top-0 z-30 shadow-sm backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          
          {/* Brand logotype */}
          <div className="flex items-center gap-2">
            <div className="p-2 bg-indigo-650 rounded-2xl text-white shadow-md shadow-indigo-500/20 flex items-center justify-center">
              <span className="font-sans font-black text-lg tracking-wider">한</span>
            </div>
            <div>
              <span className="text-sm font-sans font-bold text-slate-850 dark:text-white tracking-tight flex items-center gap-1.5">
                <span>한글 Школа (Hangul School)</span>
                <span className="text-[10px] font-mono font-medium px-2 py-0.5 bg-emerald-500/15 text-emerald-500 rounded-full flex items-center gap-1 shrink-0">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" />
                  <span>Офлайн-режим</span>
                </span>
              </span>
              <p className="text-[10px] text-slate-400">Интерактивный учебник корейской письменности</p>
            </div>
          </div>

          {/* Indicators details counters & actions */}
          <div className="flex items-center gap-4">
            
            {/* Fire flame streak indicator */}
            <div className="flex items-center gap-1 bg-red-500/10 dark:bg-red-500/15 border border-red-500/20 rounded-xl px-2.5 py-1 text-red-500 text-xs font-bold shadow-sm" title="Ваша тренировочная серия дней!">
              <Flame className="w-4 h-4 fill-current animate-pulse" />
              <span>{stats.streak} ДН</span>
            </div>

            {/* Exp star indicator */}
            <div className="flex items-center gap-1 bg-indigo-500/10 dark:bg-indigo-500/15 border border-indigo-500/20 rounded-xl px-2.5 py-1 text-indigo-500 text-xs font-bold shadow-sm" title="Ваш заработанный опыт в обучении!">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>{stats.xp} XP</span>
            </div>

            {/* Dark & Light mode switch widget toggle */}
            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="p-2 bg-slate-100 hover:bg-slate-205 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-655 dark:text-slate-350 rounded-xl transition"
              title="Переключить тему оформления"
            >
              {isDarkMode ? <Sun className="w-4.5 h-4.5 text-amber-500" /> : <Moon className="w-4.5 h-4.5 text-blue-600" />}
            </button>

          </div>

        </div>
      </header>

      {/* TABS NAVIGATION TRAY CONTROL ROW */}
      <div className="border-b border-slate-200 dark:border-slate-850 bg-white/70 dark:bg-[#0f172a]/75 backdrop-blur-md sticky top-[57px] z-20 overflow-x-auto">
        <div className="max-w-7xl mx-auto px-4 flex space-x-1.5 py-2 whitespace-nowrap scrollbar-none">
          {[
            { id: 'alphabet', label: '📖 Карточки Букв', icon: BookOpen },
            { id: 'composer', label: '🎮 Конструктор Слогов', icon: Puzzle },
            { id: 'tests', label: '📝 Практический Тест', icon: HelpCircle },
            { id: 'stats', label: '📊 Достижения & Статистика', icon: Calendar },
            { id: 'vocab', label: '📕 Разговорник & Экспорт', icon: Download },
            { id: 'sync', label: '☁️ Резервные Копии & Синхронизация', icon: Cloud }
          ].map((tab) => {
            const Icon = tab.icon;
            const IsActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`relative flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-colors duration-200 outline-none select-none ${
                  IsActive
                    ? 'text-white font-bold'
                    : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-900/60 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 border border-transparent dark:border-slate-800/50'
                }`}
              >
                {IsActive && (
                  <motion.div
                    layoutId="activeTabIndicator"
                    className="absolute inset-0 bg-indigo-650 rounded-xl shadow-md shadow-indigo-500/20"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                <Icon className={`w-4 h-4 z-10 transition-transform ${IsActive ? 'scale-110' : ''}`} />
                <span className="z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* CORE WORKSPACE CONTENT WINDOW */}
      <main className="max-w-7xl mx-auto px-4 py-6 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.22, ease: [0.25, 1, 0.5, 1] }}
          >
            {/* TAB 1: CARD ALPHABET TRAINER */}
            {activeTab === 'alphabet' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 leading-relaxed">
                
                {/* Sidebar filter column list */}
                <div className="lg:col-span-8 space-y-4">
                  
                  {/* Filter selectors toolbar */}
                  <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 card-glass p-4 rounded-3xl shadow-sm">
                    
                    {/* Visual Category switches */}
                    <div className="flex flex-wrap items-center gap-1.5 flex-1 lg:flex-none">
                      {[
                        { id: 'all', label: '🌈 Все буквы' },
                        { id: 'consonant_basic', label: 'Согласные' },
                        { id: 'consonant_double', label: 'Сдвоенные' },
                        { id: 'vowel_basic', label: 'Гласные' },
                        { id: 'vowel_complex', label: 'Сложные' }
                      ].map((cat) => (
                        <button
                          key={cat.id}
                          onClick={() => setAlphabetCategory(cat.id as any)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all duration-200 cursor-pointer ${
                            alphabetCategory === cat.id
                              ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 border-transparent text-white shadow-md shadow-indigo-500/10'
                              : 'border-slate-200 dark:border-slate-800/80 bg-white/50 dark:bg-slate-950/45 text-slate-600 hover:text-slate-900 dark:text-slate-350 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-900'
                          }`}
                        >
                          {cat.label}
                        </button>
                      ))}

                      <div className="h-4 w-px bg-slate-300 dark:bg-slate-800 mx-1 hidden md:block" />

                      {/* QUICK REPETITION Trigger */}
                      <button
                        onClick={startFlashcardMode}
                        className="px-3.5 py-1.5 rounded-xl text-xs font-bold border border-transparent bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-md shadow-orange-500/10 hover-lift active:scale-95 transition-all duration-200 cursor-pointer flex items-center gap-1.5 hover:scale-[1.03]"
                        title="Режим карточек: быстрое повторение случайных слогов и букв"
                      >
                        <Sparkles className="w-3.5 h-3.5 animate-pulse text-amber-100" />
                        <span>🗂️ Быстрое повторение</span>
                      </button>
                    </div>

                    {/* Local instant Search bar */}
                    <div className="relative w-full md:w-56">
                      <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input
                        type="text"
                        placeholder="Поиск буквы..."
                        value={charSearchQuery}
                        onChange={(e) => setCharSearchQuery(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl pl-8.5 pr-3 py-1.5 text-xs text-slate-800 dark:text-slate-150 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                  </div>

                  {/* Grid of Korean alphabet modules tiles */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 card-glass p-5 rounded-3xl shadow-sm">
                    {searchedCharacters.map((char) => {
                      const state = progress.charactersState[char.id] || 'new';
                      const isSelected = selectedCharId === char.id;

                      return (
                        <button
                          key={char.id}
                          onClick={() => {
                            setSelectedCharId(char.id);
                            speakCharacter(char.char);
                          }}
                          className={`p-4 border-2 rounded-2xl text-center relative transition-all duration-200 hover-lift hover:scale-[1.03] flex flex-col items-center justify-center cursor-pointer ${
                            isSelected
                              ? 'border-indigo-600 bg-indigo-55/10 dark:bg-indigo-950/30 shadow-md shadow-indigo-505/10 ring-2 ring-indigo-500/20 text-indigo-700 dark:text-indigo-300'
                              : 'border-slate-100 dark:border-slate-800 bg-white/70 dark:bg-slate-900/40 backdrop-blur-xs hover:border-indigo-500/40 dark:hover:border-indigo-500/30'
                          }`}
                        >
                          {/* Badge learned status indicators */}
                          <span className={`absolute top-2 right-2 w-2.5 h-2.5 rounded-full ${
                            state === 'learned'
                              ? 'bg-emerald-500'
                              : state === 'learning'
                              ? 'bg-amber-500'
                              : 'bg-slate-200 dark:bg-slate-800'
                          }`} title={state === 'learned' ? 'Символ выучен!' : state === 'learning' ? 'В процессе изучения' : 'Новое'} />

                          {/* Korean visual character tag */}
                          <span className="text-4xl font-extrabold text-slate-850 dark:text-white font-korean mt-2">
                            {char.char}
                          </span>

                          {/* Sound trans tag */}
                          <span className="text-xs font-mono font-bold text-slate-500 mt-2">
                            {char.cyrillic}
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono tracking-wide mt-0.5">
                            [{char.romanization}]
                          </span>
                        </button>
                      );
                    })}

                    {searchedCharacters.length === 0 && (
                      <div className="col-span-full py-16 text-center text-slate-400 text-xs">
                        Ни одной буквы корейского не найдено в данной категории.
                      </div>
                    )}
                  </div>

                </div>

                {/* Alphabet Character Detail inspect column */}
                <div className="lg:col-span-4 space-y-4">
                  {selectedChar && (
                    <div className="card-glass rounded-3xl p-5 shadow-sm space-y-4 flex flex-col relative overflow-hidden">
                      
                      {/* Status element flag */}
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 tracking-wider">ДЕТАЛИ СИМВОЛА</span>
                        <button
                          onClick={() => handleCharacterStatusToggle(selectedChar.id)}
                          className={`text-xs font-bold px-3 py-1 rounded-full border transition duration-155 flex items-center gap-1 ${
                            (progress.charactersState[selectedChar.id] || 'new') === 'learned'
                              ? 'bg-emerald-500 border-emerald-500 text-white'
                              : (progress.charactersState[selectedChar.id] || 'new') === 'learning'
                              ? 'bg-amber-100 hover:bg-amber-200 border-amber-300 text-amber-800 dark:bg-amber-955/30 dark:border-amber-800 dark:text-amber-400'
                              : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 dark:text-slate-350 text-slate-600 border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          {(progress.charactersState[selectedChar.id] || 'new') === 'learned' ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5 fill-current" />
                              <span>Выучено (+30 XP)</span>
                            </>
                          ) : (progress.charactersState[selectedChar.id] || 'new') === 'learning' ? (
                            <span>Изучаю (+10 XP)</span>
                          ) : (
                            <span>Не пройдено</span>
                          )}
                        </button>
                      </div>

                      {/* Character presentation card */}
                      <div className="flex flex-col items-center py-6 bg-slate-100/40 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800/80 rounded-3xl relative shadow-inner">
                        <span className="text-[100px] leading-none font-korean font-bold text-slate-900 dark:text-slate-100 drop-shadow">
                          {selectedChar.char}
                        </span>
                        <h3 className="text-sm font-sans font-medium text-slate-750 mt-2 dark:text-slate-400 tracking-tight">
                          {selectedChar.name}
                        </h3>

                        {/* Voicing button action native speaker */}
                        <button
                          onClick={() => speakCharacter(selectedChar.char)}
                          className="absolute right-4 bottom-4 p-2.5 bg-indigo-650 hover:bg-indigo-700 text-white rounded-full transition shadow-lg shadow-indigo-500/20 hover:scale-105"
                          title="Носитель языка: Озвучить произношение символа"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Phonetic Pronunciation tables */}
                      <div className="grid grid-cols-2 gap-3.5 pt-2">
                        <div className="p-3.5 bg-slate-100/40 dark:bg-slate-950/45 border border-slate-200/50 dark:border-slate-800/80 rounded-2xl">
                          <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 tracking-wider block">НА КИРИЛЛИЦЕ</span>
                          <strong className="text-base font-bold text-slate-800 dark:text-white mt-1 block">
                            {selectedChar.cyrillic}
                          </strong>
                        </div>
                        <div className="p-3.5 bg-slate-100/40 dark:bg-slate-950/45 border border-slate-200/50 dark:border-slate-800/80 rounded-2xl">
                          <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 tracking-wider block">РОМАНИЗАЦИЯ</span>
                          <strong className="text-base font-bold text-slate-850 dark:text-white mt-1 block font-mono">
                            {selectedChar.romanization}
                          </strong>
                        </div>
                      </div>

                      {/* Mnemonic clues helpful hints */}
                      <div className="p-4 bg-amber-50/25 dark:bg-amber-950/10 border border-amber-500/20 rounded-2xl text-[11px] text-slate-600 dark:text-amber-400 leading-normal flex items-start gap-2">
                        <Info className="w-4.5 h-4.5 text-amber-550 shrink-0 mt-0.5" />
                        <div>
                          <strong className="font-bold block text-amber-700 dark:text-amber-300">Памятная подсказка:</strong>
                          <p className="mt-1">{selectedChar.mnemonic}</p>
                        </div>
                      </div>

                      {/* Canvas Tracing module panel */}
                      <TracingCanvas character={selectedChar.char} pronunciation={selectedChar.cyrillic} />

                    </div>
                  )}
                </div>
                
              </div>
            )}

            {/* TAB 2: SYLLABLE BLOCK COMPOSER Mini-game */}
            {activeTab === 'composer' && (
              <SyllableBuilder 
                onXpEarned={handleXpEarned} 
                onSyllableCountIncrement={handleSyllableComposerCompleted} 
              />
            )}

            {/* TAB 3: QUIZZES AND PRACTICAL TESTS */}
            {activeTab === 'tests' && (
              <QuizSection 
                onQuizFinished={handleQuizFinished} 
                onXpEarned={handleXpEarned} 
              />
            )}

            {/* TAB 4: CALENDAR STATS AND REWARDS DASHBOARD */}
            {activeTab === 'stats' && (
              <StatsDashboard
                stats={stats}
                progress={progress}
                notificationsEnabled={remindersEnabled}
                notificationHour={reminderHour}
                onNotificationToggle={setRemindersEnabled}
                onNotificationHourChange={setReminderHour}
              />
            )}

            {/* TAB 5: DICTIONARY AND EXPORTS STAGE */}
            {activeTab === 'vocab' && (
              <VocabularySection
                onXpEarned={handleXpEarned}
                onExportDone={handleVocabExportedStats}
              />
            )}

            {/* TAB 6: MULTI-DEVICE DEVICE BACKUP/SYNC */}
            {activeTab === 'sync' && (
              <SyncPanel
                stats={stats}
                progress={progress}
                onSyncRestore={handleSyncRestore}
                onSyncLink={handleSyncLink}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* FOOTER METADATA TRACK BAR */}
      <footer className="border-t border-slate-200 dark:border-slate-850 bg-white dark:bg-slate-900 mt-12 py-8 text-center text-xs text-slate-500 transition-colors leading-relaxed">
        <div className="max-w-7xl mx-auto px-4 space-y-3">
          <div className="flex items-center justify-center gap-2 flex-wrap">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>Двухсторонний автономный буфер localStorage активен. Ваш прогресс в изучении корейского защищен.</span>
          </div>
          <p className="text-[11px] text-slate-400 max-w-lg mx-auto">
            한글 Class - это практическое веб-приложение для эффективного разбора базовых слогов, звуков и письменности Хангыля. Использование темной темы позволяет беречь зрение при вечерних занятиях.
          </p>
          <p className="text-[10px] text-slate-500 font-mono">
            Версия: 1.2 FullStack Edition | Текущее время обучения: {new Date().toLocaleDateString('ru-RU')}
          </p>
        </div>
      </footer>

      {/* FLASHCARD REPETITION MODE OVERLAY */}
      <AnimatePresence>
        {isFlashcardMode && flashcardChar && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsFlashcardMode(false)}
              className="absolute inset-0 bg-slate-950/70 backdrop-blur-md"
            />

            {/* Flashcard Modal Container */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 350 }}
              className="relative w-full max-w-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl p-6 overflow-hidden z-10"
            >
              {/* Header inside the card modal */}
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-1.5">
                  <span className="p-1 px-2.5 rounded-full text-[10px] font-bold bg-amber-100 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-900/30">
                    ⚡ Быстрое повторение
                  </span>
                  <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 font-bold">
                    {flashcardStats.correct} / {flashcardStats.total}
                  </span>
                </div>
                <button
                  onClick={() => setIsFlashcardMode(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Main Visual interactive Flipping card area */}
              <div className="perspective-1000 my-4 flex flex-col items-center">
                <motion.div
                  onClick={() => {
                    setIsFlipped(prev => !prev);
                    if (!isFlipped) speakCharacter(flashcardChar.char);
                  }}
                  className={`relative w-full h-64 rounded-2xl cursor-pointer preserve-3d transition-transform duration-500 hover:scale-[1.01] ${isFlipped ? '[transform:rotateY(180deg)]' : ''}`}
                >
                  {/* FRONT SIDE (Unrevealed) */}
                  <div className={`absolute inset-0 card-glass border-2 border-slate-200/80 dark:border-indigo-505/20 rounded-2xl flex flex-col items-center justify-center p-6 backface-hidden bg-gradient-to-b from-white to-slate-50 dark:from-slate-900 dark:to-slate-950 shadow-inner ${isFlipped ? 'pointer-events-none opacity-0' : 'opacity-100 transition-opacity duration-300'}`}>
                    <span className="text-[10px] font-bold tracking-wider text-indigo-500 dark:text-indigo-400 uppercase mb-2">Нажмите для подсказки</span>
                    <div className="w-24 h-24 rounded-full bg-slate-100 dark:bg-indigo-950/20 flex items-center justify-center mb-4 ring-4 ring-slate-100/50 dark:ring-indigo-950/10">
                      <span className="text-6xl font-black font-korean text-indigo-600 dark:text-indigo-300 transform group-hover:scale-110 transition-transform">
                        {flashcardChar.char}
                      </span>
                    </div>
                    <span className="text-xs text-slate-450 dark:text-slate-400 text-center font-medium mt-1">Как звучит эта буква?</span>
                  </div>

                  {/* BACK SIDE (Revealed information stats) */}
                  <div className={`absolute inset-0 card-glass border-2 border-emerald-500/30 rounded-2xl flex flex-col items-center justify-center p-6 bg-gradient-to-b from-white to-slate-50 dark:from-slate-900 dark:to-slate-950 shadow-inner [transform:rotateY(180deg)] ${!isFlipped ? 'pointer-events-none opacity-0' : 'opacity-100 transition-opacity duration-300'}`}>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-3xl font-extrabold font-korean text-emerald-500 dark:text-emerald-400">
                        {flashcardChar.char}
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          speakCharacter(flashcardChar.char);
                        }}
                        className="p-1 px-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/50 dark:hover:bg-indigo-900/50 text-indigo-600 dark:text-indigo-300 transition-colors cursor-pointer"
                        title="Прослушать"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="w-full space-y-2 mt-2">
                      <div className="grid grid-cols-2 gap-2 text-center">
                        <div className="p-2.5 rounded-xl bg-slate-100/50 dark:bg-slate-950 border border-slate-200/40 dark:border-slate-800">
                          <span className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-slate-500">Чтение</span>
                          <span className="text-base font-black text-slate-800 dark:text-white mt-0.5 block">{flashcardChar.cyrillic}</span>
                        </div>
                        <div className="p-2.5 rounded-xl bg-slate-100/50 dark:bg-slate-950 border border-slate-200/40 dark:border-slate-800">
                          <span className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-slate-500">Романизация</span>
                          <span className="text-base font-bold text-slate-800 dark:text-slate-300 mt-0.5 block">{flashcardChar.romanization}</span>
                        </div>
                      </div>

                      <div className="p-3 rounded-xl bg-slate-100/50 dark:bg-slate-950 border border-slate-200/40 dark:border-slate-850 space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-450 dark:text-slate-500">Тип:</span>
                          <span className="font-semibold text-slate-700 dark:text-slate-305">
                            {flashcardChar.type === 'consonant_basic' ? 'Согласная' :
                             flashcardChar.type === 'consonant_double' ? 'Сдвоенная согласная' :
                             flashcardChar.type === 'vowel_basic' ? 'Гласная' : 'Сложная гласная'}
                          </span>
                        </div>
                        <div className="text-left text-[11px] text-slate-500 dark:text-slate-400 leading-normal border-t border-slate-200/50 dark:border-slate-800/60 pt-1.5 mt-1.5">
                          <span className="font-bold text-slate-650 dark:text-slate-300">Название:</span> {flashcardChar.name}
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </div>

              {/* Instructions text */}
              <p className="text-[11px] text-center text-slate-400 dark:text-slate-500 mb-5 min-h-[32px] flex items-center justify-center px-2">
                {!isFlipped 
                  ? "Вспомните звучание буквы, затем нажмите на карточку для проверки." 
                  : "Оцените свои знания этой карточки для статистики."}
              </p>

              {/* Action Buttons bar */}
              <div className="flex gap-2.5">
                {!isFlipped ? (
                  <button
                    onClick={() => {
                      setIsFlipped(true);
                      speakCharacter(flashcardChar.char);
                    }}
                    className="w-full py-3 px-4 rounded-xl font-bold bg-indigo-650 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-500/10 transition-all cursor-pointer text-xs flex items-center justify-center gap-1.5"
                  >
                    <span>Показать ответ 👁️</span>
                  </button>
                ) : (
                  <>
                    <button
                      onClick={handleFlashcardForgot}
                      className="flex-1 py-2.5 px-3 rounded-xl font-bold border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-all cursor-pointer text-xs flex items-center justify-center gap-1"
                    >
                      <span>🔄 Не помню</span>
                    </button>
                    <button
                      onClick={handleFlashcardCorrect}
                      className="flex-1 py-2.5 px-3 rounded-xl font-bold bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg shadow-emerald-500/15 transition-all cursor-pointer text-xs flex items-center justify-center gap-1"
                    >
                      <span>👍 Помню! (+5 XP)</span>
                    </button>
                  </>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
