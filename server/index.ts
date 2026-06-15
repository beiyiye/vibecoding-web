import cors from 'cors';
import express from 'express';
import { hotRouter } from './routes/hot.js';

const app = express();
const port = Number(process.env.PORT ?? 3001);
const allowedOrigin = process.env.CORS_ORIGIN;

app.use(
  cors({
    origin: allowedOrigin ? allowedOrigin.split(',').map((origin) => origin.trim()) : ['http://localhost:5173', 'http://127.0.0.1:5173']
  })
);

app.use('/api', (req, _res, next) => {
  console.log(`[api] ${req.method} ${req.originalUrl}`);
  next();
});

const healthHandler: express.RequestHandler = (_req, res) => {
  res.json({ ok: true });
};

app.get('/health', healthHandler);
app.get('/api/health', healthHandler);

app.use('/api', hotRouter);

app.listen(port, () => {
  console.log(`Hot API listening on http://127.0.0.1:${port}`);
});
