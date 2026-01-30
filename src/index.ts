import app from '@/app';
import { config } from '@/config';
import { fetchLatest } from '@/services/fx-client.service';
import { saveToFallback } from '@/utils/fallback';

async function refreshLatestRate(): Promise<void> {
  try {
    const rates = await fetchLatest();
    saveToFallback(rates);
    console.log('Background refresh completed:', Object.keys(rates)[0]);
  } catch (error) {
    console.error('Background refresh failed:', error);
  }
}

function startBackgroundRefresh(): void {
  setInterval(refreshLatestRate, config.REFRESH_INTERVAL);
  refreshLatestRate();
}

const server = app.listen(config.PORT, () => {
  console.log(`Currency converter service running on port ${config.PORT}`);
  startBackgroundRefresh();
});

export default server;
