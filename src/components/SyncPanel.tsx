/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Cloud, CloudUpload, CloudDownload, RefreshCw, Key, Mail, CheckCircle2, AlertCircle, Copy, Check } from 'lucide-react';
import { UserStats, ProgressState } from '../types';

interface SyncPanelProps {
  stats: UserStats;
  progress: ProgressState;
  onSyncRestore: (loadedStats: UserStats, loadedProgress: ProgressState, email: string, key: string) => void;
  onSyncLink: (email: string, key: string) => void;
}

export default function SyncPanel({ stats, progress, onSyncRestore, onSyncLink }: SyncPanelProps) {
  const [emailInput, setEmailInput] = useState(progress.syncEmail || '');
  const [keyInput, setKeyInput] = useState(progress.syncKey || '');
  
  const [syncStatus, setSyncStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [copied, setCopied] = useState(false);

  // Generate random sync key
  const handleGenerateKey = () => {
    if (!emailInput.includes('@')) {
      setSyncStatus('error');
      setFeedbackMessage('Пожалуйста, введите корректный Email для регистрации ключа.');
      return;
    }

    const segments = [
      'HG',
      Math.floor(1000 + Math.random() * 9000).toString(),
      Math.floor(1000 + Math.random() * 9000).toString()
    ];
    const generated = segments.join('-');
    setKeyInput(generated);
    onSyncLink(emailInput.trim(), generated);
    setSyncStatus('success');
    setFeedbackMessage('Успешно сгенерирован новый Ключ Синхронизации! Скопируйте и надежно сохраните его.');
  };

  const copyToClipboard = () => {
    if (!keyInput) return;
    navigator.clipboard.writeText(`${emailInput} | ${keyInput}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // --- Push/Backup State to Cloud Express Server ---
  const handlePushToCloud = async () => {
    if (!emailInput.trim() || !keyInput.trim()) {
      setSyncStatus('error');
      setFeedbackMessage('Введите ваш Email и сгенерируйте/вставьте Ключ для отправки.');
      return;
    }

    setSyncStatus('loading');
    setFeedbackMessage('Резервное копирование данных в облачную синхронизацию...');

    try {
      const response = await fetch('/api/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: emailInput.trim(),
          syncKey: keyInput.trim(),
          stats,
          progress: {
            ...progress,
            syncKey: keyInput.trim(),
            syncEmail: emailInput.trim(),
            lastSyncedAt: new Date().toISOString()
          }
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Ошибка связи с сервером.');
      }

      onSyncLink(emailInput.trim(), keyInput.trim());
      setSyncStatus('success');
      setFeedbackMessage('Ура! Все ваши учебные карточки, стрик, пройденные тесты и XP успешно сохранены в облаке!');
    } catch (err) {
      setSyncStatus('error');
      setFeedbackMessage(err instanceof Error ? err.message : 'Не удалось связаться с сервером резервной синхронизации.');
    }
  };

  // --- Pull/Restore State from Cloud Express Server ---
  const handlePullFromCloud = async () => {
    if (!emailInput.trim() || !keyInput.trim()) {
      setSyncStatus('error');
      setFeedbackMessage('Введите привязанные почту и ключ для загрузки сохранения.');
      return;
    }

    setSyncStatus('loading');
    setFeedbackMessage('Поиск сохраненных учебных данных в облаке...');

    try {
      const emailParam = encodeURIComponent(emailInput.trim());
      const keyParam = encodeURIComponent(keyInput.trim());
      
      const response = await fetch(`/api/sync/${emailParam}/${keyParam}`);
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Не удалось найти облачную конфигурацию.');
      }

      // Success: Apply restored stats to React root context
      onSyncRestore(result.stats, result.progress, result.email, result.syncKey);
      setSyncStatus('success');
      setFeedbackMessage('Синхронизация успешна! Прогресс обучения корейскому восстановлен и обновлен с облачного сервера.');
    } catch (err) {
      setSyncStatus('error');
      setFeedbackMessage(err instanceof Error ? err.message : 'Не удалось извлечь данные с сервера.');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      
      {/* Settings inputs panel */}
      <div className="card-glass rounded-3xl p-5 shadow-sm space-y-4">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-indigo-50 dark:bg-indigo-950/40 rounded-lg text-indigo-500">
            <Cloud className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h4 className="font-sans font-bold text-slate-850 dark:text-white text-sm">
              Многопользовательская Синхронизация прогресса
            </h4>
            <p className="text-xs text-slate-500">
              Синхронизируйте занятия между телефоном, ноутбуком и другими браузерами!
            </p>
          </div>
        </div>

        <div className="bg-indigo-50/40 dark:bg-indigo-950/20 text-indigo-850 dark:text-indigo-300 rounded-xl p-3.5 text-xs inline-block my-2 leading-relaxed border border-indigo-100 dark:border-indigo-900/30">
          📍 <strong>Как это работает:</strong> Укажите ваш Email и сгенерируйте Ключ. Нажмите <strong>Выгрузить</strong> для архивации. На другом устройстве введите те же почту/ключ и нажмите <strong>Загрузить</strong>!
        </div>

        {/* Inputs */}
        <div className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5 flex items-center gap-1">
              <Mail className="w-3.5 h-3.5 text-indigo-500" />
              <span>Шаг 1: Укажите Ваш Email</span>
            </label>
            <input
              type="email"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              placeholder="name@example.com"
              className="w-full bg-slate-100/35 dark:bg-[#020617] border border-slate-250 dark:border-slate-800 rounded-xl px-4.5 py-3 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 font-sans"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5 flex items-center gap-1">
              <Key className="w-3.5 h-3.5 text-indigo-500" />
              <span>Шаг 2: Укажите Ключ Синхронизации</span>
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={keyInput}
                onChange={(e) => setKeyInput(e.target.value)}
                placeholder="HG-XXXX-XXXX"
                className="flex-1 bg-slate-100/35 dark:bg-[#020617] border border-slate-250 dark:border-slate-800 rounded-xl px-4.5 py-3 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono font-bold tracking-wide text-indigo-505 dark:text-indigo-405"
              />
              <button
                type="button"
                onClick={handleGenerateKey}
                className="px-4 bg-white dark:bg-slate-850 border border-slate-205 dark:border-slate-750 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-705 dark:text-slate-200 text-xs font-bold rounded-xl transition shrink-0 cursor-pointer"
              >
                Создать Ключ
              </button>
            </div>
          </div>
        </div>

        {/* Key Display & Clipboard action tool */}
        {keyInput && (
          <div className="flex items-center justify-between p-3.5 bg-slate-100/35 dark:bg-slate-950/60 rounded-xl border border-slate-200/50 dark:border-slate-850">
            <div className="font-mono text-xs text-slate-650 dark:text-slate-350 truncate pr-2">
              <span className="font-bold text-slate-400">Связка:</span> {emailInput} | <span className="font-bold text-indigo-500">{keyInput}</span>
            </div>
            <button
              onClick={copyToClipboard}
              className="p-1 px-2.5 bg-indigo-50 dark:bg-slate-800 hover:bg-indigo-100 rounded-lg text-indigo-600 dark:text-indigo-400 text-xs font-semibold transition flex items-center gap-1 shrink-0 cursor-pointer"
              title="Скопировать регистрационную связку"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-green-500" />
                  <span>Скопировано</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Копировать</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Cloud Sync triggers & Feedback outputs */}
      <div className="card-glass rounded-3xl p-5 flex flex-col justify-between">
        <div className="space-y-4">
          <h4 className="font-sans font-bold text-slate-800 dark:text-slate-200 text-sm">
            Панель управления Облачными Архивами
          </h4>

          {/* Action buttons */}
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={handlePushToCloud}
              className="flex flex-col items-center justify-center p-4 bg-indigo-650 hover:bg-indigo-700 text-white rounded-2xl shadow shadow-indigo-650/10 transition text-center space-y-1.5 cursor-pointer"
            >
              <CloudUpload className="w-6 h-6 animate-pulse" />
              <span className="text-xs font-bold">Выгрузить (Push)</span>
              <span className="text-[9px] opacity-75">Сохранить этот прогресс</span>
            </button>

            <button
              onClick={handlePullFromCloud}
              className="flex flex-col items-center justify-center p-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl shadow shadow-emerald-650/10 transition text-center space-y-1.5 cursor-pointer"
            >
              <CloudDownload className="w-6 h-6" />
              <span className="text-xs font-bold">Загрузить (Pull)</span>
              <span className="text-[9px] opacity-75">Восстановить с сервера</span>
            </button>
          </div>

          {/* Feedback section panel */}
          {syncStatus !== 'idle' && (
            <div className={`p-4 rounded-xl text-xs flex items-start gap-2.5 border ${
              syncStatus === 'loading'
                ? 'bg-blue-50/40 border-blue-200 text-blue-800 dark:bg-blue-950/20 dark:border-blue-900/40 dark:text-blue-400'
                : syncStatus === 'success'
                ? 'bg-green-50/40 border-green-200 text-green-850 dark:bg-green-950/20 dark:border-green-900/40 dark:text-green-300'
                : 'bg-red-50/45 border-red-200 text-red-800 dark:bg-red-950/20 dark:border-red-900/40 dark:text-red-400'
            }`}>
              {syncStatus === 'loading' && <RefreshCw className="w-4.5 h-4.5 animate-spin mt-0.5 shrink-0" />}
              {syncStatus === 'success' && <CheckCircle2 className="w-4.5 h-4.5 text-green-550 mt-0.5 shrink-0 fill-current" />}
              {syncStatus === 'error' && <AlertCircle className="w-4.5 h-4.5 text-red-500 mt-0.5 shrink-0" />}
              
              <div className="space-y-1">
                <strong className="block font-bold">
                  {syncStatus === 'loading' && 'Облачная активность...'}
                  {syncStatus === 'success' && 'Операция успешна!'}
                  {syncStatus === 'error' && 'Произошла ошибка'}
                </strong>
                <p className="leading-relaxed">{feedbackMessage}</p>
              </div>
            </div>
          )}
        </div>

        <div className="text-[10px] text-slate-500 text-center border-t dark:border-slate-850 pt-4 mt-6 leading-normal">
          🔒 Все ваши сохраненные пакеты хранятся в безопасности и привязаны к вашей индивидуальной комбинации почта+ключ. Прогресс доступен полностью офлайн в кэше браузера!
        </div>
      </div>

    </div>
  );
}
