import { Hono } from 'hono'
import { swaggerUI } from '@hono/swagger-ui'

const app = new Hono()

app.get('/', (c) => {
  return c.text('Hello Hono!')
})

const openApiDoc = {
  openapi: '3.1.0',
  info: {
    title: 'AIVO API',
    version: '1.0.0',
    description: 'API documentation for AIVO.',
  },
  paths: {
    '/': {
      get: {
        summary: 'Health check',
        responses: {
          '200': {
            description: 'Plain-text greeting from the API',
            content: {
              'text/plain': {
                schema: { type: 'string', example: 'Hello Hono!' },
              },
            },
          },
        },
      },
    },
  },
} as const

app.get('/doc', (c) => c.json(openApiDoc))
app.get('/ui', swaggerUI({ url: '/doc' }))

export default app
