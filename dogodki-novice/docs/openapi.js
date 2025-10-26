// docs/openapi.js
module.exports = {
  openapi: '3.0.0',
  info: {
    title: 'Dogodki & Novice API',
    version: '1.0.0',
    description: 'OpenAPI dokumentacija za Dogodki & Novice mikrostoritev',
  },
  servers: [
    {
      url: 'http://localhost:3000',
      description: 'Local dev server',
    },
  ],
  components: {
    schemas: {
      Event: {
        type: 'object',
        properties: {
          id: { type: 'string', example: '65fef8b2a32f9a1234567890' },
          title: { type: 'string', example: 'Letalski miting' },
          description: { type: 'string', example: 'Velik miting na letališču' },
          date: { type: 'string', format: 'date-time', example: '2025-09-01T10:00:00Z' },
          location: { type: 'string', example: 'Maribor Airport' },
          weatherForecast: { type: 'string', example: 'Sunny' },
          airportId: { type: 'integer', example: 1 },
          createdBy: { type: 'integer', example: 42 },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      News: {
        type: 'object',
        properties: {
          id: { type: 'string', example: '65fef8b2a32f9a1234567890' },
          title: { type: 'string', example: 'Nova pista odprta' },
          content: { type: 'string', example: 'Letališče je odprlo novo pristajalno stezo.' },
          publishedAt: { type: 'string', format: 'date-time', example: '2025-08-15T12:00:00Z' },
          airportId: { type: 'integer', example: 2 },
          createdBy: { type: 'integer', example: 42 },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      Error: {
        type: 'object',
        properties: {
          message: { type: 'string' },
        },
      },
    },
  },
  paths: {
    '/api/events': {
      get: {
        summary: 'Pridobi vse dogodke',
        tags: ['Events'],
        responses: {
          200: {
            description: 'Seznam dogodkov',
            content: {
              'application/json': {
                schema: { type: 'array', items: { $ref: '#/components/schemas/Event' } },
              },
            },
          },
          500: { description: 'Napaka strežnika', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
        },
      },
      post: {
        summary: 'Ustvari nov dogodek (admin only)',
        tags: ['Events'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['title', 'date'],
                properties: {
                  title: { type: 'string' },
                  description: { type: 'string' },
                  date: { type: 'string', format: 'date-time' },
                  location: { type: 'string' },
                  weatherForecast: { type: 'string' },
                  airportId: { type: 'integer' },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Dogodek ustvarjen', content: { 'application/json': { schema: { $ref: '#/components/schemas/Event' } } } },
          400: { description: 'Nepravilen vnos', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
          401: { description: 'Neavtoriziran' },
          403: { description: 'Prepovedano (ni admin)' },
        },
      },
    },
    '/api/events/{id}': {
      put: {
        summary: 'Posodobi dogodek (admin only)',
        tags: ['Events'],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: { content: { 'application/json': { schema: { $ref: '#/components/schemas/Event' } } } },
        responses: {
          200: { description: 'Dogodek posodobljen', content: { 'application/json': { schema: { $ref: '#/components/schemas/Event' } } } },
          400: { description: 'Napaka validacije' },
          404: { description: 'Dogodek ni najden' },
        },
      },
      delete: {
        summary: 'Izbriši dogodek (admin only)',
        tags: ['Events'],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Dogodek izbrisan' },
          404: { description: 'Dogodek ni najden' },
        },
      },
    },
    '/api/news': {
      get: {
        summary: 'Pridobi vse novice',
        tags: ['News'],
        responses: {
          200: { description: 'Seznam novic', content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/News' } } } } },
          500: { description: 'Napaka strežnika' },
        },
      },
      post: {
        summary: 'Objavi novo novico (admin only)',
        tags: ['News'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['title', 'content'],
                properties: {
                  title: { type: 'string' },
                  content: { type: 'string' },
                  airportId: { type: 'integer' },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Novica ustvarjena', content: { 'application/json': { schema: { $ref: '#/components/schemas/News' } } } },
          400: { description: 'Napaka pri vnosu' },
          401: { description: 'Neavtoriziran' },
          403: { description: 'Prepovedano (ni admin)' },
        },
      },
    },
    '/api/news/{id}': {
      put: {
        summary: 'Posodobi novico (admin only)',
        tags: ['News'],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: { content: { 'application/json': { schema: { $ref: '#/components/schemas/News' } } } },
        responses: {
          200: { description: 'Novica posodobljena', content: { 'application/json': { schema: { $ref: '#/components/schemas/News' } } } },
          400: { description: 'Napaka validacije' },
          404: { description: 'Novica ni najdena' },
        },
      },
      delete: {
        summary: 'Izbriši novico (admin only)',
        tags: ['News'],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Novica izbrisana' },
          404: { description: 'Novica ni najdena' },
        },
      },
    },
  },
};
