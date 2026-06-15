import type { HotPayload } from '../types/hot';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '';

interface LoadHotDataOptions {
  refresh?: boolean;
}

export async function loadHotData(options: LoadHotDataOptions = {}): Promise<HotPayload> {
  const query = options.refresh ? `?refresh=1&t=${Date.now()}` : '';
  const response = await fetch(`${API_BASE}/api/hot${query}`, { cache: 'no-store' });
  if (!response.ok) {
    throw new Error('load hot data failed');
  }
  return response.json();
}
