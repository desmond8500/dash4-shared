import { describe, expect, it, vi } from 'vitest'
import { ApiError, createApiClient, downloadedFileName, fileNameFromDisposition } from '../src'

function memoryStorage(initial: string | null = null) {
  let token = initial
  return { get: () => token, set: (t: string | null) => void (token = t) }
}

function jsonResponse(status: number, body: unknown) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
}

describe('client API', () => {
  it('enregistre le jeton à la connexion et l\'envoie ensuite', async () => {
    const storage = memoryStorage()
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse(200, { token: 'abc', token_type: 'Bearer', expires_at: '', user: {} }))
      .mockResolvedValueOnce(jsonResponse(200, { data: { id: 1 } }))

    const api = createApiClient({ baseUrl: 'https://api.test/api/', storage, fetch })
    await api.auth.login({ email: 'a@b.c', password: 'x' })
    await api.auth.me()

    expect(storage.get()).toBe('abc')
    expect(fetch.mock.calls[0]?.[0]).toBe('https://api.test/api/v1/auth/login')
    expect(fetch.mock.calls[1]?.[1]?.headers.Authorization).toBe('Bearer abc')
  })

  it('transforme les erreurs de validation en ApiError', async () => {
    const fetch = vi.fn().mockResolvedValue(
      jsonResponse(422, { message: 'Certains champs sont invalides.', errors: { email: ['E-mail déjà utilisé.'] } }),
    )
    const api = createApiClient({ baseUrl: 'https://api.test/api', storage: memoryStorage('t'), fetch })

    const error = await api.users.create({} as never).catch((e) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect(error.status).toBe(422)
    expect(error.fieldError('email')).toBe('E-mail déjà utilisé.')
  })

  it('efface le jeton et prévient l\'application sur une réponse 401', async () => {
    const storage = memoryStorage('expiré')
    const onUnauthorized = vi.fn()
    const fetch = vi.fn().mockResolvedValue(jsonResponse(401, { message: 'Unauthenticated.' }))
    const api = createApiClient({ baseUrl: 'https://api.test/api', storage, fetch, onUnauthorized })

    await expect(api.auth.me()).rejects.toBeInstanceOf(ApiError)
    expect(storage.get()).toBeNull()
    expect(onUnauthorized).toHaveBeenCalledOnce()
  })

  it('ajoute les filtres à l\'URL', async () => {
    const fetch = vi.fn().mockResolvedValue(jsonResponse(200, { data: [], meta: {} }))
    const api = createApiClient({ baseUrl: 'https://api.test/api', storage: memoryStorage('t'), fetch })

    await api.users.list({ search: 'awa', is_active: true, role: undefined, page: 2 })

    expect(fetch.mock.calls[0]?.[0]).toBe('https://api.test/api/v1/users?search=awa&is_active=1&page=2')
  })

  it('signale un serveur injoignable', async () => {
    const fetch = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'))
    const api = createApiClient({ baseUrl: 'https://api.test/api', storage: memoryStorage(), fetch })

    await expect(api.auth.me()).rejects.toMatchObject({ status: 0 })
  })

  it('envoie les créations de clients avec leur client_uuid et renvoie la fiche', async () => {
    const fetch = vi.fn().mockResolvedValue(jsonResponse(201, { data: { id: 7, name: 'Sonatel' } }))
    const api = createApiClient({ baseUrl: 'https://api.test/api', storage: memoryStorage('t'), fetch })

    const client = await api.clients.create({ client_uuid: 'u-1', name: 'Sonatel', phones: [{ number: '77' }] })

    expect(client.id).toBe(7)
    const [url, init] = fetch.mock.calls[0] ?? []
    expect(url).toBe('https://api.test/api/v1/clients')
    expect(init.method).toBe('POST')
    expect(JSON.parse(init.body)).toEqual({ client_uuid: 'u-1', name: 'Sonatel', phones: [{ number: '77' }] })
  })

  it('filtre les contacts par client et supprime une fiche', async () => {
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse(200, { data: [], meta: { server_time: 'x' } }))
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
    const api = createApiClient({ baseUrl: 'https://api.test/api', storage: memoryStorage('t'), fetch })

    await api.contacts.list({ client_id: 3, search: 'diop' })
    await api.contacts.remove(9)

    expect(fetch.mock.calls[0]?.[0]).toBe('https://api.test/api/v1/contacts?client_id=3&search=diop')
    expect(fetch.mock.calls[1]?.[0]).toBe('https://api.test/api/v1/contacts/9')
    expect(fetch.mock.calls[1]?.[1]?.method).toBe('DELETE')
  })

  it('récupère toutes les pages d\'une synchro et garde l\'heure serveur de la première page', async () => {
    const page = (n: number, last: number, time: string) =>
      jsonResponse(200, { data: [{ id: n }], meta: { current_page: n, last_page: last, server_time: time } })
    const fetch = vi.fn().mockResolvedValueOnce(page(1, 2, 'T1')).mockResolvedValueOnce(page(2, 2, 'T2'))
    const api = createApiClient({ baseUrl: 'https://api.test/api', storage: memoryStorage('t'), fetch })

    const result = await api.syncAll((f) => api.clients.list(f), '2026-11-01T00:00:00+00:00')

    expect(result).toEqual({ items: [{ id: 1 }, { id: 2 }], serverTime: 'T1' })
    expect(fetch.mock.calls[0]?.[0]).toBe(
      'https://api.test/api/v1/clients?updated_since=2026-11-01T00%3A00%3A00%2B00%3A00&page=1&per_page=500',
    )
    expect(fetch.mock.calls[1]?.[0]).toContain('page=2')
  })

  it('fait une synchro complète sans date de dernière synchro', async () => {
    const fetch = vi.fn().mockResolvedValue(
      jsonResponse(200, { data: [], meta: { current_page: 1, last_page: 1, server_time: 'T' } }),
    )
    const api = createApiClient({ baseUrl: 'https://api.test/api', storage: memoryStorage('t'), fetch })

    await api.syncAll((f) => api.contacts.list(f), null)

    expect(fetch.mock.calls[0]?.[0]).toBe('https://api.test/api/v1/contacts?page=1&per_page=500')
  })

  it('envoie le logo en multipart, sans Content-Type JSON', async () => {
    const fetch = vi.fn().mockResolvedValue(jsonResponse(200, { data: { id: 7, logo_url: 'https://x/logo.png' } }))
    const api = createApiClient({ baseUrl: 'https://api.test/api', storage: memoryStorage('t'), fetch })

    const client = await api.clients.uploadLogo(7, new Blob(['png'], { type: 'image/png' }), 'logo.png')

    const [url, init] = fetch.mock.calls[0] ?? []
    expect(url).toBe('https://api.test/api/v1/clients/7/logo')
    expect(init.body).toBeInstanceOf(FormData)
    expect((init.body as FormData).get('logo')).toBeInstanceOf(Blob)
    expect(init.headers['Content-Type']).toBeUndefined()
    expect(init.headers.Authorization).toBe('Bearer t')
    expect(client.logo_url).toBe('https://x/logo.png')
  })

  it('note une demande client et filtre la boîte « À traiter »', async () => {
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse(201, { data: { id: 3, body: 'Rappeler M. Diop' } }))
      .mockResolvedValueOnce(jsonResponse(200, { data: [], meta: { server_time: 'T' } }))
      .mockResolvedValueOnce(jsonResponse(200, { data: { open: 4, overdue: 1 } }))
    const api = createApiClient({ baseUrl: 'https://api.test/api', storage: memoryStorage('t'), fetch })

    const created = await api.clientRequests.create({ body: 'Rappeler M. Diop', source: 'phone' })
    await api.clientRequests.list({ open: true, assigned: 'me' })
    const summary = await api.clientRequests.summary()

    expect(created.id).toBe(3)
    expect(fetch.mock.calls[0]?.[0]).toBe('https://api.test/api/v1/client-requests')
    expect(fetch.mock.calls[1]?.[0]).toBe('https://api.test/api/v1/client-requests?open=1&assigned=me')
    expect(summary.open).toBe(4)
  })

  it('lit les notifications et les marque comme lues', async () => {
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse(200, { data: [], meta: { unread_count: 2 } }))
      .mockResolvedValueOnce(jsonResponse(200, { message: 'ok' }))
    const api = createApiClient({ baseUrl: 'https://api.test/api', storage: memoryStorage('t'), fetch })

    const page = await api.notifications.list({ unread: true })
    await api.notifications.read('abc-1')

    expect(page.meta.unread_count).toBe(2)
    expect(fetch.mock.calls[0]?.[0]).toBe('https://api.test/api/v1/notifications?unread=1')
    expect(fetch.mock.calls[1]?.[0]).toBe('https://api.test/api/v1/notifications/abc-1/read')
    expect(fetch.mock.calls[1]?.[1]?.method).toBe('POST')
  })

  it('gère les projets et leurs notes', async () => {
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse(200, { data: [], meta: { server_time: 'T' } }))
      .mockResolvedValueOnce(jsonResponse(201, { data: { id: 4, body: 'Code portail' } }))
    const api = createApiClient({ baseUrl: 'https://api.test/api', storage: memoryStorage('t'), fetch })

    await api.projects.list({ active: true, include: 'notes,links' })
    const note = await api.notes.create('projects', 9, { body: 'Code portail' })

    expect(fetch.mock.calls[0]?.[0]).toBe('https://api.test/api/v1/projects?active=1&include=notes%2Clinks')
    expect(fetch.mock.calls[1]?.[0]).toBe('https://api.test/api/v1/projects/9/notes')
    expect(note.id).toBe(4)
  })

  it('télécharge un document privé avec le jeton', async () => {
    const fetch = vi.fn().mockResolvedValue(new Response('PDF', { status: 200, headers: { 'Content-Type': 'application/pdf' } }))
    const api = createApiClient({ baseUrl: 'https://api.test/api', storage: memoryStorage('t'), fetch })

    const blob = await api.documents.download({ download_path: 'documents/5/download' })

    expect(await blob.text()).toBe('PDF')
    const [url, init] = fetch.mock.calls[0] ?? []
    expect(url).toBe('https://api.test/api/v1/documents/5/download')
    expect(init.headers.Authorization).toBe('Bearer t')
  })

  it('signale un document refusé avec le message de l\'API', async () => {
    const fetch = vi.fn().mockResolvedValue(jsonResponse(403, { message: "Vous n'avez pas le droit de faire cette action." }))
    const api = createApiClient({ baseUrl: 'https://api.test/api', storage: memoryStorage('t'), fetch })

    await expect(api.documents.download({ download_path: 'documents/5/download' })).rejects.toMatchObject({
      status: 403,
      message: "Vous n'avez pas le droit de faire cette action.",
    })
  })

  it('transforme une demande en projet', async () => {
    const fetch = vi.fn().mockResolvedValue(jsonResponse(201, { data: { request: { id: 1 }, project: { id: 2 } } }))
    const api = createApiClient({ baseUrl: 'https://api.test/api', storage: memoryStorage('t'), fetch })

    const result = await api.clientRequests.convert(1, { type: 'project', client_id: 3 })

    expect(result.project?.id).toBe(2)
    expect(fetch.mock.calls[0]?.[0]).toBe('https://api.test/api/v1/client-requests/1/convert')
  })

  it('lit l\'entreprise, la banque et les paramètres', async () => {
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse(200, { data: { name: 'Yonkou SARL' } }))
      .mockResolvedValueOnce(jsonResponse(200, { data: [{ id: 1, bank_name: 'CBAO', is_default: true }] }))
      .mockResolvedValueOnce(jsonResponse(200, { data: { currency: 'XOF', vat_rate: 18 } }))
      .mockResolvedValueOnce(jsonResponse(200, { data: { next: 'DEV-2026-0001' } }))
    const api = createApiClient({ baseUrl: 'https://api.test/api', storage: memoryStorage('t'), fetch })

    expect((await api.company.get()).name).toBe('Yonkou SARL')
    expect((await api.bankAccounts.list())[0]?.bank_name).toBe('CBAO')
    expect((await api.settings.get()).vat_rate).toBe(18)
    expect(await api.settings.numberingPreview('quote', 'DEV-{YYYY}-{####}')).toBe('DEV-2026-0001')
    expect(fetch.mock.calls[3]?.[0]).toBe(
      'https://api.test/api/v1/settings/numbering-preview?type=quote&format=DEV-%7BYYYY%7D-%7B%23%23%23%23%7D',
    )
  })

  it('modifie les lignes d\'un devis et télécharge son PDF', async () => {
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse(200, { data: { id: 3, total: 472000 } }))
      .mockResolvedValueOnce(jsonResponse(200, { data: { id: 3, status: { value: 'sent' } } }))
      .mockResolvedValueOnce(new Response('%PDF-1.7', { status: 200 }))
    const api = createApiClient({ baseUrl: 'https://api.test/api', storage: memoryStorage('t'), fetch })

    const quote = await api.quotes.addLine(8, { designation: 'Caméra', quantity: 4, unit_cost: 50000, coefficient: 1.5 })
    await api.quotes.setStatus(3, 'sent')
    const pdf = await api.quotes.pdf(3)

    expect(quote.total).toBe(472000)
    expect(fetch.mock.calls[0]?.[0]).toBe('https://api.test/api/v1/quote-sections/8/lines')
    expect(JSON.parse(fetch.mock.calls[1]?.[1]?.body)).toEqual({ status: 'sent' })
    expect(fetch.mock.calls[2]?.[0]).toBe('https://api.test/api/v1/quotes/3/pdf')
    expect(await pdf.text()).toBe('%PDF-1.7')
  })

  it('demande le PDF avec ou sans la feuille de suivi', async () => {
    const fetch = vi.fn().mockImplementation(async () => new Response('%PDF-1.7', { status: 200 }))
    const api = createApiClient({ baseUrl: 'https://api.test/api', storage: memoryStorage('t'), fetch })

    await api.quotes.pdf(3, undefined, false)
    await api.quotes.pdf(3, true, true)
    await api.quotes.pdf(3, undefined, false, true)
    await api.invoices.pdf(5, false)
    await api.invoices.pdf(5)
    await api.quotes.pdf(3, undefined, undefined, true, true)
    await api.invoices.pdf(5, false, { proposal: true, withoutTotal: true })

    expect(fetch.mock.calls.map((c) => c[0])).toEqual([
      'https://api.test/api/v1/quotes/3/pdf?tracking=0',
      'https://api.test/api/v1/quotes/3/pdf?neutral=1&tracking=1',
      'https://api.test/api/v1/quotes/3/pdf?tracking=0&proposal=1',
      'https://api.test/api/v1/invoices/5/pdf?tracking=0',
      'https://api.test/api/v1/invoices/5/pdf',
      'https://api.test/api/v1/quotes/3/pdf?proposal=1&without_total=1',
      'https://api.test/api/v1/invoices/5/pdf?tracking=0&proposal=1&without_total=1',
    ])
  })

  it('ajoute et retire des devis d\'un devis groupé', async () => {
    const fetch = vi.fn().mockImplementation(async () => jsonResponse(200, { data: { id: 9, kind: { value: 'grouped' }, grouped_quotes: [] } }))
    const api = createApiClient({ baseUrl: 'https://api.test/api', storage: memoryStorage('t'), fetch })

    await api.quotes.addGrouped(9, [3, 4])
    await api.quotes.removeGrouped(9, 3)
    await api.quotes.list({ groupable_for: 9 })

    expect(fetch.mock.calls[0]?.[0]).toBe('https://api.test/api/v1/quotes/9/grouped-quotes')
    expect(JSON.parse(fetch.mock.calls[0]?.[1]?.body)).toEqual({ quote_ids: [3, 4] })
    expect(fetch.mock.calls[1]?.[0]).toBe('https://api.test/api/v1/quotes/9/grouped-quotes/3')
    expect(fetch.mock.calls[1]?.[1]?.method).toBe('DELETE')
    expect(fetch.mock.calls[2]?.[0]).toBe('https://api.test/api/v1/quotes?groupable_for=9')
  })

  it('ajoute une dépense avec justificatif en multipart', async () => {
    const fetch = vi.fn().mockResolvedValue(jsonResponse(200, { data: { id: 3, expenses_total: 95000 } }))
    const api = createApiClient({ baseUrl: 'https://api.test/api', storage: memoryStorage('t'), fetch })

    await api.quotes.addExpense(3, { label: 'Achat caméras', amount: 95000, is_paid: true }, new Blob(['pdf']), 'facture.pdf')

    const [url, init] = fetch.mock.calls[0] ?? []
    expect(url).toBe('https://api.test/api/v1/quotes/3/expenses')
    const form = init.body as FormData
    expect(form.get('label')).toBe('Achat caméras')
    expect(form.get('amount')).toBe('95000')
    expect(form.get('is_paid')).toBe('1')
    expect(form.get('file')).toBeInstanceOf(Blob)
  })

  it('envoie le devis par e-mail et insère un modèle', async () => {
    // Une réponse neuve à chaque appel (le corps d'une réponse ne se lit qu'une fois)
    const fetch = vi.fn().mockImplementation(async () => jsonResponse(200, { data: { id: 3 } }))
    const api = createApiClient({ baseUrl: 'https://api.test/api', storage: memoryStorage('t'), fetch })

    await api.quotes.send(3, { to: ['client@example.sn'], subject: 'Devis', message: 'Bonjour', attach_proposal: true })
    await api.quotes.insertTemplate(3, 12)

    expect(fetch.mock.calls[0]?.[0]).toBe('https://api.test/api/v1/quotes/3/send')
    expect(JSON.parse(fetch.mock.calls[0]?.[1]?.body).attach_proposal).toBe(true)
    expect(JSON.parse(fetch.mock.calls[1]?.[1]?.body)).toEqual({ template_id: 12 })
  })

  it('met à jour les coûts d\'un modèle depuis les articles liés', async () => {
    const fetch = vi.fn().mockResolvedValue(jsonResponse(200, { data: { id: 12, lines: [] }, updated: 2, skipped: 1, message: '2 ligne(s) mise(s) à jour depuis le stock.' }))
    const api = createApiClient({ baseUrl: 'https://api.test/api', storage: memoryStorage('t'), fetch })

    const r = await api.quoteTemplates.refreshFromArticles(12)

    expect(fetch.mock.calls[0]?.[0]).toBe('https://api.test/api/v1/quote-templates/12/refresh-from-articles')
    expect(fetch.mock.calls[0]?.[1]?.method).toBe('POST')
    expect(r).toMatchObject({ template: { id: 12 }, updated: 2, skipped: 1 })
  })

  it('cherche un article par code-barres, le déplace et réceptionne un achat', async () => {
    const fetch = vi
      .fn()
      .mockImplementationOnce(async () => jsonResponse(200, { data: [], meta: { server_time: 'x' } }))
      .mockImplementation(async () => jsonResponse(200, { data: { id: 5 } }))
    const api = createApiClient({ baseUrl: 'https://api.test/api', storage: memoryStorage('t'), fetch })

    expect(await api.articles.findByBarcode('6941264012345')).toBeNull()
    await api.articles.move(5, { type: 'out', quantity: 2, project_id: 3 })
    await api.articles.list({ low: true, active: 'all' })
    await api.articles.duplicate(5)
    await api.purchases.receive(9, { lines: [{ id: 1, quantity: 4 }] })

    expect(fetch.mock.calls[0]?.[0]).toContain('barcode=6941264012345')
    expect(fetch.mock.calls[1]?.[0]).toBe('https://api.test/api/v1/articles/5/movements')
    expect(fetch.mock.calls[2]?.[0]).toContain('low=1')
    expect(fetch.mock.calls[3]?.[0]).toBe('https://api.test/api/v1/articles/5/duplicate')
    expect(fetch.mock.calls[2]?.[0]).toContain('active=all')
    expect(JSON.parse(fetch.mock.calls[4]?.[1]?.body)).toEqual({ lines: [{ id: 1, quantity: 4 }] })
  })

  it('transforme un e-mail en demande et lie la demande à un bordereau', async () => {
    const fetch = vi.fn().mockImplementation(async () => jsonResponse(200, { data: { id: 3 } }))
    const api = createApiClient({ baseUrl: 'https://api.test/api', storage: memoryStorage('t'), fetch })

    await api.inbox.convert(9, { client_id: 4 })
    await api.clientRequestLinks.candidates('delivery_note', 'BL-2026')
    await api.clientRequestLinks.add(3, 'delivery_note', 7)

    expect(fetch.mock.calls[0]?.[0]).toBe('https://api.test/api/v1/inbound-emails/9/convert')
    expect(fetch.mock.calls[1]?.[0]).toBe('https://api.test/api/v1/client-request-link-candidates?type=delivery_note&search=BL-2026')
    expect(JSON.parse(fetch.mock.calls[2]?.[1]?.body)).toEqual({ type: 'delivery_note', id: 7 })
  })

  it('cherche les tâches de la semaine et coche une sous-tâche', async () => {
    const fetch = vi.fn().mockImplementation(async () => jsonResponse(200, { data: { id: 1 } }))
    const api = createApiClient({ baseUrl: 'https://api.test/api', storage: memoryStorage('t'), fetch })

    await api.tasks.list({ from: '2026-11-23', to: '2026-11-29', assigned_to: 'me', open: true, unscheduled: false })
    await api.tasks.updateSubtask(7, { is_done: true })

    expect(fetch.mock.calls[0]?.[0]).toBe('https://api.test/api/v1/tasks?from=2026-11-23&to=2026-11-29&assigned_to=me&open=1')
    expect(fetch.mock.calls[1]?.[0]).toBe('https://api.test/api/v1/subtasks/7')
  })

  it('envoie une dépense avec son justificatif en multipart, et le refus avec son motif', async () => {
    const fetch = vi.fn().mockImplementation(async () => jsonResponse(200, { data: { id: 2 } }))
    const api = createApiClient({ baseUrl: 'https://api.test/api', storage: memoryStorage('t'), fetch })

    await api.expenses.create({ label: 'Taxi', amount: 5000, spent_at: '2026-11-18', advanced: true }, new Blob(['x']), 'recu.jpg')
    await api.expenses.reject(2, 'Doublon')
    await api.accounting.summary({ from: '2026-01-01', project_id: 4 })

    const form = fetch.mock.calls[0]?.[1]?.body as FormData
    expect(form.get('advanced')).toBe('1')
    expect(form.get('file')).toBeInstanceOf(Blob)
    expect(JSON.parse(fetch.mock.calls[1]?.[1]?.body)).toEqual({ reason: 'Doublon' })
    expect(fetch.mock.calls[2]?.[0]).toBe('https://api.test/api/v1/accounting/summary?from=2026-01-01&project_id=4')
  })

  it('crée, émet et encaisse une facture', async () => {
    const fetch = vi.fn().mockImplementation(async () => jsonResponse(200, { data: { id: 8 } }))
    const api = createApiClient({ baseUrl: 'https://api.test/api', storage: memoryStorage('t'), fetch })

    await api.invoices.create({ quote_id: 3, scope: 'equipment', percent: 40, title: 'Acompte matériel' })
    await api.invoices.issue(8)
    await api.invoices.addPayment(8, { amount: 50000, method: 'wave' })
    await api.invoices.list({ overdue: true, unpaid: false, client_id: 2 })

    expect(JSON.parse(fetch.mock.calls[0]?.[1]?.body)).toEqual({ quote_id: 3, scope: 'equipment', percent: 40, title: 'Acompte matériel' })
    expect(fetch.mock.calls[1]?.[0]).toBe('https://api.test/api/v1/invoices/8/issue')
    expect(fetch.mock.calls[2]?.[0]).toBe('https://api.test/api/v1/invoices/8/payments')
    expect(fetch.mock.calls[3]?.[0]).toContain('overdue=1')
    expect(fetch.mock.calls[3]?.[0]).not.toContain('unpaid')
  })

  it('télécharge le quantitatif d\'un devis, entier ou par section', async () => {
    const fetch = vi.fn().mockImplementation(async () => new Response('x', { status: 200 }))
    const api = createApiClient({ baseUrl: 'https://api.test/api', storage: memoryStorage('t'), fetch })

    await api.quotes.quantities(7)
    await api.quotes.quantities(7, { format: 'csv', sectionId: 12 })
    await api.quotes.quantities(7, { neutral: true })

    expect(fetch.mock.calls.map((c) => c[0])).toEqual([
      'https://api.test/api/v1/quotes/7/quantities',
      'https://api.test/api/v1/quotes/7/quantities?format=csv&section_id=12',
      'https://api.test/api/v1/quotes/7/quantities?neutral=1',
    ])
  })

  it('envoie la proposition technique seule et choisit les lignes du quantitatif', async () => {
    const fetch = vi.fn().mockImplementation(async () => jsonResponse(200, { data: { id: 7 } }))
    const api = createApiClient({ baseUrl: 'https://api.test/api', storage: memoryStorage('t'), fetch })

    await api.quotes.emailDraft(7)
    await api.quotes.emailDraft(7, 'proposal')
    await api.quotes.send(7, { document: 'proposal', to: ['a@b.sn'], subject: 'X', message: 'Y' })
    await api.quotes.setQuantitiesLines(7, [3, 4])

    expect(fetch.mock.calls[0]?.[0]).toBe('https://api.test/api/v1/quotes/7/email-draft')
    expect(fetch.mock.calls[1]?.[0]).toBe('https://api.test/api/v1/quotes/7/email-draft?document=proposal')
    expect(JSON.parse(fetch.mock.calls[2]?.[1]?.body).document).toBe('proposal')
    expect(fetch.mock.calls[3]?.[0]).toBe('https://api.test/api/v1/quotes/7/quantities/lines')
    expect(JSON.parse(fetch.mock.calls[3]?.[1]?.body)).toEqual({ hidden: [3, 4] })
  })

  it('lit le nom des fichiers téléchargés (accents compris)', async () => {
    expect(fileNameFromDisposition(`attachment; filename="Hotel Teranga - Alarme - DEV-2026-0001.pdf"; filename*=utf-8''H%C3%B4tel%20Teranga%20-%20Alarme%20-%20DEV-2026-0001.pdf`))
      .toBe('Hôtel Teranga - Alarme - DEV-2026-0001.pdf')
    expect(fileNameFromDisposition('inline; filename="Proposition technique - A - B.pdf"')).toBe('Proposition technique - A - B.pdf')
    expect(fileNameFromDisposition('attachment; filename=DEV-1.pdf')).toBe('DEV-1.pdf')
    expect(fileNameFromDisposition(null)).toBeNull()

    const fetch = vi.fn().mockResolvedValue(
      new Response('%PDF', { status: 200, headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': `inline; filename="a.pdf"; filename*=utf-8''Devis%20%C3%A9t%C3%A9.pdf` } }),
    )
    const api = createApiClient({ baseUrl: 'https://api.test/api', storage: memoryStorage('t'), fetch })
    const file = await api.quotes.pdf(1)
    expect(downloadedFileName(file, 'secours.pdf')).toBe('Devis été.pdf')
    expect(downloadedFileName(new Blob(['x']), 'secours.pdf')).toBe('secours.pdf')
  })

  it('duplique une section dans le même devis ou dans d\'autres devis', async () => {
    const fetch = vi.fn().mockImplementation(async () =>
      jsonResponse(200, { data: { id: 1 }, meta: { copied_to: [{ quote_id: 2, number: 'DEV-2', title: 'Vidéo', section_id: 9 }] } }),
    )
    const api = createApiClient({ baseUrl: 'https://api.test/api', storage: memoryStorage('t'), fetch })

    await api.quotes.duplicateSection(5)
    const result = await api.quotes.duplicateSection(5, [2, 3])

    expect(fetch.mock.calls[0]?.[0]).toBe('https://api.test/api/v1/quote-sections/5/duplicate')
    expect(JSON.parse(fetch.mock.calls[0]?.[1]?.body)).toEqual({})
    expect(JSON.parse(fetch.mock.calls[1]?.[1]?.body)).toEqual({ quote_ids: [2, 3] })
    expect(result.copiedTo[0]?.number).toBe('DEV-2')
    expect(result.quote.id).toBe(1)
  })

  it('affecte des techniciens à un chantier et liste « mes chantiers »', async () => {
    const fetch = vi.fn().mockImplementation(async () => jsonResponse(200, { data: [] }))
    const api = createApiClient({ baseUrl: 'https://api.test/api', storage: memoryStorage('t'), fetch })

    await api.sites.projects()
    await api.sites.technicians(4)
    await api.sites.setTechnicians(4, [7, 8])

    expect(fetch.mock.calls.map((c) => `${c[1]?.method} ${c[0]}`)).toEqual([
      'GET https://api.test/api/v1/site-projects',
      'GET https://api.test/api/v1/projects/4/technicians',
      'PUT https://api.test/api/v1/projects/4/technicians',
    ])
    expect(JSON.parse(fetch.mock.calls[2]?.[1]?.body)).toEqual({ user_ids: [7, 8] })
  })

  it('lie des contacts à un projet ou à un devis', async () => {
    const fetch = vi.fn().mockImplementation(async () => jsonResponse(200, { data: { id: 4 } }))
    const api = createApiClient({ baseUrl: 'https://api.test/api', storage: memoryStorage('t'), fetch })

    await api.recordContacts.list('projects', 3)
    await api.recordContacts.add('quotes', 7, 12)
    await api.recordContacts.add('quotes', 7, 12, 'Architecte')
    await api.recordContacts.setRole(4, null)
    await api.recordContacts.order('projects', 3, [5, 4])
    await api.recordContacts.remove(4)

    expect(fetch.mock.calls.map((c) => `${c[1]?.method} ${c[0]}`)).toEqual([
      'GET https://api.test/api/v1/projects/3/contacts',
      'POST https://api.test/api/v1/quotes/7/contacts',
      'POST https://api.test/api/v1/quotes/7/contacts',
      'PATCH https://api.test/api/v1/record-contacts/4',
      'POST https://api.test/api/v1/projects/3/contacts/order',
      'DELETE https://api.test/api/v1/record-contacts/4',
    ])
    expect(JSON.parse(fetch.mock.calls[1]?.[1]?.body)).toEqual({ contact_id: 12 })
    expect(JSON.parse(fetch.mock.calls[2]?.[1]?.body)).toEqual({ contact_id: 12, role: 'Architecte' })
    expect(JSON.parse(fetch.mock.calls[3]?.[1]?.body)).toEqual({ role: null })
  })

  it('gère les signatures d\'e-mail', async () => {
    const fetch = vi
      .fn()
      .mockImplementationOnce(async () => jsonResponse(200, { data: [], meta: { variables: [], default_id: null, can_manage_shared: false } }))
      .mockImplementationOnce(async () => jsonResponse(201, { data: { id: 4, preview: 'Moussa' } }))
    const api = createApiClient({ baseUrl: 'https://api.test/api', storage: memoryStorage('t'), fetch })

    expect((await api.emailSignatures.list()).meta.default_id).toBeNull()
    expect((await api.emailSignatures.create({ name: 'Courte', body: '{prenom}', is_default: true })).id).toBe(4)
    expect(fetch.mock.calls[1]?.[0]).toBe('https://api.test/api/v1/email-signatures')
  })
})

