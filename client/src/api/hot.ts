import type { HotPayload } from '../types/hot';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '';

export async function loadHotData(): Promise<HotPayload> {
  const response = await fetch(`${API_BASE}/api/hot`, { cache: 'no-store' });
  if (!response.ok) {
    throw new Error('load hot data failed');
  }
  return response.json();
}
