export const swaggerDocument = {
  openapi: '3.0.0',
  info: {
    title: 'Currency Converter API',
    version: '1.0.0',
    description:
      'EUR→USD exchange rate microservice with historical data, daily changes, and summary statistics',
  },
  servers: [
    {
      url: 'http://localhost:8000',
      description: 'Local development server',
    },
  ],
  paths: {
    '/health': {
      get: {
        summary: 'Health check',
        description:
          'Returns the health status of the service and checks if Frankfurter API is reachable',
        tags: ['Health'],
        responses: {
          '200': {
            description: 'Service is healthy, Frankfurter API is up',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    status: {
                      type: 'string',
                      example: 'ok',
                    },
                    frankfurter_api: {
                      type: 'string',
                      example: 'up',
                    },
                  },
                },
              },
            },
          },
          '503': {
            description: 'Service is degraded, Frankfurter API is down',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    status: {
                      type: 'string',
                      example: 'degraded',
                    },
                    frankfurter_api: {
                      type: 'string',
                      example: 'down',
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/summary': {
      get: {
        summary: 'Get exchange rate summary',
        description:
          'Fetches EUR→USD exchange rates for a date range and calculates summary statistics',
        tags: ['Exchange Rates'],
        parameters: [
          {
            name: 'start_date',
            in: 'query',
            required: true,
            description: 'Start date (YYYY-MM-DD)',
            schema: {
              type: 'string',
              format: 'date',
              example: '2026-01-02',
            },
          },
          {
            name: 'end_date',
            in: 'query',
            required: true,
            description: 'End date (YYYY-MM-DD)',
            schema: {
              type: 'string',
              format: 'date',
              example: '2026-01-10',
            },
          },
          {
            name: 'breakdown',
            in: 'query',
            required: false,
            description: 'Include daily breakdown',
            schema: {
              type: 'string',
              enum: ['day', 'none'],
              default: 'none',
            },
          },
        ],
        responses: {
          '200': {
            description: 'Exchange rate summary',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    start_rate: {
                      type: 'number',
                      description: 'EUR→USD rate on start date',
                      example: 1.0352,
                    },
                    end_rate: {
                      type: 'number',
                      description: 'EUR→USD rate on end date',
                      example: 1.0248,
                    },
                    total_pct_change: {
                      type: 'number',
                      nullable: true,
                      description: 'Percentage change from start to end',
                      example: -1.0045,
                    },
                    mean_rate: {
                      type: 'number',
                      description: 'Average rate over the period',
                      example: 1.0308,
                    },
                    daily_rates: {
                      type: 'array',
                      description: 'Daily breakdown (only when breakdown=day)',
                      items: {
                        type: 'object',
                        properties: {
                          date: {
                            type: 'string',
                            format: 'date',
                            example: '2026-01-02',
                          },
                          rate: {
                            type: 'number',
                            example: 1.0352,
                          },
                          pct_change: {
                            type: 'number',
                            nullable: true,
                            description: 'Percentage change from previous day',
                            example: -0.4057,
                          },
                        },
                      },
                    },
                    data_source: {
                      type: 'string',
                      enum: ['api', 'cache', 'fallback'],
                      description:
                        'Data source: api (fresh), cache (recently fetched), or fallback (backup file)',
                      example: 'api',
                    },
                  },
                },
              },
            },
          },
          '400': {
            description: 'Invalid request',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    error: {
                      type: 'string',
                      example: 'start_date and end_date are required',
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  },
};
