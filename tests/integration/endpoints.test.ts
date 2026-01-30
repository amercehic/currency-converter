import request from 'supertest';
import app from '@/app';
import { cacheService } from '@/services/cache.service';
import * as fxClient from '@/services/fx-client.service';
import * as fallback from '@/utils/fallback';

jest.mock('../../src/services/fx-client.service');
jest.mock('../../src/utils/fallback');

const mockFetch = jest.fn();
global.fetch = mockFetch;

const mockFxClient = fxClient as jest.Mocked<typeof fxClient>;
const mockFallback = fallback as jest.Mocked<typeof fallback>;

describe('API Endpoints', () => {
  beforeEach(() => {
    cacheService.clear();
    jest.clearAllMocks();
    mockFallback.saveToFallback.mockImplementation(() => {});
  });

  describe('GET /health', () => {
    it('should return ok when Frankfurter API is up', async () => {
      mockFetch.mockResolvedValueOnce({ ok: true });

      const response = await request(app).get('/health');

      expect(response.status).toBe(200);
      expect(response.body).toEqual({ status: 'ok', frankfurter_api: 'up' });
    });

    it('should return degraded when Frankfurter API is down', async () => {
      mockFetch.mockRejectedValueOnce(new Error('Network error'));

      const response = await request(app).get('/health');

      expect(response.status).toBe(503);
      expect(response.body).toEqual({ status: 'degraded', frankfurter_api: 'down' });
    });
  });

  describe('GET /summary', () => {
    it('should return summary with breakdown=day', async () => {
      const mockRates = {
        '2026-01-02': 1.0352,
        '2026-01-03': 1.031,
        '2026-01-06': 1.0385,
      };

      mockFxClient.fetchHistorical.mockResolvedValueOnce(mockRates);

      const response = await request(app).get('/summary').query({
        start_date: '2026-01-02',
        end_date: '2026-01-06',
        breakdown: 'day',
      });

      expect(response.status).toBe(200);
      expect(response.body.start_rate).toBe(1.0352);
      expect(response.body.end_rate).toBe(1.0385);
      expect(response.body.data_source).toBe('api');
      expect(response.body.daily_rates).toHaveLength(3);
      expect(response.body.daily_rates[0]).toEqual({
        date: '2026-01-02',
        rate: 1.0352,
        pct_change: null,
      });
    });

    it('should return summary with breakdown=none', async () => {
      const mockRates = {
        '2026-01-02': 1.0352,
        '2026-01-03': 1.031,
        '2026-01-06': 1.0385,
      };

      mockFxClient.fetchHistorical.mockResolvedValueOnce(mockRates);

      const response = await request(app).get('/summary').query({
        start_date: '2026-01-02',
        end_date: '2026-01-06',
        breakdown: 'none',
      });

      expect(response.status).toBe(200);
      expect(response.body.start_rate).toBe(1.0352);
      expect(response.body.end_rate).toBe(1.0385);
      expect(response.body.data_source).toBe('api');
      expect(response.body.daily_rates).toBeUndefined();
    });

    it('should use fallback on API failure', async () => {
      const mockRates = {
        '2026-01-02': 1.0352,
        '2026-01-03': 1.031,
      };

      mockFxClient.fetchHistorical.mockRejectedValueOnce(new Error('API error'));
      mockFallback.loadFallbackData.mockReturnValueOnce(mockRates);

      const response = await request(app).get('/summary').query({
        start_date: '2026-01-02',
        end_date: '2026-01-06',
        breakdown: 'none',
      });

      expect(response.status).toBe(200);
      expect(response.body.data_source).toBe('fallback');
    });

    it('should return 400 for invalid date range', async () => {
      const response = await request(app).get('/summary').query({
        start_date: '2026-01-10',
        end_date: '2026-01-02',
        breakdown: 'none',
      });

      expect(response.status).toBe(400);
      expect(response.body.error).toContain('start_date must be before');
    });

    it('should return 400 for missing dates', async () => {
      const response = await request(app).get('/summary').query({
        breakdown: 'none',
      });

      expect(response.status).toBe(400);
      expect(response.body.error).toContain('required');
    });

    it('should return 400 for invalid date format', async () => {
      const response = await request(app).get('/summary').query({
        start_date: '01-02-2026',
        end_date: '2026-01-06',
        breakdown: 'none',
      });

      expect(response.status).toBe(400);
      expect(response.body.error).toContain('YYYY-MM-DD');
    });

    it('should return 400 when no data available', async () => {
      mockFxClient.fetchHistorical.mockRejectedValueOnce(new Error('API error'));
      mockFallback.loadFallbackData.mockImplementationOnce(() => {
        throw new Error('No data');
      });

      const response = await request(app).get('/summary').query({
        start_date: '2020-01-02',
        end_date: '2020-01-06',
        breakdown: 'none',
      });

      expect(response.status).toBe(400);
      expect(response.body.error).toContain('Unable to fetch');
    });

    it('should return cache data_source on subsequent requests', async () => {
      const mockRates = {
        '2026-01-02': 1.0352,
        '2026-01-03': 1.031,
      };

      mockFxClient.fetchHistorical.mockResolvedValueOnce(mockRates);

      const firstResponse = await request(app).get('/summary').query({
        start_date: '2026-01-02',
        end_date: '2026-01-03',
        breakdown: 'none',
      });

      const secondResponse = await request(app).get('/summary').query({
        start_date: '2026-01-02',
        end_date: '2026-01-03',
        breakdown: 'none',
      });

      expect(mockFxClient.fetchHistorical).toHaveBeenCalledTimes(1);
      expect(firstResponse.body.data_source).toBe('api');
      expect(secondResponse.body.data_source).toBe('cache');
    });
  });
});
