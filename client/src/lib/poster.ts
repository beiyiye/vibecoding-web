import type { HotItem } from '../types/hot';

const gradients = [
  'linear-gradient(135deg, rgba(12,19,34,.18), rgba(4,120,87,.1)), radial-gradient(circle at 72% 42%, rgba(59,130,246,.88), transparent 0 10%, rgba(34,211,238,.62) 10% 18%, transparent 19%), linear-gradient(120deg, #0f172a 0%, #1e3a8a 48%, #0f766e 100%)',
  'linear-gradient(135deg, rgba(0,0,0,.06), rgba(0,0,0,.14)), radial-gradient(circle at 34% 34%, rgba(244,63,94,.86), transparent 0 13%, rgba(245,158,11,.66) 13% 22%, transparent 23%), linear-gradient(125deg, #171717 0%, #7f1d1d 50%, #0e7490 100%)',
  'linear-gradient(135deg, rgba(15,23,42,.1), rgba(15,23,42,.24)), repeating-linear-gradient(115deg, rgba(255,255,255,.12) 0 2px, transparent 2px 22px), linear-gradient(135deg, #312e81, #2563eb 52%, #111827)',
  'linear-gradient(135deg, rgba(0,0,0,.1), rgba(0,0,0,.2)), radial-gradient(circle at 72% 30%, rgba(125,211,252,.8), transparent 0 16%, rgba(59,130,246,.48) 17% 31%, transparent 32%), linear-gradient(135deg, #0f172a, #075985 50%, #0f766e)',
  'linear-gradient(135deg, rgba(0,0,0,.14), rgba(0,0,0,.18)), repeating-linear-gradient(90deg, rgba(255,255,255,.09) 0 1px, transparent 1px 42px), linear-gradient(135deg, #1e1b4b, #4c1d95 48%, #0f172a)',
  'linear-gradient(135deg, rgba(0,0,0,.08), rgba(0,0,0,.18)), radial-gradient(circle at 22% 70%, rgba(52,211,153,.72), transparent 0 14%, rgba(59,130,246,.38) 15% 28%, transparent 29%), linear-gradient(135deg, #111827, #064e3b 52%, #1e293b)'
];

export function getPosterBackground(item: HotItem, sourceId: string): string {
  if (item.image) {
    return `linear-gradient(180deg, rgba(0,0,0,.08), rgba(0,0,0,.72)), url("${item.image}")`;
  }
  const seed = sourceId.length + item.rank + item.title.length;
  return gradients[seed % gradients.length];
}
