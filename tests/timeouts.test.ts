import { describe, expect, it, vi } from 'vitest'
import { ApiError, createApiClient, type UnauthorizedReason } from '../src/index'

const storage = { get: () => 't', set: () => {} }
/** Serveur qui ne répond jamais (coupé seulement par le signal). */
const hanging = ((_: unknown, init?: RequestInit) =>
  new Promise((_, reject) => init?.signal?.addEventListener('abort', () => reject(new DOMException('aborted', 'AbortError'))))) as typeof fetch

describe('délais et session du client', () => {
  it('coupe un appel trop long comme une absence de réseau', async () => {
    const api = createApiClient({ baseUrl: 'http://x/api', storage, fetch: hanging, timeouts: { request: 10, session: 10 } })
    await expect(api.quotes.get(1)).rejects.toMatchObject({ status: 0 })
    await expect(api.auth.me()).rejects.toThrow(/trop de temps/)
  })

  it('coupe aussi une réponse qui commence mais ne finit pas', async () => {
    const partial = (async (_: unknown, init?: RequestInit) => ({
      ok: true,
      status: 200,
      text: () => new Promise((_, reject) => init?.signal?.addEventListener('abort', () => reject(new Error('aborted')))),
    })) as unknown as typeof fetch
    const api = createApiClient({ baseUrl: 'http://x/api', storage, fetch: partial, timeouts: { request: 10 } })
    await expect(api.quotes.get(1)).rejects.toBeInstanceOf(ApiError)
  })

  it('ne coupe pas un téléchargement déjà commencé', async () => {
    const slow = (async () => ({ ok: true, status: 200, headers: new Headers(), blob: () => new Promise((r) => setTimeout(() => r(new Blob(['pdf'])), 40)) })) as unknown as typeof fetch
    const api = createApiClient({ baseUrl: 'http://x/api', storage, fetch: slow, timeouts: { download: 10 } })
    expect((await api.projects.summaryPdf(1)).size).toBe(3)
  })

  it('distingue session expirée et compte désactivé', async () => {
    const reasons: UnauthorizedReason[] = []
    const client = (status: number, message: string) =>
      createApiClient({ baseUrl: 'http://x/api', storage, onUnauthorized: (r) => reasons.push(r), fetch: (async () => new Response(JSON.stringify({ message }), { status })) as typeof fetch })
    await client(401, 'Non connecté').auth.me().catch(() => {})
    await client(403, 'Votre compte est désactivé.').auth.me().catch(() => {})
    await client(500, 'Erreur').auth.me().catch(() => {})
    expect(reasons).toEqual(['expired', 'disabled'])
  })

  it('lit toutes les pages des lectures groupées', async () => {
    const fetch = vi.fn(async (url: RequestInfo | URL) => {
      const page = Number(new URL(String(url)).searchParams.get('page'))
      return new Response(JSON.stringify({ data: [{ id: page, record_id: 7 }], meta: { last_page: 2 } }))
    })
    const api = createApiClient({ baseUrl: 'http://x/api', storage, fetch: fetch as typeof globalThis.fetch })
    expect((await api.comments.all('projects')).map((c) => c.id)).toEqual([1, 2])
  })
})
