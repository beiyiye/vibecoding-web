interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

export type CacheStatus = 'hit' | 'miss' | 'expired';

export class TtlCache<T> {
  private entry: CacheEntry<T> | null = null;

  constructor(private readonly ttlMs: number) {}

  get(): T | null {
    const result = this.getWithStatus();
    return result.status === 'hit' ? result.value : null;
  }

  getWithStatus(): { status: CacheStatus; value: T | null } {
    if (!this.entry) return { status: 'miss', value: null };
    if (Date.now() >= this.entry.expiresAt) {
      this.entry = null;
      return { status: 'expired', value: null };
    }
    return { status: 'hit', value: this.entry.value };
  }

  set(value: T) {
    this.entry = {
      value,
      expiresAt: Date.now() + this.ttlMs
    };
  }

  clear() {
    this.entry = null;
  }
}