describe('espace technicien', () => {
  it('envoie les filtres des informations temporaires et la décision d\'une demande', async () => {
    const fetch = vi.fn().mockImplementation(async () => jsonResponse(200, { data: { id: 3 } }))
    const api = createApiClient({ baseUrl: 'https://api.test/api', storage: memoryStorage('t'), fetch })

    await api.techShares.list({ received: true, status: 'active' })
    await api.techShares.markRead(3)
    await api.accessRequests.decide(5, { decision: 'approved', share: { content: 'Code 12', expires_at: '2026-11-20T18:00:00+00:00' } })
    await api.journals.send(7, { to: ['a@b.sn'], subject: 'Rapport', message: 'Bonjour' })

    expect(fetch.mock.calls[0]?.[0]).toBe('https://api.test/api/v1/tech-shares?status=active&received=1')
    expect(fetch.mock.calls[1]?.[0]).toBe('https://api.test/api/v1/tech-shares/3/read')
    expect(fetch.mock.calls[2]?.[0]).toBe('https://api.test/api/v1/tech-access-requests/5/decide')
    expect(JSON.parse(fetch.mock.calls[2]?.[1]?.body).share.content).toBe('Code 12')
    expect(fetch.mock.calls[3]?.[0]).toBe('https://api.test/api/v1/journals/7/send')
  })
})

