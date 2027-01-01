import { describe, expect, it } from 'vitest'

import app from './index'

type OpenApiDocument = {
  openapi: string
  paths: Record<string, { get?: { responses?: Record<string, unknown> } }>
}

describe('API routes', () => {
  it('serves the root greeting', async () => {
    const res = await app.request('/')
    expect(res.status).toBe(200)
    expect(await res.text()).toBe('Hello Hono!')
  })

  it('serves a valid OpenAPI document', async () => {
    const res = await app.request('/doc')
    expect(res.status).toBe(200)
    const doc = (await res.json()) as OpenApiDocument
    expect(doc.openapi).toBe('3.1.0')
    expect(doc.paths['/']?.get?.responses?.['200']).toBeDefined()
  })

  it('serves Swagger UI HTML', async () => {
    const res = await app.request('/ui')
    expect(res.status).toBe(200)
    expect(res.headers.get('content-type')).toContain('text/html')
    const html = await res.text()
    expect(html).toContain('swagger-ui')
    expect(html).toContain('url: "/doc"')
  })
})
