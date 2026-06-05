/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';

const PORT = 3000;
const SYNC_FILE_PATH = path.join(process.cwd(), 'data', 'sync-store.json');

// Ensure sync data directory exists
const dataDir = path.join(process.cwd(), 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// In-Memory sync cache backed up on disk
interface SyncRecord {
  email: string;
  syncKey: string;
  stats: any;
  progress: any;
  lastUpdated: string;
}

let syncStore: Record<string, SyncRecord> = {};

// Load existing sync store if present
try {
  if (fs.existsSync(SYNC_FILE_PATH)) {
    const data = fs.readFileSync(SYNC_FILE_PATH, 'utf-8');
    syncStore = JSON.parse(data);
    console.log(`[SyncServer] Loaded ${Object.keys(syncStore).length} user sync points.`);
  }
} catch (error) {
  console.error('[SyncServer] Error loading sync store:', error);
}

function saveStoreToDisk() {
  try {
    fs.writeFileSync(SYNC_FILE_PATH, JSON.stringify(syncStore, null, 2), 'utf-8');
  } catch (error) {
    console.error('[SyncServer] Error writing sync store to disk:', error);
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  // --- API Endpoint: Check Health ---
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  // --- API Endpoint: Retrieve Synchronized State ---
  app.get('/api/sync/:email/:syncKey', (req, res) => {
    const { email, syncKey } = req.params;
    const cleanEmail = email.toLowerCase().trim();
    const cleanKey = syncKey.toUpperCase().trim();

    if (!cleanEmail || !cleanKey) {
      res.status(400).json({ error: 'Email and Sync Key are required fields.' });
      return;
    }

    const key = `${cleanEmail}:${cleanKey}`;
    const record = syncStore[key];

    if (!record) {
      res.status(404).json({ error: 'Синхронизационные данные не найдены. Создайте новую резервную копию.' });
      return;
    }

    res.json({
      success: true,
      email: record.email,
      syncKey: record.syncKey,
      stats: record.stats,
      progress: record.progress,
      lastUpdated: record.lastUpdated
    });
  });

  // --- API Endpoint: Save/Sync State ---
  app.post('/api/sync', (req, res) => {
    const { email, syncKey, stats, progress } = req.body;
    const cleanEmail = String(email || '').toLowerCase().trim();
    const cleanKey = String(syncKey || '').toUpperCase().trim();

    if (!cleanEmail || !cleanKey) {
      res.status(400).json({ error: 'Email and Sync Key are required fields for pushing updates.' });
      return;
    }

    const key = `${cleanEmail}:${cleanKey}`;
    syncStore[key] = {
      email: cleanEmail,
      syncKey: cleanKey,
      stats: stats || {},
      progress: progress || {},
      lastUpdated: new Date().toISOString()
    };

    saveStoreToDisk();

    res.json({
      success: true,
      message: 'Супер! Ваш прогресс успешно синхронизирован с сервером.',
      lastUpdated: syncStore[key].lastUpdated
    });
  });

  // --- Vite Hot Module Replacement or Static Assets Server ---
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    // Single-page-app routing fallback
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[FullStack Hangul] Server booted successfully on http://0.0.0.0:${PORT}`);
  });
}

startServer();