describe('imprimantes et scans', () => {
  it('imprime un fichier généré ou un document, envoie des scans et les rattache à une fiche', async () => {
    const fetch = vi.fn().mockImplementation(async () => jsonResponse(201, { data: { id: 3 } }))
    const api = createApiClient({ baseUrl: 'https://api.test/api', storage: memoryStorage('t'), fetch })

    await api.printers.print(2, { file: new Blob(['%PDF']), filename: 'Devis.pdf' }, { copies: 2 })
    await api.printers.print(2, { documentId: 8 })
    await api.scans.upload([{ file: new Blob(['a']), filename: 'a.pdf' }, { file: new Blob(['b']), filename: 'b.jpg' }], 4)
    await api.scans.attach(5, { type: 'journals', id: 12 })
    await api.scans.list({ status: 'new', search: 'PV' })

    expect(fetch.mock.calls[0]?.[0]).toBe('https://api.test/api/v1/printers/2/print')
    const first = fetch.mock.calls[0]?.[1]?.body as FormData
    expect((first.get('file') as File).name).toBe('Devis.pdf')
    expect(first.get('copies')).toBe('2')
    expect((fetch.mock.calls[1]?.[1]?.body as FormData).get('document_id')).toBe('8')
    const upload = fetch.mock.calls[2]?.[1]?.body as FormData
    expect(upload.getAll('files[]')).toHaveLength(2)
    expect(upload.get('printer_id')).toBe('4')
    expect(fetch.mock.calls[3]?.[0]).toBe('https://api.test/api/v1/scans/5/attach')
    expect(JSON.parse(fetch.mock.calls[3]?.[1]?.body)).toEqual({ type: 'journals', id: 12 })
    expect(fetch.mock.calls[4]?.[0]).toBe('https://api.test/api/v1/scans?status=new&search=PV')
  })
})

