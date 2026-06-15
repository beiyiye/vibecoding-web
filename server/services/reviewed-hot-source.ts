import { readFile } from 'node:fs/promises';
import path from 'node:path';

const reviewedHotDataPath = path.resolve(process.cwd(), 'data', 'hot.json');

export class ReviewedHotSourceError extends Error {
  constructor(message = '人工审核热榜数据暂时不可用') {
    super(message);
  }
}

export async function loadReviewedHotData(): Promise<unknown> {
  try {
    const rawText = await readFile(reviewedHotDataPath, 'utf8');
    return JSON.parse(rawText.replace(/^\uFEFF/, ''));
  } catch {
    throw new ReviewedHotSourceError();
  }
}
