import { calculateDailyChanges, calculateSummary } from '@/services/fx-calculator.service';
import { FXRates } from '@/types';

describe('fx-calculator.service', () => {
  describe('calculateDailyChanges', () => {
    it('should calculate daily percentage changes correctly', () => {
      const rates: FXRates = {
        '2026-01-02': 1.0352,
        '2026-01-03': 1.031,
        '2026-01-06': 1.0385,
      };

      const result = calculateDailyChanges(rates);

      expect(result).toHaveLength(3);
      expect(result[0]).toEqual({
        date: '2026-01-02',
        rate: 1.0352,
        pct_change: null,
      });
      expect(result[1].date).toBe('2026-01-03');
      expect(result[1].rate).toBe(1.031);
      expect(result[1].pct_change).toBeCloseTo(-0.4057, 2);
      expect(result[2].date).toBe('2026-01-06');
      expect(result[2].rate).toBe(1.0385);
      expect(result[2].pct_change).toBeCloseTo(0.7274, 2);
    });

    it('should handle zero rate edge case', () => {
      const rates: FXRates = {
        '2026-01-02': 0,
        '2026-01-03': 1.031,
      };

      const result = calculateDailyChanges(rates);

      expect(result[0].pct_change).toBeNull();
      expect(result[1].pct_change).toBeNull();
    });

    it('should handle empty rates', () => {
      const rates: FXRates = {};
      const result = calculateDailyChanges(rates);
      expect(result).toEqual([]);
    });

    it('should handle single rate', () => {
      const rates: FXRates = {
        '2026-01-02': 1.0352,
      };

      const result = calculateDailyChanges(rates);

      expect(result).toHaveLength(1);
      expect(result[0]).toEqual({
        date: '2026-01-02',
        rate: 1.0352,
        pct_change: null,
      });
    });
  });

  describe('calculateSummary', () => {
    it('should calculate summary statistics correctly', () => {
      const rates: FXRates = {
        '2026-01-02': 1.0352,
        '2026-01-03': 1.031,
        '2026-01-06': 1.0385,
      };

      const result = calculateSummary(rates);

      expect(result.start_rate).toBe(1.0352);
      expect(result.end_rate).toBe(1.0385);
      expect(result.total_pct_change).toBeCloseTo(0.3188, 2);
      expect(result.mean_rate).toBeCloseTo(1.0349, 4);
    });

    it('should handle zero start rate', () => {
      const rates: FXRates = {
        '2026-01-02': 0,
        '2026-01-03': 1.031,
      };

      const result = calculateSummary(rates);

      expect(result.start_rate).toBe(0);
      expect(result.end_rate).toBe(1.031);
      expect(result.total_pct_change).toBeNull();
    });

    it('should handle empty rates', () => {
      const rates: FXRates = {};

      const result = calculateSummary(rates);

      expect(result.start_rate).toBe(0);
      expect(result.end_rate).toBe(0);
      expect(result.total_pct_change).toBeNull();
      expect(result.mean_rate).toBe(0);
    });

    it('should handle single rate', () => {
      const rates: FXRates = {
        '2026-01-02': 1.0352,
      };

      const result = calculateSummary(rates);

      expect(result.start_rate).toBe(1.0352);
      expect(result.end_rate).toBe(1.0352);
      expect(result.total_pct_change).toBe(0);
      expect(result.mean_rate).toBe(1.0352);
    });
  });
});