describe('badges', () => {
  it('affecte un modèle, change les états en lot, importe des personnes et demande le PDF', async () => {
    const fetch = vi.fn().mockImplementation(async () => jsonResponse(200, { data: [], skipped: [] }))
    const api = createApiClient({ baseUrl: 'https://api.test/api', storage: memoryStorage('t'), fetch })

    await api.badges.assign(3, { holder_ids: [1, 2], valid_until: '2027-06-30' })
    await api.badges.setStatus([5, 6], 'given', 'Remis à l’accueil')
    await api.badges.all({ template_id: 3, status: 'active' })
    await api.badgeHolders.import({ rows: [{ lastname: 'Diop' }], on_duplicate: 'update', template_id: 3 })
    await api.badgeHolders.list({ without_template_id: 3, search: 'Di' })
    await api.badgeHolders.merge(7, 9)

    expect(fetch.mock.calls[0]?.[0]).toBe('https://api.test/api/v1/badge-templates/3/assign')
    expect(JSON.parse(fetch.mock.calls[0]?.[1]?.body)).toEqual({ holder_ids: [1, 2], valid_until: '2027-06-30' })
    expect(JSON.parse(fetch.mock.calls[1]?.[1]?.body)).toEqual({ ids: [5, 6], status: 'given', note: 'Remis à l’accueil' })
    expect(fetch.mock.calls[2]?.[0]).toBe('https://api.test/api/v1/badges?template_id=3&status=active')
    expect(fetch.mock.calls[3]?.[0]).toBe('https://api.test/api/v1/badge-holders/import')
    expect(fetch.mock.calls[4]?.[0]).toBe('https://api.test/api/v1/badge-holders?without_template_id=3&search=Di')
    expect(fetch.mock.calls[5]?.[0]).toBe('https://api.test/api/v1/badge-holders/7/merge')
    expect(JSON.parse(fetch.mock.calls[5]?.[1]?.body)).toEqual({ from_id: 9 })
  })
})

