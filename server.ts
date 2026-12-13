import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '10mb' }));

// Persistence directory
const DATA_DIR = path.join(__dirname, 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
const DB_FILE = path.join(DATA_DIR, 'irontrack_db.json');

interface UserData {
  userId: string;
  syncCode: string;
  updatedAt: number;
  userProfile?: any;
  workouts: any[];
  routines: any[];
  personalRecords: Record<string, any>;
  customExercises?: any[];
}

interface Database {
  users: Record<string, UserData>;
  codeToUserId: Record<string, string>;
}

function loadDb(): Database {
  try {
    if (fs.existsSync(DB_FILE)) {
      const data = fs.readFileSync(DB_FILE, 'utf-8');
      return JSON.parse(data);
    }
  } catch (err) {
    console.error('Failed reading DB:', err);
  }
  return { users: {}, codeToUserId: {} };
}

function saveDb(db: Database) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed writing DB:', err);
  }
}

// Generate human-friendly 6-char pairing code (e.g. IT-8492)
function generateSyncCode(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `IT-${num}`;
}

// API Routes
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', serverTime: Date.now() });
});

// Full two-way cloud sync endpoint
app.post('/api/user/sync', (req, res) => {
  try {
    const { userId, syncCode, workouts = [], routines = [], personalRecords = {}, userProfile = {}, customExercises = [], isReset = false } = req.body;

    if (!userId) {
      return res.status(400).json({ error: 'Missing userId' });
    }

    const db = loadDb();
    let existingUser = db.users[userId];

    if (!existingUser) {
      // Find by syncCode if provided
      if (syncCode && db.codeToUserId[syncCode.toUpperCase()]) {
        const mappedId = db.codeToUserId[syncCode.toUpperCase()];
        existingUser = db.users[mappedId];
      }
    }

    const activeSyncCode = existingUser?.syncCode || syncCode || generateSyncCode();
    const effectiveUserId = existingUser?.userId || userId;

    let mergedWorkouts: any[] = [];
    let mergedPRs: Record<string, any> = {};

    if (isReset) {
      // Complete reset requested by user
      mergedWorkouts = [];
      mergedPRs = {};
    } else {
      // Merge workouts by unique ID, keeping latest updatedAt
      const mergedWorkoutsMap = new Map<string, any>();

      // Put existing server workouts first
      if (existingUser?.workouts) {
        for (const w of existingUser.workouts) {
          if (w && w.id) {
            mergedWorkoutsMap.set(w.id, w);
          }
        }
      }

      // Upsert client workouts
      for (const w of workouts) {
        if (w && w.id) {
          const existing = mergedWorkoutsMap.get(w.id);
          if (!existing || (w.updatedAt || 0) >= (existing.updatedAt || 0)) {
            mergedWorkoutsMap.set(w.id, w);
          }
        }
      }

      mergedWorkouts = Array.from(mergedWorkoutsMap.values()).sort(
        (a, b) => new Date(b.date || b.startTime).getTime() - new Date(a.date || a.startTime).getTime()
      );

      // Merge Personal Records (highest weight / 1RM wins)
      mergedPRs = { ...(existingUser?.personalRecords || {}) };
      for (const [exerciseName, prData] of Object.entries(personalRecords)) {
        const cur = mergedPRs[exerciseName];
        const pr = prData as any;
        if (!cur || (pr.maxWeight || 0) > (cur.maxWeight || 0)) {
          mergedPRs[exerciseName] = pr;
        }
      }
    }

    // Merge routines
    const routinesMap = new Map<string, any>();
    if (existingUser?.routines) {
      for (const r of existingUser.routines) {
        if (r && r.id) routinesMap.set(r.id, r);
      }
    }
    for (const r of routines) {
      if (r && r.id) routinesMap.set(r.id, r);
    }
    const mergedRoutines = Array.from(routinesMap.values());

    const mergedProfile = isReset
      ? { ...userProfile, lastActive: Date.now() }
      : {
          ...(existingUser?.userProfile || {}),
          ...userProfile,
          lastActive: Date.now()
        };

    const updatedUser: UserData = {
      userId: effectiveUserId,
      syncCode: activeSyncCode.toUpperCase(),
      updatedAt: Date.now(),
      userProfile: mergedProfile,
      workouts: mergedWorkouts,
      routines: mergedRoutines,
      personalRecords: mergedPRs,
      customExercises: customExercises.length > 0 ? customExercises : (existingUser?.customExercises || [])
    };

    db.users[effectiveUserId] = updatedUser;
    db.codeToUserId[activeSyncCode.toUpperCase()] = effectiveUserId;
    saveDb(db);

    return res.json({
      success: true,
      serverTime: Date.now(),
      userId: effectiveUserId,
      syncCode: activeSyncCode.toUpperCase(),
      workouts: mergedWorkouts,
      routines: mergedRoutines,
      personalRecords: mergedPRs,
      userProfile: mergedProfile,
      customExercises: updatedUser.customExercises
    });
  } catch (error) {
    console.error('Sync error:', error);
    res.status(500).json({ error: 'Internal sync failure' });
  }
});

