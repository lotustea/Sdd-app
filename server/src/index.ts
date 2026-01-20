import express from 'express';
import cors from 'cors';
import { validateEnv, getEnv } from './config/env.js';
import { generateRouter } from './routes/generate.js';

// Validate environment variables
validateEnv();
const env = getEnv();

// Create Express app
const app = express();

// Middlewares
app.use(cors({
  origin: env.CLIENT_URL,
  credentials: true,
}));
app.use(express.json({ limit: '1mb' }));

// Routes
app.use('/api/generate', generateRouter);

// Health check
app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    env: env.NODE_ENV,
  });
});

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Error handler
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    error: 'Internal server error',
    message: env.NODE_ENV === 'development' ? err.message : undefined,
  });
});

// Start server
const PORT = parseInt(env.PORT, 10);
app.listen(PORT, () => {
  console.log(`
🚀 SDD Prompt Refiner Server
━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  Environment: ${env.NODE_ENV}
  Port: ${PORT}
  Client URL: ${env.CLIENT_URL}

  Endpoints:
  • POST /api/generate/prd   - Generate PRD from raw prompt
  • POST /api/generate/spec  - Generate SPEC from PRD
  • GET  /health             - Health check
━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  `);
});
