# Currency Converter Microservice

A Node.js/TypeScript/Express microservice that fetches EUR→USD exchange rates from the Frankfurter API, computes daily changes and summary statistics, with resilience features including caching, retry logic, and fallback to local data.

## Features

- **EUR→USD Exchange Rates**: Fetches historical and latest rates from Frankfurter API
- **Summary Statistics**: Calculates start/end rates, total percentage change, and mean rate
- **Daily Breakdown**: Optional day-by-day rate changes with percentage calculations
- **Resilience**:
  - In-memory caching with 5-minute TTL
  - Retry logic with exponential backoff (3 attempts)
  - Fallback to local data when API is unavailable
- **Background Refresh**: Hourly automatic refresh of latest rates
- **Swagger UI**: Interactive API documentation at `/docs`

## Installation

```bash
pnpm install
```

## Usage

### Development

```bash
pnpm dev
```

### Production

```bash
pnpm build
pnpm start
```

The server runs at http://localhost:8000

## API Documentation

Interactive Swagger UI is available at http://localhost:8000/docs

## API Endpoints

### Health Check

```
GET /health
```

Response (API up - 200):

```json
{ "status": "ok", "frankfurter_api": "up" }
```

Response (API down - 503):

```json
{ "status": "degraded", "frankfurter_api": "down" }
```

### Summary

```
GET /summary?start_date=YYYY-MM-DD&end_date=YYYY-MM-DD&breakdown=day|none
```

Parameters:

- `start_date` (required): Start date in YYYY-MM-DD format
- `end_date` (required): End date in YYYY-MM-DD format
- `breakdown` (optional): `day` for daily breakdown, `none` for summary only (default: `none`)

Response `data_source` values:
- `api` - Fresh data from Frankfurter API
- `cache` - Recently fetched data from memory cache
- `fallback` - Backup data from local file (API unavailable)

Response (breakdown=none):

```json
{
  "start_rate": 1.0352,
  "end_rate": 1.0385,
  "total_pct_change": 0.3188,
  "mean_rate": 1.0349,
  "data_source": "api"
}
```

Response (breakdown=day):

```json
{
  "start_rate": 1.0352,
  "end_rate": 1.0385,
  "total_pct_change": 0.3188,
  "mean_rate": 1.0349,
  "daily_rates": [
    { "date": "2026-01-02", "rate": 1.0352, "pct_change": null },
    { "date": "2026-01-03", "rate": 1.031, "pct_change": -0.4057 }
  ],
  "data_source": "api"
}
```

## Testing

```bash
# Run all tests
pnpm test

# Run unit tests only
pnpm test:unit

# Run integration tests only
pnpm test:integration
```

## Linting & Formatting

```bash
# Run ESLint
pnpm lint

# Fix ESLint issues
pnpm lint:fix

# Check formatting
pnpm format:check

# Fix formatting
pnpm format
```

## Project Structure

```
currency-converter/
├── src/
│   ├── index.ts              # Entry point
│   ├── app.ts                # Express app setup
│   ├── config.ts             # Configuration
│   ├── swagger.ts            # OpenAPI specification
│   ├── routes/               # Route definitions
│   ├── controllers/          # Request handlers
│   ├── services/             # Business logic
│   ├── utils/                # Utilities
│   └── types/                # TypeScript interfaces
├── data/
│   └── sample_fx.json        # Fallback FX data
├── tests/                    # Test files
├── eslint.config.js          # ESLint configuration
└── .prettierrc               # Prettier configuration
```

## Configuration

Configuration is defined in `src/config.ts`:

- `PORT`: Server port (default: 8000)
- `FRANKFURTER_BASE_URL`: API base URL
- `API_TIMEOUT`: Request timeout in ms (default: 5000)
- `RETRY_ATTEMPTS`: Number of retry attempts (default: 3)
- `RETRY_DELAY`: Base retry delay in ms (default: 1000)
- `CACHE_TTL`: Cache time-to-live in ms (default: 300000)
- `REFRESH_INTERVAL`: Background refresh interval in ms (default: 3600000)
