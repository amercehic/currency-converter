import { FXRates, DailyRate } from '@/types';

export interface SummaryStats {
  start_rate: number;
  end_rate: number;
  total_pct_change: number | null;
  mean_rate: number;
}

export function calculateDailyChanges(rates: FXRates): DailyRate[] {
  const sortedDates = Object.keys(rates).sort();
  const dailyRates: DailyRate[] = [];

  for (let i = 0; i < sortedDates.length; i++) {
    const date = sortedDates[i];
    const rate = rates[date];

    let pct_change: number | null = null;

    if (i > 0) {
      const previousDate = sortedDates[i - 1];
      const previousRate = rates[previousDate];

      if (previousRate !== 0) {
        pct_change = ((rate - previousRate) / previousRate) * 100;
      }
    }

    dailyRates.push({
      date,
      rate,
      pct_change,
    });
  }

  return dailyRates;
}

export function calculateSummary(rates: FXRates): SummaryStats {
  const sortedDates = Object.keys(rates).sort();

  if (sortedDates.length === 0) {
    return {
      start_rate: 0,
      end_rate: 0,
      total_pct_change: null,
      mean_rate: 0,
    };
  }

  const start_rate = rates[sortedDates[0]];
  const end_rate = rates[sortedDates[sortedDates.length - 1]];

  let total_pct_change: number | null = null;
  if (start_rate !== 0) {
    total_pct_change = ((end_rate - start_rate) / start_rate) * 100;
  }

  const rateValues = Object.values(rates);
  const mean_rate = rateValues.reduce((sum, rate) => sum + rate, 0) / rateValues.length;

  return {
    start_rate,
    end_rate,
    total_pct_change,
    mean_rate,
  };
}
