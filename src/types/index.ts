export interface SummaryQuery {
  start_date: string;
  end_date: string;
  breakdown: 'day' | 'none';
}

export interface DailyRate {
  date: string;
  rate: number;
  pct_change: number | null;
}

export interface SummaryResponse {
  start_rate: number;
  end_rate: number;
  total_pct_change: number | null;
  mean_rate: number;
  daily_rates?: DailyRate[];
  data_source: 'api' | 'cache' | 'fallback';
}

export interface FXRates {
  [date: string]: number;
}

export interface CacheEntry {
  rates: FXRates;
  fetchedAt: number;
}

export class FXAPIError extends Error {
  constructor(
    message: string,
    public readonly statusCode?: number
  ) {
    super(message);
    this.name = 'FXAPIError';
  }
}
