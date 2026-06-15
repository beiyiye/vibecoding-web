import { Router } from 'express';
import { HotDataError, getCacheTtlSeconds, loadHotPayload, loadHotSource } from '../services/hot-data.js';

export const hotRouter = Router();
const cacheTtlSeconds = getCacheTtlSeconds();

hotRouter.get('/hot', async (req, res) => {
  try {
    const payload = await loadHotPayload({ refresh: shouldRefresh(req.query.refresh) });
    res.setHeader('Cache-Control', `public, max-age=${cacheTtlSeconds}`);
    res.json(payload);
  } catch (error) {
    sendHotError(res, error);
  }
});

hotRouter.get('/hot/:sourceId', async (req, res) => {
  try {
    const source = await loadHotSource(req.params.sourceId, { refresh: shouldRefresh(req.query.refresh) });
    res.setHeader('Cache-Control', `public, max-age=${cacheTtlSeconds}`);
    res.json(source);
  } catch (error) {
    sendHotError(res, error);
  }
});

function sendHotError(res: import('express').Response, error: unknown) {
  const hotError = error instanceof HotDataError ? error : new HotDataError('榜单数据暂时不可用，请稍后重试');
  res.status(hotError.statusCode).json({
    error: true,
    code: hotError.code,
    message: hotError.message
  });
}

function shouldRefresh(value: unknown): boolean {
  return process.env.NODE_ENV !== 'production' && value === '1';
}