// Pair device with existing Sync Code
app.post('/api/user/pair', (req, res) => {
  try {
    const { syncCode } = req.body;
    if (!syncCode) {
      return res.status(400).json({ error: 'Код синхронизации не указан' });
    }

    const cleanCode = syncCode.trim().toUpperCase();
    const db = loadDb();
    const targetUserId = db.codeToUserId[cleanCode];

    if (!targetUserId || !db.users[targetUserId]) {
      return res.status(404).json({ error: 'Код не найден или устарел. Проверьте правильность кода на другом устройстве.' });
    }

    const user = db.users[targetUserId];
    return res.json({
      success: true,
      userId: user.userId,
      syncCode: user.syncCode,
      userProfile: user.userProfile,
      workouts: user.workouts,
      routines: user.routines,
      personalRecords: user.personalRecords,
      customExercises: user.customExercises
    });
  } catch (error) {
    console.error('Pair error:', error);
    res.status(500).json({ error: 'Ошибка связывания устройств' });
  }
});

// Optional AI Workout Coach insights (using Gemini 2.5 Flash)
app.post('/api/ai/coach', async (req, res) => {
  try {
    const { workouts, currentWorkout, question } = req.body;
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.json({
        advice: 'ИИ-советник готов к работе при подключении ключа. Отличная динамика объема! Сохраняйте интервалы отдыха 90-120 сек между тяжелыми базовыми сетами.'
      });
    }

    const ai = new GoogleGenAI({ apiKey });
    const prompt = `
Ты профессиональный спортивный тренер и физиолог.
Пользователь тренируется по программе с отслеживанием подходов, весов и повторений.
Вот недавняя статистика тренировок:
${JSON.stringify((workouts || []).slice(0, 5))}

Текущее занятие / вопрос:
${question || 'Проанализируй объем, прогрессию нагрузок, баланс мышечных групп и дай 3 четких практических совета.'}

Дай структурированный, вдохновляющий и профессиональный ответ на русском языке.
Не используй сложные вводные слова, сделай ответ лаконичным, четким и полезным для атлета.
`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    res.json({ advice: response.text });
  } catch (error: any) {
    console.error('AI Coach error:', error);
    res.json({
      advice: 'Регулярность тренировок — ключ к прогрессу. Не забывайте о прогрессивной перегрузке (добавляйте 1.25-2.5 кг или 1-2 повторения) и достаточном восстановлении.'
    });
  }
});

// Start Server with Vite in dev, static in prod
async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath, {
      setHeaders: (res, filePath) => {
        if (filePath.endsWith('sw.js') || filePath.endsWith('index.html') || filePath.endsWith('manifest.webmanifest')) {
          res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
        }
      }
    }));
    app.get('*', (req, res) => {
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(Number(PORT), '0.0.0.0', () => {
    console.log(`IronTrack Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
