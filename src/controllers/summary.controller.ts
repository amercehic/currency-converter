import { Request, Response } from 'express';
import { SummaryQuery, SummaryResponse, FXRates } from '@/types';
import { fetchHistorical } from '@/services/fx-client.service';
import { calculateDailyChanges, calculateSummary } from '@/services/fx-calculator.service';
import { cacheService } from '@/services/cache.service';
import { loadFallbackData, saveToFallback } from '@/utils/fallback';

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function validateQuery(query: Partial<SummaryQuery>): { valid: boolean; error?: string } {
  const { start_date, end_date, breakdown } = query;

  if (!start_date || !end_date) {
    return { valid: false, error: 'start_date and end_date are required' };
  }

  if (!DATE_REGEX.test(start_date) || !DATE_REGEX.test(end_date)) {
    return { valid: false, error: 'Dates must be in YYYY-MM-DD format' };
  }

  if (start_date > end_date) {
    return { valid: false, error: 'start_date must be before or equal to end_date' };
  }

  if (breakdown && breakdown !== 'day' && breakdown !== 'none') {
    return { valid: false, error: 'breakdown must be "day" or "none"' };
  }

  return { valid: true };
}

export async function getSummary(req: Request, res: Response): Promise<void> {
  const query = req.query as Partial<SummaryQuery>;
  const validation = validateQuery(query);

  if (!validation.valid) {
    res.status(400).json({ error: validation.error });
    return;
  }

  const { start_date, end_date, breakdown = 'none' } = query as SummaryQuery;
  const cacheKey =
    cacheService.constructor.name === 'CacheService'
      ? `${start_date}_${end_date}`
      : `${start_date}_${end_date}`;

  let rates: FXRates;
  let dataSource: 'api' | 'cache' | 'fallback' = 'api';

  const cachedRates = cacheService.get(cacheKey);
  if (cachedRates) {
    rates = cachedRates;
    dataSource = 'cache';
  } else {
    try {
      rates = await fetchHistorical(start_date, end_date);
      cacheService.set(cacheKey, rates);
      saveToFallback(rates);
    } catch {
      try {
        rates = loadFallbackData(start_date, end_date);
        dataSource = 'fallback';
      } catch {
        res.status(400).json({
          error:
            'Unable to fetch exchange rate data and no fallback data available for the requested range',
        });
        return;
      }
    }
  }

  const stats = calculateSummary(rates);

  const response: SummaryResponse = {
    start_rate: stats.start_rate,
    end_rate: stats.end_rate,
    total_pct_change: stats.total_pct_change,
    mean_rate: stats.mean_rate,
    data_source: dataSource,
  };

  if (breakdown === 'day') {
    response.daily_rates = calculateDailyChanges(rates);
  }

  res.json(response);
}
