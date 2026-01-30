import { config } from '@/config';

const mockFetch = jest.fn();
global.fetch = mockFetch;

import { fetchHistorical, fetchLatest } from '@/services/fx-client.service';

describe('fx-client.service', () => {
  beforeEach(() => {
    mockFetch.mockClear();
  });

  describe('fetchHistorical', () => {
    it('should fetch historical rates successfully', async () => {
      const mockResponse = {
        base: 'EUR',
        start_date: '2026-01-02',
        end_date: '2026-01-06',
        rates: {
          '2026-01-02': { USD: 1.0352 },
          '2026-01-03': { USD: 1.031 },
          '2026-01-06': { USD: 1.0385 },
        },
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const result = await fetchHistorical('2026-01-02', '2026-01-06');

      expect(result).toEqual({
        '2026-01-02': 1.0352,
        '2026-01-03': 1.031,
        '2026-01-06': 1.0385,
      });
      expect(mockFetch).toHaveBeenCalledTimes(1);
      expect(mockFetch).toHaveBeenCalledWith(
        `${config.FRANKFURTER_BASE_URL}/2026-01-02..2026-01-06?base=EUR&symbols=USD`,
        expect.objectContaining({ signal: expect.any(AbortSignal) })
      );
    });

    it('should retry on failure and eventually succeed', async () => {
      const mockResponse = {
        base: 'EUR',
        start_date: '2026-01-02',
        end_date: '2026-01-06',
        rates: {
          '2026-01-02': { USD: 1.0352 },
        },
      };

      mockFetch.mockRejectedValueOnce(new Error('Network error')).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const result = await fetchHistorical('2026-01-02', '2026-01-06');

      expect(result).toEqual({ '2026-01-02': 1.0352 });
      expect(mockFetch).toHaveBeenCalledTimes(2);
    }, 10000);

    it('should throw after all retries fail', async () => {
      mockFetch.mockRejectedValue(new Error('Network error'));

      await expect(fetchHistorical('2026-01-02', '2026-01-06')).rejects.toThrow(
        /Failed after 3 attempts/
      );

      expect(mockFetch).toHaveBeenCalledTimes(3);
    }, 15000);

    it('should throw on non-ok response', async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 404,
        statusText: 'Not Found',
      });

      await expect(fetchHistorical('2026-01-02', '2026-01-06')).rejects.toThrow(
        /Failed after 3 attempts/
      );
    }, 15000);
  });

  describe('fetchLatest', () => {
    it('should fetch latest rate successfully', async () => {
      const mockResponse = {
        base: 'EUR',
        date: '2026-01-30',
        rates: { USD: 1.0385 },
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const result = await fetchLatest();

      expect(result).toEqual({ '2026-01-30': 1.0385 });
      expect(mockFetch).toHaveBeenCalledWith(
        `${config.FRANKFURTER_BASE_URL}/latest?base=EUR&symbols=USD`,
        expect.objectContaining({ signal: expect.any(AbortSignal) })
      );
    });
  });
});
