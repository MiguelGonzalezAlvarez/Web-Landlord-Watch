import { http, HttpResponse } from 'msw'
import { setupServer } from 'msw/node'

export const apiUrl = 'http://localhost:3000'

export const handlers = [
  http.get(`${apiUrl}/api/properties`, () => {
    return HttpResponse.json({
      type: 'FeatureCollection',
      features: [],
      _meta: { total: 0, returned: 0, page: 1, limit: 100, hasMore: false },
    })
  }),

  http.get(`${apiUrl}/api/reports`, () => {
    return HttpResponse.json([])
  }),

  http.post(`${apiUrl}/api/reports`, async ({ request }) => {
    const body = await request.json() as Record<string, unknown>
    return HttpResponse.json({ id: 'report-1', ...body }, { status: 201 })
  }),

  http.patch(`${apiUrl}/api/reports`, async ({ request }) => {
    const body = await request.json() as Record<string, unknown>
    return HttpResponse.json({ id: body.id, ...body })
  }),

  http.get(`${apiUrl}/api/analysis/funds`, () => {
    return HttpResponse.json({
      total: 0,
      funds: [],
      avgRent: 0,
      avgPurchasePrice: 0,
    })
  }),

  http.post(`${apiUrl}/api/validate/properties`, async ({ request }) => {
    const body = await request.json() as { properties?: unknown }
    return HttpResponse.json({ valid: true, data: body.properties || [] })
  }),

  http.get(`${apiUrl}/api/auth/session`, () => {
    return HttpResponse.json({ user: null })
  }),
]

export const server = setupServer(...handlers)

export function resetMockServer() {
  server.resetHandlers()
}

export function addCustomHandler<T extends object>(path: string, response: T, status = 200) {
  server.use(
    http.get(path, () => HttpResponse.json(response, { status })),
    http.post(path, () => HttpResponse.json(response, { status }))
  )
}

export function mockApiError(path: string, error: string, status = 400) {
  server.use(
    http.get(path, () => HttpResponse.json({ error }, { status })),
    http.post(path, () => HttpResponse.json({ error }, { status }))
  )
}