describe('stagiaires', () => {
  it('liste par année et état, ajoute une activité et demande l’attestation', async () => {
    const fetch = vi.fn().mockImplementation(async () => jsonResponse(200, { data: { id: 1 } }))
    const api = createApiClient({ baseUrl: 'https://api.test/api', storage: memoryStorage('t'), fetch })

    await api.interns.list({ year: 2026, status: 'current' })
    await api.interns.addActivity(4, { date: '2026-01-10', title: 'Formation' })
    await api.interns.pdf(4, 'certificate')

    expect(fetch.mock.calls[0]?.[0]).toBe('https://api.test/api/v1/interns?year=2026&status=current')
    expect(fetch.mock.calls[1]?.[0]).toBe('https://api.test/api/v1/interns/4/activities')
    expect(JSON.parse(fetch.mock.calls[1]?.[1]?.body)).toEqual({ date: '2026-01-10', title: 'Formation' })
    expect(fetch.mock.calls[2]?.[0]).toBe('https://api.test/api/v1/interns/4/pdf?type=certificate')
  })

  it("charge la grille d'évaluation et demande la fiche ESP", async () => {
    const fetch = vi.fn().mockImplementation(async () => jsonResponse(200, { data: [{ key: 'work', label: 'Travail', criteria: [] }] }))
    const api = createApiClient({ baseUrl: 'https://api.test/api', storage: memoryStorage('t'), fetch })

    expect((await api.interns.evaluationGrid())[0]?.key).toBe('work')
    await api.interns.pdf(4, 'evaluation')

    expect(fetch.mock.calls[0]?.[0]).toBe('https://api.test/api/v1/interns/evaluation-grid')
    expect(fetch.mock.calls[1]?.[0]).toBe('https://api.test/api/v1/interns/4/pdf?type=evaluation')
  })
})

