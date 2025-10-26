// docs/openapi.js
const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'Flights Service API',
      version: '1.0.0',
      description:
        'REST API za dnevnik poletov. Vse operacije (razen /health) zahtevajo JWT Bearer token. ' +
        'Ta dokument vsebuje tipe podatkov, vhodne/izhodne primere ter vse možne napake.',
    },
    servers: [
      { url: 'http://localhost:4001', description: 'Lokalni (dev)' },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        Flight: {
          type: 'object',
          properties: {
            _id: { type: 'string', example: '66c1e3f2a9b6f23c5f6b12cd' },
            userId: { type: 'integer', example: 7 },
            date: { type: 'string', format: 'date', example: '2025-08-18' },
            takeoffTime: { type: 'string', example: '14:30' },
            landingTime: { type: 'string', example: '16:05' },
            airplane: { type: 'string', example: 'C172' },
            passengers: { type: 'integer', example: 2 },
            airport: { type: 'string', example: 'LJLJ' },
            purpose: { type: 'string', example: 'trening' },
            status: {
              type: 'string',
              enum: ['scheduled', 'in-progress', 'completed', 'cancelled'],
              example: 'scheduled',
            },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
          required: [
            '_id', 'userId', 'date', 'takeoffTime', 'landingTime',
            'airplane', 'passengers', 'airport', 'purpose', 'status'
          ],
        },
        NewFlight: {
          type: 'object',
          properties: {
            date: { type: 'string', format: 'date', example: '2025-08-18' },
            takeoffTime: { type: 'string', example: '14:30' },
            landingTime: { type: 'string', example: '16:05' },
            airplane: { type: 'string', example: 'C172' },
            passengers: { type: 'integer', example: 2 },
            airport: { type: 'string', example: 'LJLJ' },
            purpose: { type: 'string', example: 'trening' },
            status: {
              type: 'string',
              enum: ['scheduled', 'in-progress', 'completed', 'cancelled'],
              example: 'scheduled',
            },
          },
          required: ['date','takeoffTime','landingTime','airplane','passengers','airport','purpose'],
        },
        UpdateFlight: {
          type: 'object',
          description: 'Poljubna podmnožica polj za posodobitev.',
          properties: {
            date: { type: 'string', format: 'date' },
            takeoffTime: { type: 'string' },
            landingTime: { type: 'string' },
            airplane: { type: 'string' },
            passengers: { type: 'integer' },
            airport: { type: 'string' },
            purpose: { type: 'string' },
            status: {
              type: 'string',
              enum: ['scheduled','in-progress','completed','cancelled'],
            },
          },
        },
        UpdateStatus: {
          type: 'object',
          properties: {
            status: {
              type: 'string',
              enum: ['scheduled','in-progress','completed','cancelled'],
            },
          },
          required: ['status'],
        },
        Error: {
          type: 'object',
          properties: {
            message: { type: 'string', example: 'Flight not found' },
            error: { type: 'string', example: 'Forbidden' },
            detail: { type: 'string' },
          },
        },
        Message: {
          type: 'object',
          properties: {
            message: { type: 'string', example: 'Flight deleted' },
          },
        },
        ResetStatusResponse: {
          type: 'object',
          properties: {
            message: { type: 'string', example: 'Flight status reset to scheduled' },
            flight: { $ref: '#/components/schemas/Flight' },
          },
        },
      },
    },
    tags: [
      { name: 'Flights', description: 'Upravljanje z dnevniki poletov' },
      { name: 'Health', description: 'Stanje storitve' },
    ],
    paths: {
      '/': {
        get: {
          tags: ['Health'],
          summary: 'Health check',
          responses: {
            200: {
              description: 'OK',
              content: { 'application/json': { example: { message: 'Flights Service running' } } },
            },
          },
        },
      },

      '/api/flights': {
        get: {
          tags: ['Flights'],
          summary: 'Seznam poletov prijavljenega uporabnika',
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: 'status',
              in: 'query',
              required: false,
              schema: { type: 'string', enum: ['scheduled','in-progress','completed','cancelled'] },
              description: 'Filter po statusu',
            },
            {
              name: 'date',
              in: 'query',
              required: false,
              schema: { type: 'string', format: 'date' },
              description: 'Filter po datumu (YYYY-MM-DD)',
            },
          ],
          responses: {
            200: {
              description: 'Seznam',
              content: {
                'application/json': {
                  schema: { type: 'array', items: { $ref: '#/components/schemas/Flight' } },
                },
              },
            },
            400: { description: 'Slaba zahteva', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
            401: { description: 'Neavtorizirano' },
            500: { description: 'Napaka strežnika' },
          },
        },
        post: {
          tags: ['Flights'],
          summary: 'Ustvari polet (za prijavljenega userja)',
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/NewFlight' } },
            },
          },
          responses: {
            201: {
              description: 'Ustvarjeno',
              content: { 'application/json': { schema: { $ref: '#/components/schemas/Flight' } } },
            },
            400: { description: 'Slaba zahteva', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
            401: { description: 'Neavtorizirano' },
          },
        },
      },

      '/api/flights/bulk': {
        post: {
          tags: ['Flights'],
          summary: 'Bulk insert (vse dodeli prijavljenemu userju)',
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { type: 'array', items: { $ref: '#/components/schemas/NewFlight' } },
                example: [
                  { date: '2025-08-18', takeoffTime: '10:00', landingTime: '11:10', airplane: 'C172', passengers: 1, airport: 'LJLJ', purpose: 'solo' },
                  { date: '2025-08-19', takeoffTime: '12:00', landingTime: '13:05', airplane: 'C172', passengers: 2, airport: 'LJMB', purpose: 'prevoz' },
                ],
              },
            },
          },
          responses: {
            201: {
              description: 'Vstavljeno',
              content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/Flight' } } } },
            },
            400: { description: 'Slaba zahteva', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
            401: { description: 'Neavtorizirano' },
          },
        },
      },

      '/api/flights/{id}': {
        get: {
          tags: ['Flights'],
          summary: 'Pridobi en polet (owner ali admin)',
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
          ],
          responses: {
            200: { description: 'OK', content: { 'application/json': { schema: { $ref: '#/components/schemas/Flight' } } } },
            401: { description: 'Neavtorizirano' },
            403: { description: 'Prepovedano', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
            404: { description: 'Ni najdeno', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
            500: { description: 'Napaka strežnika' },
          },
        },
        put: {
          tags: ['Flights'],
          summary: 'Posodobi polet (owner ali admin)',
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
          ],
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { $ref: '#/components/schemas/UpdateFlight' } } },
          },
          responses: {
            200: { description: 'Posodobljeno', content: { 'application/json': { schema: { $ref: '#/components/schemas/Flight' } } } },
            400: { description: 'Slaba zahteva', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
            401: { description: 'Neavtorizirano' },
            403: { description: 'Prepovedano', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
            404: { description: 'Ni najdeno', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
          },
        },
        delete: {
          tags: ['Flights'],
          summary: 'Izbriši polet (owner ali admin)',
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
          ],
          responses: {
            200: { description: 'Izbrisano', content: { 'application/json': { schema: { $ref: '#/components/schemas/Message' } } } },
            401: { description: 'Neavtorizirano' },
            403: { description: 'Prepovedano', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
            404: { description: 'Ni najdeno', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
            500: { description: 'Napaka strežnika' },
          },
        },
      },

      '/api/flights/{id}/status': {
        put: {
          tags: ['Flights'],
          summary: 'Spremeni status (owner ali admin)',
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
          ],
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { $ref: '#/components/schemas/UpdateStatus' } } },
          },
          responses: {
            200: { description: 'OK', content: { 'application/json': { schema: { $ref: '#/components/schemas/Flight' } } } },
            400: { description: 'Slaba zahteva', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
            401: { description: 'Neavtorizirano' },
            403: { description: 'Prepovedano' },
            404: { description: 'Ni najdeno' },
          },
        },
      },

      '/api/flights/reset-status/{id}': {
        delete: {
          tags: ['Flights'],
          summary: 'Resetiraj status na "scheduled" (owner ali admin)',
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
          ],
          responses: {
            200: { description: 'OK', content: { 'application/json': { schema: { $ref: '#/components/schemas/ResetStatusResponse' } } } },
            401: { description: 'Neavtorizirano' },
            403: { description: 'Prepovedano' },
            404: { description: 'Ni najdeno' },
            500: { description: 'Napaka strežnika' },
          },
        },
      },
    },
  },
  apis: [], // ne uporabljamo JSDoc parserja po datotekah, vse definiramo tukaj
};

const swaggerSpec = swaggerJsdoc(options);
module.exports = swaggerSpec;
