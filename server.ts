import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  generateSurvivalPivotFromGemini,
  validatePanicPivotBody,
} from './server/geminiPanicPivot.ts';
import {
  ServerApiError,
  generateWarRoomPlanFromGemini,
  validateGenerateBody,
} from './server/geminiWarRoom.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Single-call Gemini Free-Tier Flash war-room plan endpoint
  app.post('/api/war-room/generate', async (req, res) => {
    try {
      const validatedInput = validateGenerateBody(req.body);
      const mission = await generateWarRoomPlanFromGemini(validatedInput);
      res.status(200).json({ mission });
    } catch (err) {
      if (err instanceof ServerApiError) {
        res.status(err.status).json({
          code: err.code,
          error: err.message,
        });
        return;
      }
      res.status(500).json({
        code: 'INTERNAL_ERROR',
        error:
          'Unexpected server error while generating your war-room plan. Retry or load an instant demo.',
      });
    }
  });

  // Single-call Gemini Free-Tier Flash Survival Pivot endpoint
  app.post('/api/panic/pivot', async (req, res) => {
    try {
      const validatedInput = validatePanicPivotBody(req.body);
      const pivotPlan = await generateSurvivalPivotFromGemini(validatedInput);
      res.status(200).json({ pivotPlan });
    } catch (err) {
      if (err instanceof ServerApiError) {
        res.status(err.status).json({
          code: err.code,
          error: err.message,
        });
        return;
      }
      res.status(500).json({
        code: 'INTERNAL_ERROR',
        error:
          'Unexpected server error while building your Survival Pivot. Retry Pivot or load the instant fallback.',
      });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';
  const distDir = path.resolve(__dirname, 'dist');

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`ZeroHour server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start ZeroHour server:', err);
  process.exit(1);
});