describe('commande depuis un devis', () => {
  it('lit les quantités commandées et ajoute des lignes à un achat', async () => {
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse(200, { data: { ordered: { '7': 2 }, purchases: [] } }))
      .mockResolvedValueOnce(jsonResponse(201, { data: { id: 9, number: 'BC-2026-0009' } }))
    const api = createApiClient({ baseUrl: 'https://api.test/api', storage: memoryStorage('t'), fetch })

    expect((await api.quotes.purchases(3)).ordered['7']).toBe(2)
    const purchase = await api.quotes.toPurchase(3, { provider_id: 4, lines: [{ quote_line_id: 7, quantity: 1 }] })

    expect(purchase.id).toBe(9)
    expect(fetch.mock.calls[0]?.[0]).toBe('https://api.test/api/v1/quotes/3/purchases')
    expect(fetch.mock.calls[1]?.[1]?.method).toBe('POST')
    expect(JSON.parse(fetch.mock.calls[1]?.[1]?.body)).toEqual({ provider_id: 4, lines: [{ quote_line_id: 7, quantity: 1 }] })
  })

  it('répartit la commande par fournisseur', async () => {
    const fetch = vi.fn().mockResolvedValue(jsonResponse(201, { data: [{ id: 1 }, { id: 2 }], meta: { created: 2 } }))
    const api = createApiClient({ baseUrl: 'https://api.test/api', storage: memoryStorage('t'), fetch })

    const { purchases, created } = await api.quotes.toPurchases(3, [{ quote_line_id: 7, quantity: 1 }])

    expect(purchases).toHaveLength(2)
    expect(created).toBe(2)
    expect(JSON.parse(fetch.mock.calls[0]?.[1]?.body)).toEqual({ lines: [{ quote_line_id: 7, quantity: 1 }] })
  })
})

