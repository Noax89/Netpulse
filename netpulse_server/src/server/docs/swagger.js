'use strict';

import swaggerJsdoc from 'swagger-jsdoc';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Netpulse API',
      version: '1.1.0',
      description: 'REST API for the netpulse (web) network diagnostics tool',
    },
    servers: [
      { url: 'http://localhost:3001', description: 'Local' },
      { url: 'http://192.168.0.2:3001', description: 'LAN' },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
        },
      },
      schemas: {
        // Reusable response shapes defined once, referenced everywhere
        Error: {
          type: 'object',
          properties: {
            error:     { type: 'boolean', example: true },
            status:    { type: 'string',  example: 'fail' },
            message:   { type: 'string',  example: 'Something went wrong' },
            timestamp: { type: 'string',  example: '2024-03-21T10:00:00.000Z' },
          },
        },
        LatencyResult: {
          type: 'object',
          properties: {
            host:       { type: 'string',  example: '1.1.1.1' },
            status:     { type: 'string',  example: 'ok' },
            packetLoss: { type: 'number',  example: 0 },
            latency: {
              type: 'object',
              properties: {
                avg: { type: 'number', example: 12.3 },
                min: { type: 'number', example: 10.1 },
                max: { type: 'number', example: 15.4 },
              },
            },
          },
        },
        WifiConnection: {
          type: 'object',
          properties: {
            connected:  { type: 'boolean', example: true },
            status:     { type: 'string',  example: 'ok' },
            ssid:       { type: 'string',  example: 'HomeNetwork_5G' },
            signal_dbm: { type: 'number',  example: -54 },
            quality:    { type: 'number',  example: 92 },
            frequency:  { type: 'number',  example: 5 },
            channel:    { type: 'number',  example: 36 },
            security:   { type: 'string',  example: 'WPA2' },
            timestamp:  { type: 'string',  example: '2024-03-21T10:00:00.000Z' },
          },
        },
      },
    },
  },
  // Tell swagger-jsdoc where to find your route annotations
  apis: ['./src/server/routes/*.js'],
};

const swaggerSpec = swaggerJsdoc(options);

export default swaggerSpec