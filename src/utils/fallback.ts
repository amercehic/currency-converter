import * as fs from 'fs';
import * as path from 'path';
import { FXRates } from '@/types';
import { config } from '@/config';

function getFallbackPath(): string {
  return path.resolve(process.cwd(), config.FALLBACK_FILE);
}

export function loadFallbackData(startDate: string, endDate: string): FXRates {
  const filePath = getFallbackPath();

  if (!fs.existsSync(filePath)) {
    throw new Error('Fallback data file not found');
  }

  const content = fs.readFileSync(filePath, 'utf-8');
  const allRates: FXRates = JSON.parse(content);

  const filteredRates: FXRates = {};
  for (const [date, rate] of Object.entries(allRates)) {
    if (date >= startDate && date <= endDate) {
      filteredRates[date] = rate;
    }
  }

  if (Object.keys(filteredRates).length === 0) {
    throw new Error('No fallback data available for the requested date range');
  }

  return filteredRates;
}

export function saveToFallback(rates: FXRates): void {
  const filePath = getFallbackPath();

  let existingRates: FXRates = {};

  if (fs.existsSync(filePath)) {
    const content = fs.readFileSync(filePath, 'utf-8');
    existingRates = JSON.parse(content);
  }

  const mergedRates = { ...existingRates, ...rates };

  const sortedRates: FXRates = {};
  for (const date of Object.keys(mergedRates).sort()) {
    sortedRates[date] = mergedRates[date];
  }

  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  fs.writeFileSync(filePath, JSON.stringify(sortedRates, null, 2));
}