describe('achats', () => {
  it('fusionne des brouillons dans un achat', async () => {
    const fetch = vi.fn().mockResolvedValue(jsonResponse(200, { data: { id: 5 } }))
    const api = createApiClient({ baseUrl: 'https://api.test/api', storage: memoryStorage('t'), fetch })

    expect((await api.purchases.merge(5, [6, 7])).id).toBe(5)
    expect(fetch.mock.calls[0]?.[0]).toBe('https://api.test/api/v1/purchases/5/merge')
    expect(JSON.parse(fetch.mock.calls[0]?.[1]?.body)).toEqual({ ids: [6, 7] })
  })

  it('demande les prix, envoie au fournisseur et enregistre un paiement', async () => {
    const fetch = vi.fn().mockImplementation(async () => jsonResponse(200, { data: { id: 5 } }))
    const api = createApiClient({ baseUrl: 'https://api.test/api', storage: memoryStorage('t'), fetch })

    await api.purchases.priceRequest(5)
    await api.purchases.emailDraft(5, 'price_request')
    await api.purchases.send(5, { document: 'purchase_order', to: ['a@b.sn'], subject: 'BC', message: 'Bonjour' })
    await api.purchases.addPayment(5, { amount: 1000, method: 'wave' })
    await api.purchases.removePayment(8)
    await api.purchases.list({ unpaid: true, payment_status: 'unpaid,partial' })

    expect(fetch.mock.calls[0]?.[0]).toBe('https://api.test/api/v1/purchases/5/price-request')
    expect(fetch.mock.calls[1]?.[0]).toBe('https://api.test/api/v1/purchases/5/email-draft?document=price_request')
    expect(JSON.parse(fetch.mock.calls[2]?.[1]?.body)).toMatchObject({ document: 'purchase_order' })
    expect(fetch.mock.calls[3]?.[0]).toBe('https://api.test/api/v1/purchases/5/payments')
    expect(fetch.mock.calls[4]?.[0]).toBe('https://api.test/api/v1/purchase-payments/8')
    expect(fetch.mock.calls[4]?.[1]?.method).toBe('DELETE')
    expect(fetch.mock.calls[5]?.[0]).toContain('unpaid=1')
    expect(fetch.mock.calls[5]?.[0]).toContain('payment_status=unpaid%2Cpartial')
  })
})

describe('articles du stock', () => {
  it('trie par date d\'ajout et filtre les articles sans photo', async () => {
    const fetch = vi.fn().mockResolvedValue(jsonResponse(200, { data: [], meta: { server_time: 'x' } }))
    const api = createApiClient({ baseUrl: 'https://api.test/api', storage: memoryStorage('t'), fetch })

    await api.articles.list({ sort: 'recent', without_image: true })

    expect(fetch.mock.calls[0]?.[0]).toContain('sort=recent')
    expect(fetch.mock.calls[0]?.[0]).toContain('without_image=1')
  })
})

