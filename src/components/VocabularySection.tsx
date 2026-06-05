/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Download, Volume2, Search, Sparkles, FileSpreadsheet, FileJson, FileText, CheckCircle2 } from 'lucide-react';
import { KOREAN_VOCABULARY } from '../data';

interface VocabularySectionProps {
  onXpEarned: (xp: number) => void;
  onExportDone: () => void;
}

export default function VocabularySection({ onXpEarned, onExportDone }: VocabularySectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [notification, setNotification] = useState<string | null>(null);

  const speakText = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'ko-KR';
      utterance.rate = 0.8;
      window.speechSynthesis.speak(utterance);
    }
  };

  const filteredVocab = KOREAN_VOCABULARY.filter((v) => {
    return (
      v.word.includes(searchQuery) ||
      v.meaningRu.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.meaningEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.romanization.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.cyrillic.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  // --- Export as CSV format (includes UTF-8 BOM to preserve Russian Cyrillic correctly in Excel) ---
  const handleExportCSV = () => {
    try {
      let csvContent = '\uFEFF'; // Byte Order Mark for Cyrillic support in Excel
      csvContent += 'Корейский Слово,Транскрипция Англ,Транскрипция Рус,Значение Англ,Значение Рус,Слоги\n';
      
      KOREAN_VOCABULARY.forEach((v) => {
        const syllablesStr = v.syllables.join('-');
        csvContent += `"${v.word}","${v.romanization}","${v.cyrillic}","${v.meaningEn}","${v.meaningRu}","${syllablesStr}"\n`;
      });

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', 'hangul_vocabulary_dictionary.csv');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      onXpEarned(15);
      onExportDone();
      showNotification('Словарь успешно экспортирован в CSV! Проверьте загрузки на вашем ПК.');
    } catch (err) {
      console.error(err);
    }
  };

  // --- Export as JSON format ---
  const handleExportJSON = () => {
    try {
      const dataStr = JSON.stringify(KOREAN_VOCABULARY, null, 2);
      const blob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);

      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', 'hangul_vocabulary_dictionary.json');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      onXpEarned(15);
      onExportDone();
      showNotification('Словарь успешно выгружен в структурированном JSON формате!');
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Search and export toolbar details */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 card-glass p-5 rounded-3xl shadow-sm">
        <div className="space-y-1">
          <h3 className="font-sans font-bold text-slate-850 dark:text-white text-base">
            Корейский словарь и Разговорник
          </h3>
          <p className="text-xs text-slate-500">
            Тренируйте правильное прочтение собранных фраз и слов, а также экспортируйте учебный материал.
          </p>
        </div>

        {/* Toolbar formats buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:hover:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/40 rounded-xl transition"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Экспорт в CSV</span>
          </button>
          
          <button
            onClick={handleExportJSON}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/40 dark:hover:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-900/40 rounded-xl transition"
          >
            <FileJson className="w-4 h-4" />
            <span>Экспорт в JSON</span>
          </button>
        </div>
      </div>

      {notification && (
        <div className="p-3.5 bg-green-50 dark:bg-green-950/50 text-green-800 dark:text-green-300 rounded-xl flex items-center gap-2 border border-green-200 dark:border-green-800 text-xs shadow-sm animate-fade-in">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{notification}</span>
        </div>
      )}

      {/* List Search Bar */}
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
        <input
          type="text"
          placeholder="Поиск по корейскому слову, русскому или английскому переводу..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full card-glass rounded-2xl pl-11 pr-4 py-3 text-sm text-slate-800 dark:text-slate-150 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm"
        />
      </div>

      {/* Vocabulary Cards listing */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredVocab.map((item) => (
          <div
            key={item.id}
            className="card-glass border border-slate-200 dark:border-slate-800/80 rounded-2xl p-4.5 flex flex-col justify-between hover:border-indigo-500/60 dark:hover:border-indigo-950/60 transition-all shadow-sm hover-lift hover:scale-[1.01]"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                {/* Visual Korean Word */}
                <span className="text-xl font-bold text-slate-900 dark:text-white font-korean">
                  {item.word}
                </span>

                <button
                  onClick={() => speakText(item.word)}
                  className="p-1.5 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-755 text-indigo-550 rounded-lg transition"
                  title="Озвучить слово целиком5"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>

              {/* Syllable elements breakdown */}
              <div className="flex flex-wrap gap-1">
                {item.syllables.map((syl, i) => (
                  <button
                    key={i}
                    onClick={() => speakText(syl)}
                    className="px-2 py-0.5 text-[10px] font-bold bg-slate-100 dark:bg-slate-800 hover:bg-indigo-100/60 dark:hover:bg-[#1e1b4b] text-slate-650 dark:text-slate-300 rounded transition"
                    title="Кликните для слоговой озвучки"
                  >
                    {syl}
                  </button>
                ))}
              </div>

              {/* Translation Details */}
              <div className="space-y-1.5 pt-2 border-t dark:border-slate-850">
                <div className="text-sm font-semibold text-slate-800 dark:text-slate-200">{item.meaningRu}</div>
                <div className="text-xs text-slate-400 dark:text-slate-500 italic">En: {item.meaningEn}</div>
              </div>
            </div>

            {/* Pronunciation Transcript */}
            <div className="flex items-center justify-between text-[11px] font-mono text-slate-450 dark:text-slate-505 pt-2 mt-2 border-t border-dashed dark:border-slate-850">
              <span>Рус: [{item.cyrillic}]</span>
              <span>Eng: [{item.romanization}]</span>
            </div>
          </div>
        ))}

        {filteredVocab.length === 0 && (
          <div className="col-span-1 md:col-span-2 py-12 text-center text-slate-450 text-xs">
            Подходящих слов не обнаружено. Попробуйте обновить поисковый запрос.
          </div>
        )}
      </div>
    </div>
  );
}
