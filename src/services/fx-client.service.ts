import { config } from '@/config';
import { FXRates, FXAPIError } from '@/types';

async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchWithRetry<T>(
  url: string,
  attempts: number = config.RETRY_ATTEMPTS
): Promise<T> {
  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), config.API_TIMEOUT);

      const response = await fetch(url, { signal: controller.signal });
      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new FXAPIError(`HTTP ${response.status}: ${response.statusText}`, response.status);
      }

      return (await response.json()) as T;
    } catch (error) {
      lastError = error as Error;

      if (attempt < attempts) {
        const delay = config.RETRY_DELAY * Math.pow(2, attempt - 1);
        await sleep(delay);
      }
    }
  }

  throw new FXAPIError(`Failed after ${attempts} attempts: ${lastError?.message}`);
}

interface FrankfurterResponse {
  base: string;
  start_date: string;
  end_date: string;
  rates: {
    [date: string]: {
      USD: number;
    };
  };
}

interface FrankfurterLatestResponse {
  base: string;
  date: string;
  rates: {
    USD: number;
  };
}

export async function fetchHistorical(startDate: string, endDate: string): Promise<FXRates> {
  const url = `${config.FRANKFURTER_BASE_URL}/${startDate}..${endDate}?base=EUR&symbols=USD`;
  const data = await fetchWithRetry<FrankfurterResponse>(url);

  const rates: FXRates = {};
  for (const [date, rateObj] of Object.entries(data.rates)) {
    rates[date] = rateObj.USD;
  }

  return rates;
}

export async function fetchLatest(): Promise<FXRates> {
  const url = `${config.FRANKFURTER_BASE_URL}/latest?base=EUR&symbols=USD`;
  const data = await fetchWithRetry<FrankfurterLatestResponse>(url);

  return {
    [data.date]: data.rates.USD,
  };
}
