// docs/openapi.js
module.exports = {
  openapi: '3.0.0',
  info: {
    title: 'License Service API',
    version: '1.0.0',
    description: 'OpenAPI dokumentacija za pilotske licence',
  },
  servers: [
    { url: 'http://localhost:4007', description: 'Local dev server' },
  ],
  components: {
    schemas: {
      License: {
        type: 'object',
        properties: {
          id: { type: 'string', example: '66b123abc789def456001122' },
          userId: { type: 'integer', example: 42 },
          userEmail: { type: 'string', example: 'pilot@example.com' },
          licenseType: { type: 'string', example: 'PPL(A)' },
          issuedAt: { type: 'string', format: 'date-time', example: '2024-03-01T00:00:00Z' },
          validUntil: { type: 'string', format: 'date-time', example: '2026-03-01T00:00:00Z' },
          archived: { type: 'boolean', example: false },
        },
      },
      Error: {
        type: 'object',
        properties: {
          error: { type: 'string' },
        },
      },
    },
  },
  paths: {
    '/api/licenses': {
      get: {
        summary: 'Pridobi moje aktivne licence',
        tags: ['Licenses'],
        responses: {
          200: {
            description: 'Seznam licenc uporabnika',
            content: {
              'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/License' } } },
            },
          },
          500: { description: 'Napaka strežnika' },
        },
      },
      post: {
        summary: 'Ustvari novo licenco za prijavljenega uporabnika',
        tags: ['Licenses'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['licenseType'],
                properties: {
                  licenseType: { type: 'string' },
                  issuedAt: { type: 'string', format: 'date-time' },
                  validUntil: { type: 'string', format: 'date-time' },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Licenca ustvarjena', content: { 'application/json': { schema: { $ref: '#/components/schemas/License' } } } },
          400: { description: 'Neveljaven vnos' },
        },
      },
    },
    '/api/licenses/bulk': {
      post: {
        summary: 'Bulk insert licenc (admin only)',
        tags: ['Licenses'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { type: 'array', items: { $ref: '#/components/schemas/License' } },
            },
          },
        },
        responses: {
          201: { description: 'Bulk insert uspešen' },
          400: { description: 'Napaka pri vnosu' },
          403: { description: 'Prepovedano (ni admin)' },
        },
      },
    },
    '/api/licenses/{id}': {
      get: {
        summary: 'Pridobi eno licenco (lastnik ali admin)',
        tags: ['Licenses'],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Licenca', content: { 'application/json': { schema: { $ref: '#/components/schemas/License' } } } },
          403: { description: 'Forbidden' },
          404: { description: 'Ni najdeno' },
        },
      },
      put: {
        summary: 'Posodobi licenco (lastnik ali admin)',
        tags: ['Licenses'],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: { content: { 'application/json': { schema: { $ref: '#/components/schemas/License' } } } },
        responses: {
          200: { description: 'Licenca posodobljena' },
          400: { description: 'Napaka validacije' },
          403: { description: 'Forbidden' },
          404: { description: 'Ni najdeno' },
        },
      },
      delete: {
        summary: 'Izbriši licenco (lastnik ali admin)',
        tags: ['Licenses'],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          204: { description: 'Licenca izbrisana' },
          403: { description: 'Forbidden' },
          404: { description: 'Ni najdeno' },
        },
      },
    },
    '/api/licenses/{id}/update-type': {
      put: {
        summary: 'Posodobi tip licence (lastnik ali admin)',
        tags: ['Licenses'],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['licenseType'],
                properties: {
                  licenseType: { type: 'string', example: 'CPL(A)' },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Tip licence posodobljen' },
          400: { description: 'Manjka licenseType' },
          403: { description: 'Forbidden' },
          404: { description: 'Ni najdeno' },
        },
      },
    },
    '/api/licenses/archive/{id}': {
      delete: {
        summary: 'Arhiviraj licenco (lastnik ali admin)',
        tags: ['Licenses'],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Licenca arhivirana' },
          403: { description: 'Forbidden' },
          404: { description: 'Ni najdeno' },
        },
      },
    },
  },
};
