import { FXRates, CacheEntry } from '@/types';
import { config } from '@/config';

class CacheService {
  private cache: Map<string, CacheEntry> = new Map();

  get(key: string): FXRates | undefined {
    const entry = this.cache.get(key);
    if (!entry) {
      return undefined;
    }

    const now = Date.now();
    if (now - entry.fetchedAt > config.CACHE_TTL) {
      this.cache.delete(key);
      return undefined;
    }

    return entry.rates;
  }

  set(key: string, rates: FXRates): void {
    this.cache.set(key, {
      rates,
      fetchedAt: Date.now(),
    });
  }

  clear(): void {
    this.cache.clear();
  }

  static createKey(startDate: string, endDate: string): string {
    return `${startDate}_${endDate}`;
  }
}

export const cacheService = new CacheService();
