import { Request, Response } from 'express';
import { config } from '@/config';

async function checkFrankfurterApi(): Promise<boolean> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3000);

    const response = await fetch(`${config.FRANKFURTER_BASE_URL}/latest?base=EUR&symbols=USD`, {
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    return response.ok;
  } catch {
    return false;
  }
}

export async function healthCheck(_req: Request, res: Response): Promise<void> {
  const frankfurterUp = await checkFrankfurterApi();

  const status = frankfurterUp ? 'ok' : 'degraded';
  const statusCode = frankfurterUp ? 200 : 503;

  res.status(statusCode).json({
    status,
    frankfurter_api: frankfurterUp ? 'up' : 'down',
  });
}