describe("stock d'occasion", () => {
  it("envoie l'état d'un mouvement et filtre le journal par état", async () => {
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse(201, { data: { id: 3, quantity: 4, used_quantity: 2 } }))
      .mockResolvedValueOnce(jsonResponse(200, { data: [], meta: {} }))
    const api = createApiClient({ baseUrl: 'https://api.test/api', storage: memoryStorage('t'), fetch })

    const article = await api.articles.move(3, { type: 'in', quantity: 2, condition: 'used' })
    await api.articles.movements({ article_id: 3, condition: 'used' })

    expect(article.used_quantity).toBe(2)
    expect(JSON.parse(fetch.mock.calls[0]?.[1]?.body)).toEqual({ type: 'in', quantity: 2, condition: 'used' })
    expect(fetch.mock.calls[1]?.[0]).toContain('condition=used')
  })

  it("télécharge l'image d'un article pour la retoucher", async () => {
    const fetch = vi.fn().mockResolvedValue(new Response('PNG', { status: 200, headers: { 'Content-Type': 'image/png' } }))
    const api = createApiClient({ baseUrl: 'https://api.test/api', storage: memoryStorage('t'), fetch })

    const blob = await api.articles.image(42)

    expect(fetch.mock.calls[0]?.[0]).toBe('https://api.test/api/v1/articles/42/image')
    expect(fetch.mock.calls[0]?.[1]?.method).toBe('GET')
    expect(blob.type).toBe('image/png')
    expect(await blob.text()).toBe('PNG')
  })

  it('envoie et retire la photo principale d\'un projet', async () => {
    const fetch = vi.fn().mockImplementation(async () => jsonResponse(200, { data: { id: 3, photo_url: 'https://api.test/storage/projects/photos/a.jpg' } }))
    const api = createApiClient({ baseUrl: 'https://api.test/api', storage: memoryStorage('t'), fetch })

    const project = await api.photos.upload('projects', 3, new Blob(['x'], { type: 'image/jpeg' }), 'chantier.jpg')
    expect(project.photo_url).toContain('projects/photos')
    expect(fetch.mock.calls[0]?.[0]).toBe('https://api.test/api/v1/projects/3/photo')
    expect(fetch.mock.calls[0]?.[1]?.method).toBe('POST')
    expect((fetch.mock.calls[0]?.[1]?.body as FormData).get('photo')).toBeInstanceOf(Blob)

    await api.photos.remove('projects', 3)
    expect(fetch.mock.calls[1]?.[1]?.method).toBe('DELETE')
  })

  it('demande le synoptique, anonyme ou non', async () => {
    const fetch = vi.fn().mockImplementation(async () => new Response('PDF', { status: 200, headers: { 'Content-Type': 'application/pdf' } }))
    const api = createApiClient({ baseUrl: 'https://api.test/api', storage: memoryStorage('t'), fetch })
    await api.synoptic(4, { buildingId: 2, equipment: true, anonymous: true })
    await api.synoptic(4)
    expect(fetch.mock.calls[0]?.[0]).toBe('https://api.test/api/v1/projects/4/synoptic?building_id=2&equipment=1&anonymous=1')
    expect(fetch.mock.calls[1]?.[0]).toBe('https://api.test/api/v1/projects/4/synoptic')
  })

  it('demande le quantitatif de chantier en PDF', async () => {
    const fetch = vi.fn().mockImplementation(async () => new Response('PDF', { status: 200, headers: { 'Content-Type': 'application/pdf' } }))
    const api = createApiClient({ baseUrl: 'https://api.test/api', storage: memoryStorage('t'), fetch })
    await api.quantities.pdf(7)
    await api.quantities.pdf(7, 'levels')
    expect(fetch.mock.calls[0]?.[0]).toBe('https://api.test/api/v1/quantities/7/pdf?mode=both')
    expect(fetch.mock.calls[1]?.[0]).toBe('https://api.test/api/v1/quantities/7/pdf?mode=levels')
  })

  it('demande les systèmes du chantier en PDF', async () => {
    const fetch = vi.fn().mockImplementation(async () => new Response('PDF', { status: 200, headers: { 'Content-Type': 'application/pdf' } }))
    const api = createApiClient({ baseUrl: 'https://api.test/api', storage: memoryStorage('t'), fetch })
    await api.systemsPdf(4)
    await api.systemsPdf(4, { mode: 'levels', systemId: 9 })
    expect(fetch.mock.calls[0]?.[0]).toBe('https://api.test/api/v1/projects/4/systems-pdf?mode=both')
    expect(fetch.mock.calls[1]?.[0]).toBe('https://api.test/api/v1/projects/4/systems-pdf?mode=levels&system_id=9')
  })

  it('envoie un devis avec des documents (JSON) ou des fichiers (multipart)', async () => {
    const fetch = vi.fn().mockImplementation(async () => jsonResponse(200, { data: { id: 3 } }))
    const api = createApiClient({ baseUrl: 'https://api.test/api', storage: memoryStorage('t'), fetch })
    const mail = { to: ['a@b.sn', 'c@d.sn'], cc: [], subject: 'Devis', message: 'Bonjour', signature_id: null, attach_proposal: true, document_ids: [5, 8] }

    await api.quotes.send(3, { ...mail, files: [], keep_files: true })
    expect(JSON.parse(fetch.mock.calls[0]?.[1].body)).toEqual(mail)

    await api.quotes.send(3, { ...mail, files: [{ file: new Blob(['x']), filename: 'plan.dwg' }], keep_files: true })
    const form = fetch.mock.calls[1]?.[1].body as FormData
    expect(form.getAll('to[]')).toEqual(['a@b.sn', 'c@d.sn'])
    expect(form.getAll('document_ids[]')).toEqual(['5', '8'])
    expect([form.get('attach_proposal'), form.get('keep_files'), form.get('signature_id')]).toEqual(['1', '1', ''])
    expect((form.get('files[]') as File).name).toBe('plan.dwg')

    // Même envoi pour les factures, relances, rapports et achats
    const other = { to: ['a@b.sn'], subject: 'X', message: 'Y', files: [{ file: new Blob(['x']), filename: 'a.pdf' }] }
    await api.invoices.send(4, other)
    await api.invoices.remind(4, other)
    await api.journals.send(5, other)
    await api.purchases.send(6, { ...other, document: 'price_request' })
    expect(fetch.mock.calls.slice(2).map((c) => String(c[0]).replace('https://api.test/api/v1/', ''))).toEqual(['invoices/4/send', 'invoices/4/remind', 'journals/5/send', 'purchases/6/send'])
    expect((fetch.mock.calls[5]?.[1].body as FormData).get('document')).toBe('price_request')
  })

  it('propose les devis à regrouper et crée la facture groupée', async () => {
    const fetch = vi.fn().mockImplementation(async () => jsonResponse(200, { data: [] }))
    const api = createApiClient({ baseUrl: 'https://api.test/api', storage: memoryStorage('t'), fetch })
    await api.invoices.groupableQuotes(4)
    await api.invoices.create({ quote_ids: [1, 2], title: 'Décembre' })
    expect(fetch.mock.calls[0]?.[0]).toBe('https://api.test/api/v1/invoices/groupable-quotes?client_id=4')
    expect(JSON.parse(fetch.mock.calls[1]?.[1].body)).toEqual({ quote_ids: [1, 2], title: 'Décembre' })
  })

  it('gère les relevés de factures', async () => {
    const fetch = vi.fn().mockImplementation(async () => jsonResponse(200, { data: { id: 2 } }))
    const api = createApiClient({ baseUrl: 'https://api.test/api', storage: memoryStorage('t'), fetch })
    await api.invoiceStatements.list({ client_id: 4 })
    await api.invoiceStatements.create({ invoice_ids: [1, 2] })
    await api.invoiceStatements.update(2, { issued_at: '2026-12-15', invoice_ids: [1, 3] })
    await api.invoiceStatements.addPayment(2, { amount: 1000, method: 'wave' })
    await api.invoiceStatements.pdf(2, false)
    expect(fetch.mock.calls.map((c) => `${c[1].method} ${String(c[0]).replace('https://api.test/api/v1/', '')}`)).toEqual([
      'GET invoice-statements?client_id=4', 'POST invoice-statements', 'PATCH invoice-statements/2', 'POST invoice-statements/2/payments', 'GET invoice-statements/2/pdf?details=0',
    ])
  })

  it('ouvre une session de l\'espace client et ferme son jeton même sans réseau', async () => {
    const storage = memoryStorage(null)
    const fetch = vi.fn().mockImplementation(async () => jsonResponse(200, { token: 'client-1', account: { name: 'Awa' } }))
    const api = createApiClient({ baseUrl: 'https://api.test/api', storage, fetch })
    expect((await api.portal.login('a@b.sn', 'secret')).name).toBe('Awa')
    expect(await storage.get()).toBe('client-1')
    expect(fetch.mock.calls[0]?.[0]).toBe('https://api.test/api/v1/portal/auth/login')
    fetch.mockImplementation(async () => { throw new TypeError('réseau') })
    await expect(api.portal.logout()).rejects.toThrow()
    expect(await storage.get()).toBeNull()
  })

  it('choisit ce que voit le client et télécharge ses fichiers', async () => {
    const fetch = vi.fn().mockImplementation(async () => jsonResponse(200, { data: { client_visible: true } }))
    const api = createApiClient({ baseUrl: 'https://api.test/api', storage: memoryStorage('t'), fetch })
    expect(await api.clientPortal.setVisible('projects', 7, true)).toBe(true)
    await api.portal.file('quotes', 3)
    await api.portal.file('documents', 4)
    expect(fetch.mock.calls.map((c) => `${c[1].method} ${String(c[0]).replace('https://api.test/api/v1/', '')}`)).toEqual([
      'PUT client-visibility/projects/7', 'GET portal/quotes/3/pdf', 'GET portal/documents/4/download',
    ])
  })
})
