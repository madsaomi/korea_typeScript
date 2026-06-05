/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface HangulChar {
  id: string;
  char: string;
  name: string; // Native name / pronunciation
  romanization: string; // English transcription
  cyrillic: string; // Russian transcription
  type: 'consonant_basic' | 'consonant_double' | 'vowel_basic' | 'vowel_complex';
  mnemonic: string; // Mnemonics to remember the shape
  strokes: string[]; // SVGs or relative paths for tracing, or trace instructions
}

export interface VocabularyWord {
  id: string;
  word: string;
  romanization: string;
  cyrillic: string;
  meaningEn: string;
  meaningRu: string;
  syllables: string[];
}

export interface UserStats {
  learnedCount: number; // characters learned
  quizCount: number;
  correctAnswers: number;
  streak: number;
  lastActiveDate: string; // YYYY-MM-DD
  activeDates: string[]; // YYYY-MM-DD
  xp: number;
}

export interface ProgressState {
  charactersState: Record<string, 'new' | 'learning' | 'learned'>;
  quizAccuracy: Record<string, number>; // Record of test-type to percentage
  achievements: string[]; // unlocked achievement IDs
  vocabularyProgress: Record<string, boolean>; // wordId -> isFav / isMastered
  syncKey: string | null;
  syncEmail: string | null;
  lastSyncedAt: string | null;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  requirement: string;
  icon: string;
  unlocked: boolean;
}

export interface SyllableBlockPart {
  id: string;
  symbol: string;
  type: 'initial' | 'vowel' | 'final';
  romanization: string;
}
