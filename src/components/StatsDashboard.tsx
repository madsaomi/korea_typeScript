/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Flame, Award, Calendar, Bell, Sparkles, BookOpen, Clock, Activity, CheckSquare } from 'lucide-react';
import { HANGUL_ALPHABET, TROPHIES } from '../data';
import { UserStats, ProgressState } from '../types';

interface StatsDashboardProps {
  stats: UserStats;
  progress: ProgressState;
  notificationsEnabled: boolean;
  notificationHour: number;
  onNotificationToggle: (val: boolean) => void;
  onNotificationHourChange: (hour: number) => void;
}

export default function StatsDashboard({
  stats,
  progress,
  notificationsEnabled,
  notificationHour,
  onNotificationToggle,
  onNotificationHourChange
}: StatsDashboardProps) {

  // Calculate stats values
  const totalCharactersCount = 40; // Total basic alphabet letters in data
  const learnedList = Object.entries(progress.charactersState).filter(([_, state]) => state === 'learned');
  const learningList = Object.entries(progress.charactersState).filter(([_, state]) => state === 'learning');
  const learnedRatio = Math.round((learnedList.length / totalCharactersCount) * 100);

  // Simulated activity records lookup table
  const daysInMonth = 24; // Static display matrix represent study traces 
  const activityHeatmap = Array.from({ length: 28 }, (_, index) => {
    // Generate dates relative to current date to simulate Github heatmap
    const date = new Date();
    date.setDate(date.getDate() - (27 - index));
    const formatted = date.toISOString().split('T')[0];
    const isActive = stats.activeDates.includes(formatted);
    return {
      date: formatted,
      isActive,
      day: date.getDate(),
      month: date.toLocaleString('ru', { month: 'short' })
    };
  });

  return (
    <div className="space-y-6">
      {/* 1. Core Profile Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Streak element */}
        <div className="bg-gradient-to-br from-red-500 to-amber-500 text-white rounded-3xl p-5 shadow-sm relative overflow-hidden">
          <div className="absolute right-[-10px] bottom-[-10px] opacity-15">
            <Flame className="w-24 h-24 stroke-[1.5]" />
          </div>
          <span className="text-xs font-semibold uppercase tracking-wider opacity-90">Ежедневная серия</span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-4xl font-black">{stats.streak}</span>
            <span className="text-sm font-medium">дн.</span>
          </div>
          <p className="text-xs mt-2 opacity-95">
            {stats.streak > 0 
              ? '🔥 Вы занимаетесь регулярно! Продолжайте в том же духе!'
              : 'Занимайтесь каждый день, чтобы закрепить материал!'}
          </p>
        </div>

        {/* Experience Points */}
        <div className="bg-gradient-to-br from-blue-600 to-indigo-600 text-white rounded-3xl p-5 shadow-sm relative overflow-hidden">
          <div className="absolute right-[-10px] bottom-[-10px] opacity-15">
            <Sparkles className="w-24 h-24 stroke-[1.5]" />
          </div>
          <span className="text-xs font-semibold uppercase tracking-wider opacity-90">Опыт обучения</span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-4xl font-black">{stats.xp}</span>
            <span className="text-xs font-semibold px-2 py-0.5 bg-white/20 rounded-full">XP</span>
          </div>
          <p className="text-xs mt-2 opacity-95">Изучайте новые буквы и проходите тесты, чтобы собирать трофеи.</p>
        </div>

        {/* Learned volume */}
        <div className="card-glass rounded-3xl p-5 shadow-sm relative overflow-hidden flex flex-col justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Изучено Букв</span>
            <div className="flex items-baseline gap-1 mt-2">
              <span className="text-3xl font-extrabold text-slate-850 dark:text-white">{learnedList.length}</span>
              <span className="text-xs text-slate-500">/ {totalCharactersCount}</span>
            </div>
          </div>
          <div className="mt-3">
            <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500" style={{ width: `${learnedRatio}%` }} />
            </div>
            <div className="text-[11px] text-slate-400 mt-1">{learnedRatio}% корейского алфавита освоено.</div>
          </div>
        </div>

        {/* Completed Quizzes */}
        <div className="card-glass rounded-3xl p-5 shadow-sm relative overflow-hidden flex flex-col justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Пройдено тестов</span>
            <div className="flex items-baseline gap-1 mt-2">
              <span className="text-3xl font-extrabold text-slate-850 dark:text-white">{stats.quizCount}</span>
              <span className="text-xs text-slate-500">сессий</span>
            </div>
          </div>
          <div className="text-xs text-slate-500 mt-3 flex items-center gap-1 border-t dark:border-slate-800/80 pt-2.5">
            <Clock className="w-3.5 h-3.5 text-indigo-500" />
            <span>Верных ответов: {stats.correctAnswers}</span>
          </div>
        </div>
      </div>

      {/* 2. Reminders & Activity Calender layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Study Heatmap */}
        <div className="lg:col-span-8 card-glass rounded-3xl p-5 shadow-sm">
          <h4 className="font-sans font-bold text-slate-850 dark:text-white text-sm flex items-center gap-1.5 mb-2">
            <Calendar className="w-4.5 h-4.5 text-indigo-500" />
            <span>Календарь обучения (Интенсивность)</span>
          </h4>
          <p className="text-xs text-slate-500 mb-4">
            Каждая зеленая ячейка отмечает день, когда вы учили Hangul или проходили тесты укрепления.
          </p>

          <div className="flex flex-wrap items-center gap-1.5 justify-center py-2 bg-slate-100/35 dark:bg-slate-950/60 rounded-2xl border border-slate-200/60 dark:border-slate-850 p-4 animate-fade-in">
            {activityHeatmap.map((item, idx) => (
              <div
                key={item.date}
                className={`w-8 h-8 rounded-lg flex flex-col items-center justify-center text-[10px] font-mono border transition-all ${
                  item.isActive
                    ? 'bg-emerald-500 text-white border-emerald-400 scale-105 shadow-sm'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-400'
                }`}
                title={`${item.date}: ${item.isActive ? 'Активен' : 'Без занятий'}`}
              >
                <span className="font-bold">{item.day}</span>
                <span className="text-[7px] leading-tight opacity-75">{item.month}</span>
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-3 items-center text-xs text-slate-500 mt-3 font-mono">
            <div className="flex items-center gap-1">
              <span className="w-3.5 h-3.5 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-sm" />
              <span>Пропуск</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-3.5 h-3.5 bg-emerald-500 rounded-sm" />
              <span>Занятие</span>
            </div>
          </div>
        </div>

        {/* Daily reminders setup */}
        <div className="lg:col-span-4 card-glass rounded-3xl p-5 shadow-sm flex flex-col justify-between">
          <div>
            <h4 className="font-sans font-bold text-slate-850 dark:text-white text-sm flex items-center gap-1.5 mb-2">
              <Bell className="w-4.5 h-4.5 text-amber-500" />
              <span>Ежедневные Напоминания</span>
            </h4>
            <p className="text-xs text-slate-500 mb-4">
              Повысьте эффективность учебы корейского! Включите напоминания о регулярном занятии.
            </p>

            <div className="space-y-4">
              <label className="flex items-center justify-between p-3 bg-slate-100/35 dark:bg-slate-950/60 border border-slate-200/50 dark:border-slate-850 cursor-pointer select-none rounded-xl">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-350">Включить уведомления</span>
                <input
                  type="checkbox"
                  checked={notificationsEnabled}
                  onChange={(e) => onNotificationToggle(e.target.checked)}
                  className="w-5 h-5 accent-indigo-600 rounded cursor-pointer"
                />
              </label>

              {notificationsEnabled && (
                <div className="p-3 bg-indigo-50/40 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/40 rounded-xl space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-700 dark:text-slate-300">Время напоминания:</span>
                    <select
                      value={notificationHour}
                      onChange={(e) => onNotificationHourChange(Number(e.target.value))}
                      className="bg-white dark:bg-slate-900 border dark:border-slate-700 rounded-md p-1 font-mono text-xs text-slate-700 dark:text-slate-300"
                    >
                      {Array.from({ length: 24 }, (_, i) => (
                        <option key={i} value={i}>
                          {String(i).padStart(2, '0')}:00
                        </option>
                      ))}
                    </select>
                  </div>
                  <p className="text-[10px] text-slate-500 leading-normal">
                    🔔 Мы запрограммировали напоминание на {String(notificationHour).padStart(2, '0')}:00 каждый день. Это поможет не прерывать ваш стрик огня!
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 rounded-xl p-3 text-[11px] text-amber-800 dark:text-amber-400 flex items-start gap-1.5 mt-4">
            <Activity className="w-4 h-4 mt-0.5 shrink-0" />
            <span>
              <strong>Полезно:</strong> Мозг лучше всего усваивает незнакомые корейские символы, если повторять их перед сном (вечером в темной теме!).
            </span>
          </div>
        </div>
      </div>

      {/* 3. Trophies & Achievements Progress */}
      <div className="card-glass rounded-3xl p-5 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <div className="p-1.5 bg-yellow-100 dark:bg-yellow-905/30 rounded-lg text-yellow-600">
            <Award className="w-5 h-5 fill-current" />
          </div>
          <div>
            <h4 className="font-sans font-bold text-slate-850 dark:text-white text-sm">
              Система достижений и Награды
            </h4>
            <p className="text-xs text-slate-500">Выполняйте условия, чтобы разблокировать уникальные памятные медали!</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {TROPHIES.map((trophy) => {
            // Check requirement dynamically
            let isCustomUnlocked = progress.achievements.includes(trophy.id);

            // Double check requirements if achievements state is laggy
            if (!isCustomUnlocked) {
              if (trophy.id === 'first_steps' && learnedList.length >= 1) isCustomUnlocked = true;
              else if (trophy.id === 'consonant_novice') {
                const conL = learnedList.filter(([id]) => {
                  const item = HANGUL_ALPHABET.find(c => c.id === id);
                  return item?.type.startsWith('consonant');
                });
                if (conL.length >= 5) isCustomUnlocked = true;
              } else if (trophy.id === 'vowel_novice') {
                const vowL = learnedList.filter(([id]) => {
                  const item = HANGUL_ALPHABET.find(c => c.id === id);
                  return item?.type.startsWith('vowel');
                });
                if (vowL.length >= 5) isCustomUnlocked = true;
              } else if (trophy.id === 'streak_3' && stats.streak >= 3) isCustomUnlocked = true;
            }

            return (
              <div
                key={trophy.id}
                className={`p-4 border rounded-2xl flex gap-3 transition-opacity duration-150 ${
                  isCustomUnlocked
                    ? 'border-yellow-405 bg-yellow-50/15 dark:border-yellow-900/40 dark:bg-yellow-950/10'
                    : 'border-slate-150 dark:border-slate-850/80 bg-slate-50/40 dark:bg-slate-950/30 opacity-60'
                }`}
              >
                {/* Badge Trophy Circle icon */}
                <div className={`p-3 rounded-xl flex items-center justify-center shrink-0 ${
                  isCustomUnlocked
                    ? 'bg-yellow-400 text-white shadow-md'
                    : 'bg-slate-200 text-slate-400 dark:bg-slate-800'
                }`}>
                  <Award className="w-6 h-6" />
                </div>

                <div className="space-y-0.5">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-xs font-bold text-slate-850 dark:text-white">{trophy.title}</span>
                    {isCustomUnlocked && (
                      <span className="text-[9px] font-bold bg-yellow-400 text-white px-1.5 py-0.5 rounded-full select-none">
                        ПОЛУЧЕНО
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] text-slate-500 leading-tight">{trophy.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
