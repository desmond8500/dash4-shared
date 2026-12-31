import type { LevelGeneration, RoomGeneration } from './levelNames.js'
import type { QuoteSitePayload } from './quoteSite.js'
import type {
  BulkComment,
  BulkCommentType,
  BulkRecordContact,
  PlanIcon,
  PlanIconPayload,
  PlanSettings,
  Tool,
  ToolFilters,
  ToolLendPayload,
  ToolLoan,
  ToolLoanFilters,
  ToolOptions,
  ToolPayload,
  ToolReturnPayload,
  Vehicle,
  VehicleFilters,
  VehiclePayload,
  VehiclePaperPayload,
  VehicleMileagePayload,
  VehicleMaintenancePayload,
  VehicleOptions,
  EmailSignature,
  EmailSignatureList,
  DeliveryNotePayload,
  QuoteDepositPayload,
  QuoteEmailDraft,
  Journal,
  JournalFilters,
  TechShare,
  Site,
  SiteSystem,
  PlacePayload,
  InstalledSystemPayload,
  EquipmentPayload,
  ReceptionReport,
  Badge,
  DashboardData,
  DashboardLayout,
  BadgeAssignResult,
  Intern,
  InternActivities,
  InternEvaluationSection,
  SiteSurvey,
  SiteSurveyFilters,
  SiteSurveyPayload,
  InternActivity,
  InternActivityPayload,
  InternFilters,
  InternPayload,
  BadgeFilters,
  BadgeHolder,
  BadgeHolderFilters,
  BadgeHolderImportResult,
  BadgeHolderPayload,
  BadgeImageKind,
  BadgeListMeta,
  BadgePayload,
  BadgePdfFormat,
  BadgeStatus,
  BadgeTemplate,
  BadgeTemplatePayload,
  BadgeUpdatePayload,
  Contract,
  ContractFilters,
  ContractPayload,
  FlatRate,
  Plan,
  PlanCad,
  PlanCadSaved,
  PlanCadSavePayload,
  PlanMarkerPayload,
  Quantity,
  QuantityPayload,
  QuantityPdfMode,
  Sheet,
  SheetPayload,
  ReceptionReportPayload,
  ReceptionParty,
  Comment,
  CommentPayload,
  CommentableType,
  Mentionable,
  TechShareFilters,
  TechSharePayload,
  TechAccessRequest,
  TechAccessRequestFilters,
  TechAccessRequestPayload,
  AccessRequestDecision,
  JournalPayload,
  ClientRequestLinkType,
  Priority,
  InboundEmail,
  InboundEmailMeta,
  StorageLocation,
  Task,
  TaskFilters,
  TaskPayload,
  TaskSummary,
  AccountingFilters,
  AccountingSummary,
  Expense,
  ExpenseCategory,
  ExpenseFilters,
  ExpensePayload,
  ExpenseSpace,
  ExpenseSummary,
  LedgerEntry,
  Transaction,
  TransactionPayload,
  Article,
  ArticleFilters,
  ArticleOffer,
  ArticleOfferPayload,
  ArticlePayload,
  Brand,
  Provider,
  ProviderPayload,
  Purchase,
  QuotePurchases,
  QuotePurchasePayload,
  PurchaseFilters,
  PurchaseLinePayload,
  PurchasePayload,
  PurchaseReceivePayload,
  PurchasePaymentPayload,
  PurchaseEmailDocument,
  StockMovement,
  StockCondition,
  StockMovementPayload,
  StockSummary,
  Invoice,
  GroupableQuote,
  InvoiceCreatePayload,
  InvoiceStatement,
  InvoiceStatementPayload,
  InvoiceStatementUpdatePayload,
  ClientPortalAccount,
  ClientPortalInvitation,
  ClientPortalSettings,
  ClientVisibleType,
  PortalAccount,
  PortalFile,
  PortalMessage,
  PortalOverview,
  PortalProject,
  PortalQuote,
  InvoiceFilters,
  InvoiceLinePayload,
  InvoicePayload,
  InvoicePaymentPayload,
  InvoiceSummary,
  QuoteSendPayload,
  QuoteExpensePayload,
  QuoteSystem,
  QuoteTemplate,
  QuoteTemplatePayload,
  QuoteTemplateSummary,
  Quote,
  QuoteFilters,
  QuoteLinePayload,
  QuotePayload,
  QuoteStatus,
  AppSettings,
  AttachableType,
  ContactableType,
  ProjectTechnician,
  SiteProject,
  ImportCostParameters,
  PracticalToolInfo,
  PracticalToolLink,
  PracticalToolLinkType,
  RecordPracticalTool,
  QuoteEmailDocument,
  QuoteSectionCopy,
  RecordContact,
  BankAccount,
  BankAccountPayload,
  Company,
  CompanyPayload,
  DocumentType,
  SettingsPayload,
  Assignee,
  Document,
  Link,
  LinkPayload,
  Note,
  NotePayload,
  Project,
  ProjectFilters,
  ProjectPayload,
  AppNotification,
  Client,
  ClientRequest,
  ClientRequestFilters,
  ClientRequestPayload,
  ClientRequestSummary,
  ClientFilters,
  ClientPayload,
  Contact,
  ContactFilters,
  ContactPayload,
  CurrentUser,
  LoginPayload,
  LoginResponse,
  NotificationPage,
  Paginated,
  Role,
  SyncFilters,
  SyncPaginated,
  User,
  UserFilters,
  UserPayload,
  Wrapped,
  Backup,
  ScheduleItem,
  Cv,
  CvPayload,
  Conversation,
  ConversationPayload,
  Message,
  MessagePage,
  MessagingUser,
  ProfilePayload,
  PasswordPayload,
  Printer,
  PrinterPayload,
  PrintJob,
  Scan,
  ScanFetchResult,
  ScanFilters,
  ScanMeta,
  NearbyPlace,
  StorageLocationDetail,
  StorageLocationPayload,
  RackPayload,
  RackItemPayload,
  RackItemType,
} from './types.js'

/** Où stocker le jeton : localStorage sur le web, stockage sécurisé sur mobile. */
/** Fiches qui ont une photo principale. */
export type PhotoRecordType = 'vehicles' | 'tools' | 'projects'
type PhotoRecord<T extends PhotoRecordType> = T extends 'vehicles' ? Vehicle : T extends 'tools' ? Tool : Project

export interface TokenStorage {
  get(): string | null | Promise<string | null>
  set(token: string | null): void | Promise<void>
}

export interface ApiClientOptions {
  /** URL de l'API sans /v1, ex. `https://api.dash4.yonkou.info/api` */
  baseUrl: string
  storage: TokenStorage
  /** Appelé sur une réponse 401 (jeton expiré ou supprimé) ou 403 « compte désactivé ». */
  onUnauthorized?: (reason: UnauthorizedReason) => void
  fetch?: typeof fetch
  /** Délais maximaux (ms), pour les tests ou un réseau particulier ; `0` : pas de délai. */
  timeouts?: Partial<ApiTimeouts>
}

/** Pourquoi la session s'arrête : jeton expiré ou supprimé (401), compte désactivé (403). */
export type UnauthorizedReason = 'expired' | 'disabled'

export interface ApiTimeouts {
  /** Lecture ou écriture ordinaire, réponse complète comprise. */
  request: number
  /** Vérification de la session au démarrage : courte, pour ne pas bloquer l'ouverture. */
  session: number
  /** Envoi d'un fichier, réponse comprise. */
  file: number
  /** Téléchargement (PDF, document, sauvegarde) : attente du début de la réponse ; la suite n'a pas de limite. */
  download: number
}

export const DEFAULT_TIMEOUTS: ApiTimeouts = { request: 60_000, session: 15_000, file: 10 * 60_000, download: 3 * 60_000 }

/** Erreur renvoyée par l'API. `errors` contient les erreurs de validation (422) par champ. */
export class ApiError extends Error {
  readonly status: number
  readonly errors: Record<string, string[]>

  constructor(status: number, message: string, errors: Record<string, string[]> = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.errors = errors
  }

  /** Premier message d'erreur d'un champ, pour l'afficher sous le champ du formulaire. */
  fieldError(field: string): string | undefined {
    return this.errors[field]?.[0]
  }
}

type Query = Record<string, string | number | boolean | undefined | null>

function toQueryString(query?: Query): string {
  if (!query) return ''
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === '') continue
    params.set(key, typeof value === 'boolean' ? (value ? '1' : '0') : String(value))
  }
  const qs = params.toString()
  return qs ? `?${qs}` : ''
}

/** Données + fichier facultatif en multipart (booléens envoyés en 1 / 0). */
function toForm(payload: object, file?: Blob, filename?: string): FormData {
  const form = new FormData()
  for (const [key, value] of Object.entries(payload)) {
    if (value === undefined) continue
    form.append(key, value === null ? '' : typeof value === 'boolean' ? (value ? '1' : '0') : String(value))
  }
  if (file) form.append('file', file, filename ?? 'justificatif')
  return form
}

/**
 * Nom de fichier d'un en-tête Content-Disposition : `filename*=UTF-8''…` (accents) en priorité, sinon `filename="…"`.
 */
export function fileNameFromDisposition(header: string | null | undefined): string | null {
  if (!header) return null
  const star = /filename\*\s*=\s*([^']*)'[^']*'([^;]+)/i.exec(header)
  if (star?.[2]) {
    try {
      return decodeURIComponent(star[2].trim().replace(/^"|"$/g, ''))
    } catch {
      // encodage invalide : on prend le nom simple
    }
  }
  const plain = /filename\s*=\s*("((?:[^"\\]|\\.)*)"|[^;]+)/i.exec(header)
  if (!plain) return null
  const value = (plain[2] ?? plain[1] ?? '').replace(/\\(.)/g, '$1').trim()
  return value || null
}

/** Nom d'un fichier téléchargé (`File` rendu par le client), sinon le nom de secours. */
export function downloadedFileName(blob: Blob, fallback: string): string {
  return typeof File !== 'undefined' && blob instanceof File && blob.name ? blob.name : fallback
}

export function createApiClient(options: ApiClientOptions) {
  const baseUrl = options.baseUrl.replace(/\/+$/, '')
  const doFetch = options.fetch ?? globalThis.fetch.bind(globalThis)
  const timeouts: ApiTimeouts = { ...DEFAULT_TIMEOUTS, ...options.timeouts }

  /**
   * Coupe un appel trop long. Le délai couvre aussi la lecture de la réponse ; une coupure est traitée comme
   * une absence de réseau (`status` 0), pour que le hors ligne prenne le relais.
   */
  async function limited<T>(ms: number, run: (signal: AbortSignal | undefined, stop: () => void) => Promise<T>): Promise<T> {
    if (!ms || typeof AbortController === 'undefined') return run(undefined, () => {})
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), ms)
    try {
      return await run(controller.signal, () => clearTimeout(timer))
    } catch (e) {
      if (controller.signal.aborted) throw new ApiError(0, 'Le serveur met trop de temps à répondre. Réessayez.')
      // Connexion coupée pendant la lecture de la réponse
      if (!(e instanceof ApiError)) throw new ApiError(0, 'Impossible de joindre le serveur. Vérifiez votre connexion.')
      throw e
    } finally {
      clearTimeout(timer)
    }
  }

  function request<T>(method: string, path: string, body?: unknown, query?: Query, timeout?: number): Promise<T> {
    const isForm = typeof FormData !== 'undefined' && body instanceof FormData
    return limited(timeout ?? (isForm ? timeouts.file : timeouts.request), async (signal) => {
      const response = await send(method, path, body, query, signal)
      const text = await response.text()
      return (text ? safeJson(text) : null) as T
    })
  }

  /**
   * Téléchargement d'un fichier privé (document, PDF) avec le jeton de connexion. Le résultat est un `File`
   * qui porte le nom donné par le serveur (« Client - Objet - Référence.pdf »), quand il est connu.
   */
  function requestBlob(path: string): Promise<Blob> {
    return limited(timeouts.download, async (signal, stop) => {
      const response = await send('GET', path, undefined, undefined, signal)
      stop()
      const blob = await response.blob()
      const name = fileNameFromDisposition(response.headers.get('Content-Disposition'))
      return name && typeof File !== 'undefined' ? new File([blob], name, { type: blob.type }) : blob
    })
  }

  async function send(method: string, path: string, body?: unknown, query?: Query, signal?: AbortSignal): Promise<Response> {
    const token = await options.storage.get()
    const headers: Record<string, string> = { Accept: 'application/json' }
    // Envoi de fichier : le navigateur fixe lui-même le Content-Type multipart
    const isForm = typeof FormData !== 'undefined' && body instanceof FormData
    if (body !== undefined && !isForm) headers['Content-Type'] = 'application/json'
    if (token) headers.Authorization = `Bearer ${token}`

    let response: Response
    try {
      response = await doFetch(`${baseUrl}/v1/${path.replace(/^\/+/, '')}${toQueryString(query)}`, {
        method,
        headers,
        body: body === undefined ? undefined : isForm ? (body as FormData) : JSON.stringify(body),
        ...(signal ? { signal } : {}),
      })
    } catch {
      throw new ApiError(0, 'Impossible de joindre le serveur. Vérifiez votre connexion.')
    }

    if (!response.ok) {
      const text = await response.text()
      const data = text ? safeJson(text) : null
      const message =
        (data && typeof data === 'object' && 'message' in data && typeof data.message === 'string'
          ? data.message
          : null) ?? defaultMessage(response.status)
      const errors =
        data && typeof data === 'object' && 'errors' in data ? (data.errors as Record<string, string[]>) : {}

      if (response.status === 401 || (response.status === 403 && /désactivé/i.test(message))) {
        await options.storage.set(null)
        options.onUnauthorized?.(response.status === 401 ? 'expired' : 'disabled')
      }

      throw new ApiError(response.status, message, errors)
    }

    return response
  }

  /** Envoi d'un document par e-mail : JSON, ou multipart quand des fichiers sont ajoutés. */
  async function sendEmail<T>(path: string, payload: Omit<QuoteSendPayload, 'document'> & { document?: string }): Promise<T> {
    const { files = [], keep_files, ...data } = payload
    if (!files.length) {
      // Documents déjà sur le serveur : l'e-mail peut être long à partir
      return (await request<Wrapped<T>>('POST', path, data, undefined, data.document_ids?.length ? timeouts.file : undefined)).data
    }
    const { to, cc, document_ids, ...fields } = data
    const form = toForm({ ...fields, keep_files: keep_files ?? false })
    for (const email of to) form.append('to[]', email)
    for (const email of cc ?? []) form.append('cc[]', email)
    for (const documentId of document_ids ?? []) form.append('document_ids[]', String(documentId))
    for (const { file, filename } of files) form.append('files[]', file, filename)
    return (await request<Wrapped<T>>('POST', path, form)).data
  }

  return {
    request,

    auth: {
      async login(payload: LoginPayload): Promise<LoginResponse> {
        const response = await request<LoginResponse>('POST', 'auth/login', payload)
        await options.storage.set(response.token)
        return response
      },
      async me(): Promise<CurrentUser> {
        return (await request<Wrapped<CurrentUser>>('GET', 'auth/me', undefined, undefined, timeouts.session)).data
      },
      /** Envoie le lien « mot de passe oublié » (même réponse que l'adresse soit connue ou non). */
      async forgotPassword(email: string): Promise<string> {
        return (await request<{ message: string }>('POST', 'auth/forgot-password', { email })).message
      },
      async resetPassword(payload: { token: string; email: string; password: string; password_confirmation: string }): Promise<string> {
        return (await request<{ message: string }>('POST', 'auth/reset-password', payload)).message
      },
      async logout(): Promise<void> {
        try {
          await request('POST', 'auth/logout')
        } finally {
          await options.storage.set(null)
        }
      },
    },

    users: {
      list(filters: UserFilters = {}): Promise<Paginated<User>> {
        return request('GET', 'users', undefined, { ...filters })
      },
      async get(id: number): Promise<User> {
        return (await request<Wrapped<User>>('GET', `users/${id}`)).data
      },
      async create(payload: UserPayload): Promise<User> {
        return (await request<Wrapped<User>>('POST', 'users', payload)).data
      },
      async update(id: number, payload: Partial<UserPayload>): Promise<User> {
        return (await request<Wrapped<User>>('PATCH', `users/${id}`, payload)).data
      },
    },

    roles: {
      async list(): Promise<Role[]> {
        return (await request<Wrapped<Role[]>>('GET', 'roles')).data
      },
    },

    clients: {
      list(filters: ClientFilters = {}): Promise<SyncPaginated<Client>> {
        return request('GET', 'clients', undefined, { ...filters })
      },
      /** Fiche complète : contacts, téléphones et e-mails. */
      async get(id: number): Promise<Client> {
        return (await request<Wrapped<Client>>('GET', `clients/${id}`)).data
      },
      async create(payload: ClientPayload): Promise<Client> {
        return (await request<Wrapped<Client>>('POST', 'clients', payload)).data
      },
      async update(id: number, payload: Partial<Omit<ClientPayload, 'client_uuid'>>): Promise<Client> {
        return (await request<Wrapped<Client>>('PATCH', `clients/${id}`, payload)).data
      },
      async remove(id: number): Promise<void> {
        await request('DELETE', `clients/${id}`)
      },
      /** Logo : JPEG, PNG ou WebP de 2 Mo au plus. Renvoie la fiche avec `logo_url`. */
      async uploadLogo(id: number, file: Blob, filename = 'logo'): Promise<Client> {
        const form = new FormData()
        form.append('logo', file, filename)
        return (await request<Wrapped<Client>>('POST', `clients/${id}/logo`, form)).data
      },
      async removeLogo(id: number): Promise<Client> {
        return (await request<Wrapped<Client>>('DELETE', `clients/${id}/logo`)).data
      },
    },

    contacts: {
      list(filters: ContactFilters = {}): Promise<SyncPaginated<Contact>> {
        return request('GET', 'contacts', undefined, { ...filters })
      },
      async get(id: number): Promise<Contact> {
        return (await request<Wrapped<Contact>>('GET', `contacts/${id}`)).data
      },
      async create(payload: ContactPayload): Promise<Contact> {
        return (await request<Wrapped<Contact>>('POST', 'contacts', payload)).data
      },
      async update(id: number, payload: Partial<Omit<ContactPayload, 'client_uuid'>>): Promise<Contact> {
        return (await request<Wrapped<Contact>>('PATCH', `contacts/${id}`, payload)).data
      },
      async remove(id: number): Promise<void> {
        await request('DELETE', `contacts/${id}`)
      },
    },

    /**
     * Visites de chantier (`site_surveys.*`), désignées par leur `uuid` : `save` crée ou remplace la carte
     * (rejouable hors ligne), `quote` génère le devis.
     */
    siteSurveys: {
      list(filters: SiteSurveyFilters = {}): Promise<SyncPaginated<SiteSurvey>> {
        return request('GET', 'site-surveys', undefined, { ...filters })
      },
      async get(uuid: string): Promise<SiteSurvey> {
        return (await request<Wrapped<SiteSurvey>>('GET', `site-surveys/${uuid}`)).data
      },
      async save(uuid: string, payload: SiteSurveyPayload): Promise<SiteSurvey> {
        return (await request<Wrapped<SiteSurvey>>('PUT', `site-surveys/${uuid}`, payload)).data
      },
      async remove(uuid: string): Promise<void> {
        await request('DELETE', `site-surveys/${uuid}`)
      },
      quote(uuid: string): Promise<{ data: SiteSurvey; quote: { id: number; number: string }; message: string }> {
        return request('POST', `site-surveys/${uuid}/quote`)
      },
    },
    clientRequests: {
      list(filters: ClientRequestFilters = {}): Promise<SyncPaginated<ClientRequest>> {
        return request('GET', 'client-requests', undefined, { ...filters })
      },
      /** Compteurs : à traiter, nouvelles, en retard, confiées à moi, rappels arrivés. */
      async summary(): Promise<ClientRequestSummary> {
        return (await request<Wrapped<ClientRequestSummary>>('GET', 'client-requests/summary')).data
      },
      async get(id: number): Promise<ClientRequest> {
        return (await request<Wrapped<ClientRequest>>('GET', `client-requests/${id}`)).data
      },
      /** Saisie express : seul `body` est obligatoire. */
      async create(payload: ClientRequestPayload): Promise<ClientRequest> {
        return (await request<Wrapped<ClientRequest>>('POST', 'client-requests', payload)).data
      },
      async update(id: number, payload: Partial<Omit<ClientRequestPayload, 'client_uuid'>>): Promise<ClientRequest> {
        return (await request<Wrapped<ClientRequest>>('PATCH', `client-requests/${id}`, payload)).data
      },
      async remove(id: number): Promise<void> {
        await request('DELETE', `client-requests/${id}`)
      },
      /**
       * Transforme la demande en projet ou en devis ; elle passe à « Traitée ».
       * `client_id` exigé si la demande n'a pas de client.
       */
      async convert(
        id: number,
        payload: { type: 'project' | 'quote' | 'task'; name?: string; client_id?: number; manager_id?: number | null },
      ): Promise<{ request: ClientRequest; project?: Project; quote?: Quote; task?: Task }> {
        return (
          await request<Wrapped<{ request: ClientRequest; project?: Project; quote?: Quote; task?: Task }>>(
            'POST',
            `client-requests/${id}/convert`,
            payload,
          )
        ).data
      },
    },

    /** Journaux d'intervention. */
    journals: {
      list(filters: JournalFilters = {}): Promise<SyncPaginated<Journal>> {
        const { mine, ...rest } = filters
        return request('GET', 'journals', undefined, { ...rest, ...(mine ? { mine: 1 } : {}) })
      },
      async get(id: number): Promise<Journal> {
        return (await request<Wrapped<Journal>>('GET', `journals/${id}`)).data
      },
      async create(payload: JournalPayload & { title: string; date: string }): Promise<Journal> {
        return (await request<Wrapped<Journal>>('POST', 'journals', payload)).data
      },
      async update(id: number, payload: Omit<JournalPayload, 'client_uuid'>): Promise<Journal> {
        return (await request<Wrapped<Journal>>('PATCH', `journals/${id}`, payload)).data
      },
      async remove(id: number): Promise<void> {
        await request('DELETE', `journals/${id}`)
      },
      /** Rapport d'intervention avec les photos. */
      pdf(id: number): Promise<Blob> {
        return requestBlob(`journals/${id}/pdf`)
      },
      /** Destinataires proposés (client et contacts), objet et message. */
      async emailDraft(id: number): Promise<QuoteEmailDraft> {
        return (await request<Wrapped<QuoteEmailDraft>>('GET', `journals/${id}/email-draft`)).data
      },
      /** Envoie le rapport par e-mail avec son PDF. */
      async send(id: number, payload: Omit<QuoteSendPayload, 'attach_proposal' | 'document'>): Promise<Journal> {
        return sendEmail<Journal>(`journals/${id}/send`, payload)
      },
    },

    /** Suivi de chantier d'un projet (`sites.*`) ; chaque modification renvoie le chantier complet. */
    /** Bibliothèque d'icônes des plans. */
    planIcons: {
      async list(): Promise<PlanIcon[]> {
        return (await request<Wrapped<PlanIcon[]>>('GET', 'plan-icons')).data
      },
      async create(payload: PlanIconPayload & { name: string }, image?: Blob, filename?: string): Promise<PlanIcon> {
        return (await request<Wrapped<PlanIcon>>('POST', 'plan-icons', image ? toForm(payload, image, filename ?? 'icone.png') : payload)).data
      },
      async update(id: number, payload: PlanIconPayload, image?: Blob, filename?: string): Promise<PlanIcon> {
        return image
          ? (await request<Wrapped<PlanIcon>>('POST', `plan-icons/${id}`, toForm(payload, image, filename ?? 'icone.png'))).data
          : (await request<Wrapped<PlanIcon>>('PATCH', `plan-icons/${id}`, payload)).data
      },
      async remove(id: number): Promise<void> {
        await request('DELETE', `plan-icons/${id}`)
      },
      /** Ajoute la bibliothèque standard (légende de l'entreprise) ; `reset` remet les icônes standard à neuf. */
      async install(reset = false): Promise<{ created: number; updated: number; unchanged: number; message: string }> {
        const r = await request<{ data: { created: number; updated: number; unchanged: number }; message: string }>('POST', 'plan-icons/install', { reset })
        return { ...r.data, message: r.message }
      },
      file(icon: Pick<PlanIcon, 'file_path'>): Promise<Blob> {
        return requestBlob(icon.file_path!)
      },
    },

    sites: {
      /** Chantiers que l'utilisateur peut ouvrir (technicien : affecté ou avec une tâche). */
      async projects(): Promise<SiteProject[]> {
        return (await request<Wrapped<SiteProject[]>>('GET', 'site-projects')).data
      },
      /** Techniciens affectés au projet (ils voient sa partie chantier seulement). */
      async technicians(projectId: number): Promise<ProjectTechnician[]> {
        return (await request<Wrapped<ProjectTechnician[]>>('GET', `projects/${projectId}/technicians`)).data
      },
      /** Remplace la liste des techniciens affectés ; ceux qui arrivent sont prévenus. */
      async setTechnicians(projectId: number, userIds: number[]): Promise<ProjectTechnician[]> {
        return (await request<Wrapped<ProjectTechnician[]>>('PUT', `projects/${projectId}/technicians`, { user_ids: userIds })).data
      },
      async get(projectId: number): Promise<Site> {
        return (await request<Wrapped<Site>>('GET', `projects/${projectId}/site`)).data
      },
      async addBuilding(projectId: number, payload: PlacePayload & { name: string }): Promise<Site> {
        return (await request<Wrapped<Site>>('POST', `projects/${projectId}/buildings`, payload)).data
      },
      async updateBuilding(id: number, payload: PlacePayload): Promise<Site> {
        return (await request<Wrapped<Site>>('PATCH', `buildings/${id}`, payload)).data
      },
      async removeBuilding(id: number): Promise<Site> {
        return (await request<Wrapped<Site>>('DELETE', `buildings/${id}`)).data
      },
      async addLevel(buildingId: number, payload: PlacePayload & { name: string }): Promise<Site> {
        return (await request<Wrapped<Site>>('POST', `buildings/${buildingId}/levels`, payload)).data
      },
      /** Crée d'un coup les niveaux du bâtiment (sous-sols, RDC, étages, toiture) ; ceux qui existent sont gardés. */
      async generateLevels(buildingId: number, payload: Partial<LevelGeneration>): Promise<Site> {
        return (await request<Wrapped<Site>>('POST', `buildings/${buildingId}/levels/generate`, payload)).data
      },
      /** Crée d'un coup des locaux sur les niveaux choisis du bâtiment ; ceux qui existent sont gardés. */
      async generateRooms(buildingId: number, payload: RoomGeneration & { level_ids: number[] }): Promise<Site> {
        return (await request<Wrapped<Site>>('POST', `buildings/${buildingId}/rooms/generate`, payload)).data
      },
      async updateLevel(id: number, payload: PlacePayload): Promise<Site> {
        return (await request<Wrapped<Site>>('PATCH', `levels/${id}`, payload)).data
      },
      async removeLevel(id: number): Promise<Site> {
        return (await request<Wrapped<Site>>('DELETE', `levels/${id}`)).data
      },
      async addRoom(levelId: number, payload: PlacePayload & { name: string }): Promise<Site> {
        return (await request<Wrapped<Site>>('POST', `levels/${levelId}/rooms`, payload)).data
      },
      async updateRoom(id: number, payload: PlacePayload): Promise<Site> {
        return (await request<Wrapped<Site>>('PATCH', `rooms/${id}`, payload)).data
      },
      async removeRoom(id: number): Promise<Site> {
        return (await request<Wrapped<Site>>('DELETE', `rooms/${id}`)).data
      },
      /** Baies (racks) : chaque modification renvoie le chantier complet. */
      async addRack(projectId: number, payload: RackPayload & { name: string }): Promise<Site> {
        return (await request<Wrapped<Site>>('POST', `projects/${projectId}/racks`, payload)).data
      },
      async updateRack(id: number, payload: RackPayload): Promise<Site> {
        return (await request<Wrapped<Site>>('PATCH', `racks/${id}`, payload)).data
      },
      async removeRack(id: number): Promise<Site> {
        return (await request<Wrapped<Site>>('DELETE', `racks/${id}`)).data
      },
      async addRackItem(rackId: number, payload: RackItemPayload & { type: RackItemType; position_u: number }): Promise<Site> {
        return (await request<Wrapped<Site>>('POST', `racks/${rackId}/items`, payload)).data
      },
      async updateRackItem(id: number, payload: RackItemPayload): Promise<Site> {
        return (await request<Wrapped<Site>>('PATCH', `rack-items/${id}`, payload)).data
      },
      async removeRackItem(id: number): Promise<Site> {
        return (await request<Wrapped<Site>>('DELETE', `rack-items/${id}`)).data
      },
      /** Schéma de la baie en PDF (face avant, et arrière si équipée). */
      rackPdf(id: number): Promise<Blob> {
        return requestBlob(`racks/${id}/pdf`)
      },
      async addSystem(projectId: number, payload: InstalledSystemPayload): Promise<Site> {
        return (await request<Wrapped<Site>>('POST', `projects/${projectId}/installed-systems`, payload)).data
      },
      async updateSystem(id: number, payload: InstalledSystemPayload): Promise<Site> {
        return (await request<Wrapped<Site>>('PATCH', `installed-systems/${id}`, payload)).data
      },
      async removeSystem(id: number): Promise<Site> {
        return (await request<Wrapped<Site>>('DELETE', `installed-systems/${id}`)).data
      },
      /** Relevé d'avancement : le système prend le pourcentage du relevé le plus récent. */
      async addProgress(systemId: number, payload: { percent: number; date?: string; note?: string | null; client_uuid?: string }): Promise<Site> {
        return (await request<Wrapped<Site>>('POST', `installed-systems/${systemId}/progress`, payload)).data
      },
      async removeProgress(id: number): Promise<Site> {
        return (await request<Wrapped<Site>>('DELETE', `system-progress/${id}`)).data
      },
      async addEquipment(systemId: number, payload: EquipmentPayload): Promise<Site> {
        return (await request<Wrapped<Site>>('POST', `installed-systems/${systemId}/equipment`, payload)).data
      },
      async updateEquipment(id: number, payload: EquipmentPayload): Promise<Site> {
        return (await request<Wrapped<Site>>('PATCH', `equipment/${id}`, payload)).data
      },
      /** Éclate un groupe (quantité N) en N appareils de quantité 1, avec les mêmes informations. */
      async splitEquipment(id: number): Promise<Site> {
        return (await request<Wrapped<Site>>('POST', `equipment/${id}/split`)).data
      },
      async removeEquipment(id: number): Promise<Site> {
        return (await request<Wrapped<Site>>('DELETE', `equipment/${id}`)).data
      },
      /** Catalogue des systèmes (vidéosurveillance, alarme…). */
      async catalog(): Promise<SiteSystem[]> {
        return (await request<Wrapped<SiteSystem[]>>('GET', 'systems')).data
      },
      async addCatalogSystem(payload: { name: string; icon?: string | null; description?: string | null }): Promise<SiteSystem> {
        return (await request<Wrapped<SiteSystem>>('POST', 'systems', payload)).data
      },
      async updateCatalogSystem(id: number, payload: { name?: string; icon?: string | null; description?: string | null }): Promise<SiteSystem> {
        return (await request<Wrapped<SiteSystem>>('PATCH', `systems/${id}`, payload)).data
      },
      async removeCatalogSystem(id: number): Promise<void> {
        await request('DELETE', `systems/${id}`)
      },
    },

    /** Plans d'un chantier : DashCAD, ou anciens plans (image ou PDF) avec leurs marqueurs d'équipements. */
    plans: {
      /** Nouveau plan DashCAD (vide, ou projet `doc` en texte JSON). */
      async createCad(projectId: number, payload: { name: string; building_id?: number | null; level_id?: number | null; doc?: string | null; client_uuid?: string }): Promise<Plan> {
        return (await request<Wrapped<Plan>>('POST', `projects/${projectId}/plans/cad`, payload)).data
      },
      /** Projet DashCAD d'un plan et sa révision. */
      async cad(id: number): Promise<PlanCad> {
        return (await request<Wrapped<PlanCad>>('GET', `plans/${id}/cad`)).data
      },
      /** Enregistre le projet DashCAD ; 409 (`ApiError`) si le plan a été modifié ailleurs et `on_conflict` vaut `fail`. */
      async saveCad(id: number, payload: PlanCadSavePayload): Promise<PlanCadSaved> {
        return request<PlanCadSaved>('PUT', `plans/${id}/cad`, payload)
      },
      /** Tous les plans des chantiers visibles, avec leur projet (consultation sur le mobile). */
      async all(search?: string): Promise<Plan[]> {
        return (await request<Wrapped<Plan[]>>('GET', 'plans', undefined, search ? { search } : {})).data
      },
      async list(projectId: number): Promise<Plan[]> {
        return (await request<Wrapped<Plan[]>>('GET', `projects/${projectId}/plans`)).data
      },
      /** PDF ou image (30 Mo) ; un DWG est refusé : l'exporter en PDF avant. */
      async upload(projectId: number, file: Blob, filename: string, extra: { name?: string; building_id?: number | null; level_id?: number | null } = {}): Promise<Plan> {
        const form = new FormData()
        form.append('file', file, filename)
        if (extra.name) form.append('name', extra.name)
        if (extra.building_id) form.append('building_id', String(extra.building_id))
        if (extra.level_id) form.append('level_id', String(extra.level_id))
        return (await request<Wrapped<Plan>>('POST', `projects/${projectId}/plans`, form)).data
      },
      async update(id: number, payload: { name?: string; building_id?: number | null; level_id?: number | null; position?: number; settings?: Partial<PlanSettings> }): Promise<Plan> {
        return (await request<Wrapped<Plan>>('PATCH', `plans/${id}`, payload)).data
      },
      /** Aperçu d'une page (plan, repères visibles, légende) : c'est lui qui va dans les PDF. */
      async uploadRender(id: number, page: number, image: Blob, size: { width: number; height: number }): Promise<Plan> {
        const form = new FormData()
        form.append('file', image, `plan-${id}-${page}.${image.type === 'image/png' ? 'png' : 'jpg'}`)
        form.append('page', String(page))
        form.append('width', String(size.width))
        form.append('height', String(size.height))
        return (await request<Wrapped<Plan>>('POST', `plans/${id}/render`, form)).data
      },
      /** PDF du plan : pages avec repères et légende, puis la liste des repères. */
      pdf(id: number): Promise<Blob> {
        return requestBlob(`plans/${id}/pdf`)
      },
      async remove(id: number): Promise<void> {
        await request('DELETE', `plans/${id}`)
      },
      file(plan: Pick<Plan, 'download_path'>): Promise<Blob> {
        return requestBlob(plan.download_path)
      },
      async addMarker(planId: number, payload: PlanMarkerPayload & { x: number; y: number }): Promise<Plan> {
        return (await request<Wrapped<Plan>>('POST', `plans/${planId}/markers`, payload)).data
      },
      async updateMarker(id: number, payload: PlanMarkerPayload): Promise<Plan> {
        return (await request<Wrapped<Plan>>('PATCH', `plan-markers/${id}`, payload)).data
      },
      async removeMarker(id: number): Promise<Plan> {
        return (await request<Wrapped<Plan>>('DELETE', `plan-markers/${id}`)).data
      },
    },

    /** Quantitatifs d'un chantier ; `toQuote` en fait un devis brouillon. */
    quantities: {
      async list(projectId: number): Promise<Quantity[]> {
        return (await request<Wrapped<Quantity[]>>('GET', `projects/${projectId}/quantities`)).data
      },
      async create(projectId: number, payload: QuantityPayload & { name: string }): Promise<Quantity> {
        return (await request<Wrapped<Quantity>>('POST', `projects/${projectId}/quantities`, payload)).data
      },
      async update(id: number, payload: QuantityPayload): Promise<Quantity> {
        return (await request<Wrapped<Quantity>>('PATCH', `quantities/${id}`, payload)).data
      },
      async remove(id: number): Promise<void> {
        await request('DELETE', `quantities/${id}`)
      },
      async toQuote(id: number): Promise<Quote> {
        return (await request<Wrapped<Quote>>('POST', `quantities/${id}/quote`)).data
      },
      /** PDF sans prix : `merged` (fusionné), `levels` (détaillé par niveau) ou `both` (les deux, par défaut). */
      pdf(id: number, mode: QuantityPdfMode = 'both'): Promise<Blob> {
        return requestBlob(`quantities/${id}/pdf?mode=${mode}`)
      },
    },

    /** Fiches techniques (zones) d'un chantier. */
    sheets: {
      async list(projectId: number): Promise<Sheet[]> {
        return (await request<Wrapped<Sheet[]>>('GET', `projects/${projectId}/sheets`)).data
      },
      async create(projectId: number, payload: SheetPayload & { title: string }): Promise<Sheet> {
        return (await request<Wrapped<Sheet>>('POST', `projects/${projectId}/sheets`, payload)).data
      },
      async update(id: number, payload: SheetPayload): Promise<Sheet> {
        return (await request<Wrapped<Sheet>>('PATCH', `sheets/${id}`, payload)).data
      },
      async remove(id: number): Promise<void> {
        await request('DELETE', `sheets/${id}`)
      },
      pdf(id: number): Promise<Blob> {
        return requestBlob(`sheets/${id}/pdf`)
      },
    },

    /** Dossier des ouvrages exécutés du projet, en PDF. */
    doe(projectId: number): Promise<Blob> {
      return requestBlob(`projects/${projectId}/doe`)
    },

    /**
     * Synoptique des bâtiments en PDF (un bâtiment ou tous), avec ou sans les équipements. Aucun prix.
     * `anonymous` : sans aucune information de l'entreprise (logo, nom, coordonnées, mentions).
     */
    synoptic(projectId: number, options: { buildingId?: number | null; equipment?: boolean; anonymous?: boolean } = {}): Promise<Blob> {
      const query = new URLSearchParams()
      if (options.buildingId) query.set('building_id', String(options.buildingId))
      if (options.equipment) query.set('equipment', '1')
      if (options.anonymous) query.set('anonymous', '1')
      const qs = query.toString()
      return requestBlob(`projects/${projectId}/synoptic${qs ? `?${qs}` : ''}`)
    },

    /**
     * Systèmes du chantier en PDF (sans équipements retirés, aucun prix) : `merged` (fusionné par système),
     * `levels` (détaillé par niveau) ou `both` ; `systemId` pour un seul système.
     */
    systemsPdf(projectId: number, options: { mode?: QuantityPdfMode; systemId?: number | null } = {}): Promise<Blob> {
      const query = new URLSearchParams({ mode: options.mode ?? 'both' })
      if (options.systemId) query.set('system_id', String(options.systemId))
      return requestBlob(`projects/${projectId}/systems-pdf?${query.toString()}`)
    },

    /** Tableau de bord selon les droits ; l'ordre et le masquage sont propres à l'utilisateur. */
    dashboard: {
      async get(): Promise<DashboardData> {
        return (await request<Wrapped<DashboardData>>('GET', 'dashboard')).data
      },
      async saveLayout(layout: DashboardLayout): Promise<DashboardData> {
        return (await request<Wrapped<DashboardData>>('PUT', 'dashboard/layout', layout)).data
      },
    },

    /**
     * Messagerie interne (tous profils) : on ne voit que ses conversations. Pas de temps réel côté serveur :
     * relever régulièrement `messages(id, { after_id })` et `unread()`.
     */
    messaging: {
      async users(): Promise<MessagingUser[]> {
        return (await request<Wrapped<MessagingUser[]>>('GET', 'messaging/users')).data
      },
      async conversations(filters: { project_id?: number; task_id?: number; updated_since?: string } = {}): Promise<{ data: Conversation[]; meta: { server_time: string; unread_total: number } }> {
        return request('GET', 'conversations', undefined, filters)
      },
      async unread(): Promise<number> {
        return (await request<Wrapped<{ count: number }>>('GET', 'conversations/unread')).data.count
      },
      /** Conversation privée : reprise si elle existe déjà. */
      async create(payload: ConversationPayload): Promise<Conversation> {
        return (await request<Wrapped<Conversation>>('POST', 'conversations', payload)).data
      },
      async get(id: number | string): Promise<Conversation> {
        return (await request<Wrapped<Conversation>>('GET', `conversations/${id}`)).data
      },
      async rename(id: number, title: string): Promise<Conversation> {
        return (await request<Wrapped<Conversation>>('PATCH', `conversations/${id}`, { title })).data
      },
      async addMembers(id: number, userIds: number[]): Promise<Conversation> {
        return (await request<Wrapped<Conversation>>('POST', `conversations/${id}/members`, { user_ids: userIds })).data
      },
      /** Retirer quelqu'un (créateur du groupe) ou quitter (soi-même). */
      async removeMember(id: number, userId: number): Promise<void> {
        await request('DELETE', `conversations/${id}/members/${userId}`)
      },
      /** Sans option : les 50 derniers. `after_id` : les nouveaux ; `before_id` : les plus anciens. */
      async messages(id: number | string, options: { after_id?: number; before_id?: number; updated_since?: string } = {}): Promise<MessagePage> {
        return request('GET', `conversations/${id}/messages`, undefined, options)
      },
      async send(id: number | string, payload: { body?: string | null; with_files?: boolean; client_uuid?: string }): Promise<Message> {
        return (await request<Wrapped<Message>>('POST', `conversations/${id}/messages`, payload)).data
      },
      /** Marque tout comme lu ; renvoie le nouveau total de non lus. */
      async read(id: number | string, messageId?: number): Promise<number> {
        return (await request<Wrapped<{ count: number }>>('POST', `conversations/${id}/read`, messageId ? { message_id: messageId } : {})).data.count
      },
      async edit(messageId: number, body: string): Promise<Message> {
        return (await request<Wrapped<Message>>('PATCH', `messages/${messageId}`, { body })).data
      },
      async remove(messageId: number): Promise<void> {
        await request('DELETE', `messages/${messageId}`)
      },
    },

    /** Exports comptables (exports.run et prices.view) : CSV pour un tableur, journal FEC. */
    exports: {
      async types(): Promise<{ value: string; label: string }[]> {
        return (await request<Wrapped<{ value: string; label: string }[]>>('GET', 'exports')).data
      },
      /** `from` et `to` au format AAAA-MM-JJ. */
      download(type: string, from: string, to: string): Promise<Blob> {
        return requestBlob(`exports/${type}?${new URLSearchParams({ from, to }).toString()}`)
      },
    },

    /** Sauvegardes (backups.manage, administrateurs). */
    backups: {
      async list(): Promise<{ data: Backup[]; meta: { keep_days: number } }> {
        return request('GET', 'backups')
      },
      /** Sauvegarde immédiate de la base (et des fichiers avec `files`). */
      async run(files = false): Promise<{ database: string; files: string | null }> {
        return (await request<Wrapped<{ database: string; files: string | null }>>('POST', 'backups', { files })).data
      },
      download(name: string): Promise<Blob> {
        return requestBlob(`backups/${encodeURIComponent(name)}`)
      },
      async remove(name: string): Promise<void> {
        await request('DELETE', `backups/${encodeURIComponent(name)}`)
      },
    },

    /** Espace personnel : son profil, sa photo, son mot de passe (aucune permission requise). */
    profile: {
      async update(payload: ProfilePayload): Promise<CurrentUser> {
        return (await request<Wrapped<CurrentUser>>('PATCH', 'me', payload)).data
      },
      async uploadAvatar(file: Blob, filename = 'photo'): Promise<CurrentUser> {
        const form = new FormData()
        form.append('logo', file, filename)
        return (await request<Wrapped<CurrentUser>>('POST', 'me/avatar', form)).data
      },
      /** Ferme aussi les sessions des autres appareils. */
      async changePassword(payload: PasswordPayload): Promise<string> {
        return (await request<{ message: string }>('PUT', 'me/password', payload)).message
      },
    },

    /** CV de l'utilisateur connecté ; les administrateurs voient ceux qui leur sont partagés. */
    cvs: {
      async mine(): Promise<Cv[]> {
        return (await request<Wrapped<Cv[]>>('GET', 'me/cvs')).data
      },
      async ofUser(userId: number): Promise<Cv[]> {
        return (await request<Wrapped<Cv[]>>('GET', `users/${userId}/cvs`)).data
      },
      async get(id: number): Promise<Cv> {
        return (await request<Wrapped<Cv>>('GET', `cvs/${id}`)).data
      },
      /** Prérempli avec le profil et les sections habituelles. */
      async create(payload: CvPayload & { name: string }): Promise<Cv> {
        return (await request<Wrapped<Cv>>('POST', 'me/cvs', payload)).data
      },
      async update(id: number, payload: CvPayload): Promise<Cv> {
        return (await request<Wrapped<Cv>>('PATCH', `cvs/${id}`, payload)).data
      },
      async remove(id: number): Promise<void> {
        await request('DELETE', `cvs/${id}`)
      },
      async duplicate(id: number): Promise<Cv> {
        return (await request<Wrapped<Cv>>('POST', `cvs/${id}/duplicate`)).data
      },
      async uploadPhoto(id: number, file: Blob, filename = 'photo'): Promise<Cv> {
        const form = new FormData()
        form.append('logo', file, filename)
        return (await request<Wrapped<Cv>>('POST', `cvs/${id}/photo`, form)).data
      },
      /** Ajoute les projets Dash4 de l'auteur à la section « Projets réalisés ». */
      async importProjects(id: number): Promise<Cv> {
        return (await request<Wrapped<Cv>>('POST', `cvs/${id}/projects`)).data
      },
      pdf(id: number): Promise<Blob> {
        return requestBlob(`cvs/${id}/pdf`)
      },
    },

    /** Badges (`badges.*`) : modèles, badges d'un projet, impression PDF. */
    badges: {
      async templates(clientId?: number): Promise<BadgeTemplate[]> {
        return (await request<Wrapped<BadgeTemplate[]>>('GET', 'badge-templates', undefined, clientId ? { client_id: clientId } : {})).data
      },
      async createTemplate(payload: BadgeTemplatePayload & { name: string }): Promise<BadgeTemplate> {
        return (await request<Wrapped<BadgeTemplate>>('POST', 'badge-templates', payload)).data
      },
      async updateTemplate(id: number, payload: BadgeTemplatePayload): Promise<BadgeTemplate> {
        return (await request<Wrapped<BadgeTemplate>>('PATCH', `badge-templates/${id}`, payload)).data
      },
      async removeTemplate(id: number): Promise<void> {
        await request('DELETE', `badge-templates/${id}`)
      },
      /** Logo ou image de fond du modèle (JPEG, PNG, WebP, 2 Mo). */
      async uploadTemplateImage(id: number, kind: BadgeImageKind, file: Blob, filename: string): Promise<BadgeTemplate> {
        const form = new FormData()
        form.append('logo', file, filename)
        return (await request<Wrapped<BadgeTemplate>>('POST', `badge-templates/${id}/images/${kind}`, form)).data
      },
      async removeTemplateImage(id: number, kind: BadgeImageKind): Promise<BadgeTemplate> {
        return (await request<Wrapped<BadgeTemplate>>('DELETE', `badge-templates/${id}/images/${kind}`)).data
      },
      async list(projectId: number): Promise<Badge[]> {
        return (await request<Wrapped<Badge[]>>('GET', `projects/${projectId}/badges`)).data
      },
      async create(projectId: number, payload: BadgePayload): Promise<Badge> {
        return (await request<Wrapped<Badge>>('POST', `projects/${projectId}/badges`, payload)).data
      },
      /** Import d'une liste (500 personnes au plus) ; renvoie tous les badges du projet. */
      async import(projectId: number, badges: BadgePayload[], templateId: number | null): Promise<Badge[]> {
        return (await request<Wrapped<Badge[]>>('POST', `projects/${projectId}/badges`, { badges, badge_template_id: templateId })).data
      },
      async update(id: number, payload: BadgeUpdatePayload): Promise<Badge> {
        return (await request<Wrapped<Badge>>('PATCH', `badges/${id}`, payload)).data
      },
      async remove(id: number): Promise<void> {
        await request('DELETE', `badges/${id}`)
      },
      async uploadPhoto(id: number, file: Blob, filename: string): Promise<Badge> {
        const form = new FormData()
        form.append('logo', file, filename)
        return (await request<Wrapped<Badge>>('POST', `badges/${id}/photo`, form)).data
      },
      /** `cards` : une carte par page ; `sheet` : planche A4 de 10. */
      pdf(projectId: number, layout: 'cards' | 'sheet' = 'cards', ids: number[] = []): Promise<Blob> {
        const query = new URLSearchParams({ layout, ...(ids.length ? { ids: ids.join(',') } : {}) })
        return requestBlob(`projects/${projectId}/badges/pdf?${query.toString()}`)
      },
      async template(id: number): Promise<BadgeTemplate> {
        return (await request<Wrapped<BadgeTemplate>>('GET', `badge-templates/${id}`)).data
      },
      /** Modèles avec leurs compteurs (badges en cours, à imprimer). */
      async searchTemplates(filters: { search?: string; client_id?: number; project_id?: number } = {}): Promise<BadgeTemplate[]> {
        return (await request<Wrapped<BadgeTemplate[]>>('GET', 'badge-templates', undefined, { ...filters })).data
      },
      async duplicateTemplate(id: number): Promise<BadgeTemplate> {
        return (await request<Wrapped<BadgeTemplate>>('POST', `badge-templates/${id}/duplicate`)).data
      },
      /** Aperçu PDF d'une carte, avec une personne de l'annuaire ou une personne exemple. */
      templatePreview(id: number, holderId?: number): Promise<Blob> {
        return requestBlob(`badge-templates/${id}/preview${holderId ? `?holder_id=${holderId}` : ''}`)
      },
      /** Un badge « à imprimer » par personne ; celles qui en ont déjà un de ce modèle, ou parties, sont dans `skipped`. */
      assign(templateId: number, payload: { holder_ids: number[]; valid_until?: string | null; project_id?: number | null; client_id?: number | null }): Promise<BadgeAssignResult> {
        return request('POST', `badge-templates/${templateId}/assign`, payload)
      },
      all(filters: BadgeFilters = {}): Promise<{ data: Badge[]; meta: BadgeListMeta }> {
        return request('GET', 'badges', undefined, { ...filters })
      },
      async get(id: number): Promise<Badge> {
        return (await request<Wrapped<Badge>>('GET', `badges/${id}`)).data
      },
      async setStatus(ids: number[], status: BadgeStatus, note?: string | null): Promise<Badge[]> {
        return (await request<Wrapped<Badge[]>>('POST', 'badges/status', { ids, status, ...(note ? { note } : {}) })).data
      },
      /** Badge perdu ou abîmé : l'ancien passe à « perdu », un nouveau « à imprimer » avec le numéro suivant. */
      async replace(id: number, note?: string | null): Promise<Badge> {
        return (await request<Wrapped<Badge>>('POST', `badges/${id}/replace`, note ? { note } : {})).data
      },
      /** PDF : `card` (cartes CR80, recto puis verso), `a4` (planches, versos en miroir) ou `handover` (liste de remise). */
      file(ids: number[], format: BadgePdfFormat = 'card'): Promise<Blob> {
        return requestBlob(`badges/pdf?${new URLSearchParams({ ids: ids.join(','), format }).toString()}`)
      },
    },

    /** Stagiaires (`interns.*`) : fiche, activités, rapport de stage et attestation. */
    interns: {
      list(filters: InternFilters = {}): Promise<{ data: Intern[]; meta: { years: number[] } }> {
        return request('GET', 'interns', undefined, { ...filters })
      },
      async get(id: number): Promise<Intern> {
        return (await request<Wrapped<Intern>>('GET', `interns/${id}`)).data
      },
      async create(payload: InternPayload & Required<Pick<InternPayload, 'firstname' | 'lastname' | 'start_date' | 'end_date'>>): Promise<Intern> {
        return (await request<Wrapped<Intern>>('POST', 'interns', payload)).data
      },
      async update(id: number, payload: InternPayload): Promise<Intern> {
        return (await request<Wrapped<Intern>>('PATCH', `interns/${id}`, payload)).data
      },
      async remove(id: number): Promise<void> {
        await request('DELETE', `interns/${id}`)
      },
      async activities(id: number): Promise<InternActivities> {
        return (await request<Wrapped<InternActivities>>('GET', `interns/${id}/activities`)).data
      },
      async addActivity(id: number, payload: InternActivityPayload & Required<Pick<InternActivityPayload, 'date' | 'title'>>): Promise<InternActivity> {
        return (await request<Wrapped<InternActivity>>('POST', `interns/${id}/activities`, payload)).data
      },
      async updateActivity(activityId: number, payload: InternActivityPayload): Promise<InternActivity> {
        return (await request<Wrapped<InternActivity>>('PATCH', `intern-activities/${activityId}`, payload)).data
      },
      async removeActivity(activityId: number): Promise<void> {
        await request('DELETE', `intern-activities/${activityId}`)
      },
      /** Grille de la fiche d'évaluation (modèle ESP) : trois parties de cinq critères à quatre niveaux. */
      async evaluationGrid(): Promise<InternEvaluationSection[]> {
        return (await request<Wrapped<InternEvaluationSection[]>>('GET', 'interns/evaluation-grid')).data
      },
      /** PDF : `report` (rapport de stage), `certificate` (attestation) ou `evaluation` (fiche d'évaluation ESP). */
      pdf(id: number, type: 'report' | 'certificate' | 'evaluation' = 'report'): Promise<Blob> {
        return requestBlob(`interns/${id}/pdf?type=${type}`)
      },
    },

    /** Personnes qui portent un badge (`badges.*`). */
    badgeHolders: {
      list(filters: BadgeHolderFilters = {}): Promise<{ data: BadgeHolder[]; meta: { current_page: number; last_page: number; per_page: number; total: number } }> {
        return request('GET', 'badge-holders', undefined, { ...filters })
      },
      async get(id: number): Promise<BadgeHolder> {
        return (await request<Wrapped<BadgeHolder>>('GET', `badge-holders/${id}`)).data
      },
      async create(payload: BadgeHolderPayload & { lastname: string }): Promise<BadgeHolder> {
        return (await request<Wrapped<BadgeHolder>>('POST', 'badge-holders', payload)).data
      },
      async update(id: number, payload: BadgeHolderPayload): Promise<BadgeHolder> {
        return (await request<Wrapped<BadgeHolder>>('PATCH', `badge-holders/${id}`, payload)).data
      },
      async remove(id: number): Promise<void> {
        await request('DELETE', `badge-holders/${id}`)
      },
      /** Photo d'identité, recadrée au format 3:4 par le serveur. */
      async uploadPhoto(id: number, file: Blob, filename: string): Promise<BadgeHolder> {
        const form = new FormData()
        form.append('logo', file, filename)
        return (await request<Wrapped<BadgeHolder>>('POST', `badge-holders/${id}/photo`, form)).data
      },
      async removePhoto(id: number): Promise<BadgeHolder> {
        return (await request<Wrapped<BadgeHolder>>('DELETE', `badge-holders/${id}/photo`)).data
      },
      /** Import (1 000 lignes au plus) ; doublons laissés de côté, ou mis à jour avec `on_duplicate: 'update'`. */
      async import(payload: { rows: BadgeHolderPayload[]; client_id?: number | null; on_duplicate?: 'skip' | 'update'; template_id?: number | null }): Promise<BadgeHolderImportResult> {
        return (await request<Wrapped<BadgeHolderImportResult>>('POST', 'badge-holders/import', payload)).data
      },
      /** Fusionne le doublon `fromId` dans cette fiche (badges repris, champs vides complétés), puis le supprime. */
      async merge(id: number, fromId: number): Promise<BadgeHolder> {
        return (await request<Wrapped<BadgeHolder>>('POST', `badge-holders/${id}/merge`, { from_id: fromId })).data
      },
      /** Photos en lot, nommées par matricule (`M-0042.jpg`) ou par « Prénom Nom ». */
      async photos(files: Array<{ file: Blob; filename: string }>): Promise<{ matched: Array<{ file: string; holder_id: number; name: string }>; unmatched: string[] }> {
        const form = new FormData()
        for (const f of files) form.append('files[]', f.file, f.filename)
        return (await request<Wrapped<{ matched: Array<{ file: string; holder_id: number; name: string }>; unmatched: string[] }>>('POST', 'badge-holders/photos', form)).data
      },
    },

    /** Contrats de maintenance (`contracts.*`) et forfaits. */
    /** Photo principale d'un véhicule, d'un outil ou d'un projet (les autres photos sont des documents image de la fiche). */
    photos: {
      async upload<T extends PhotoRecordType>(type: T, id: number, file: Blob, filename: string): Promise<PhotoRecord<T>> {
        const form = new FormData()
        form.append('photo', file, filename)
        return (await request<Wrapped<PhotoRecord<T>>>('POST', `${type}/${id}/photo`, form)).data
      },
      async remove<T extends PhotoRecordType>(type: T, id: number): Promise<PhotoRecord<T>> {
        return (await request<Wrapped<PhotoRecord<T>>>('DELETE', `${type}/${id}/photo`)).data
      },
    },

    /** Rappels de proximité : chantiers avec des tâches ouvertes, fournisseurs avec du matériel à acheter. */
    nearbyPlaces: {
      async list(): Promise<NearbyPlace[]> {
        return (await request<Wrapped<NearbyPlace[]>>('GET', 'nearby-places')).data
      },
    },

    /** Outillage (`tools.*`) : outils liés aux articles, prêts, retours et rappels. */
    tools: {
      async list(filters: ToolFilters = {}): Promise<Tool[]> {
        const { mine, ...rest } = filters
        return (await request<Wrapped<Tool[]>>('GET', 'tools', undefined, { ...rest, ...(mine ? { mine: 1 } : {}) })).data
      },
      async options(): Promise<ToolOptions> {
        return (await request<Wrapped<ToolOptions>>('GET', 'tools/options')).data
      },
      async get(id: number): Promise<Tool> {
        return (await request<Wrapped<Tool>>('GET', `tools/${id}`)).data
      },
      async create(payload: ToolPayload): Promise<Tool> {
        return (await request<Wrapped<Tool>>('POST', 'tools', payload)).data
      },
      /** Plusieurs exemplaires d'un coup (2 à 50) : numéros suffixés -01, -02… */
      async createMany(payload: ToolPayload, count: number): Promise<Tool[]> {
        return (await request<Wrapped<Tool[]>>('POST', 'tools', { ...payload, count })).data
      },
      async update(id: number, payload: ToolPayload): Promise<Tool> {
        return (await request<Wrapped<Tool>>('PATCH', `tools/${id}`, payload)).data
      },
      async remove(id: number): Promise<void> {
        await request('DELETE', `tools/${id}`)
      },
      /** Prêts : `open` en cours, `late` en retard. */
      async loans(filters: ToolLoanFilters = {}): Promise<ToolLoan[]> {
        const { open, late, ...rest } = filters
        return (await request<Wrapped<ToolLoan[]>>('GET', 'tool-loans', undefined, { ...rest, ...(open ? { open: 1 } : {}), ...(late ? { late: 1 } : {}) })).data
      },
      async lend(id: number, payload: ToolLendPayload): Promise<Tool> {
        return (await request<Wrapped<Tool>>('POST', `tools/${id}/loans`, payload)).data
      },
      async updateLoan(id: number, loanId: number, payload: Pick<ToolLendPayload, 'due_on' | 'project_id' | 'borrower_phone' | 'notes'>): Promise<Tool> {
        return (await request<Wrapped<Tool>>('PATCH', `tools/${id}/loans/${loanId}`, payload)).data
      },
      async returnTool(id: number, loanId: number, payload: ToolReturnPayload = {}): Promise<Tool> {
        return (await request<Wrapped<Tool>>('POST', `tools/${id}/loans/${loanId}/return`, payload)).data
      },
      /** Rappel envoyé tout de suite à l'emprunteur (s'il a un compte). */
      async remind(id: number, loanId: number): Promise<Tool> {
        return (await request<Wrapped<Tool>>('POST', `tools/${id}/loans/${loanId}/remind`)).data
      },
      async removeLoan(id: number, loanId: number): Promise<Tool> {
        return (await request<Wrapped<Tool>>('DELETE', `tools/${id}/loans/${loanId}`)).data
      },
    },

    /** Parc automobile : véhicules et scooters, papiers, kilométrage, entretiens. */
    vehicles: {
      async list(filters: VehicleFilters = {}): Promise<Vehicle[]> {
        const { alerts, ...rest } = filters
        return (await request<Wrapped<Vehicle[]>>('GET', 'vehicles', undefined, { ...rest, ...(alerts ? { alerts: 1 } : {}) })).data
      },
      async options(): Promise<VehicleOptions> {
        return (await request<Wrapped<VehicleOptions>>('GET', 'vehicles/options')).data
      },
      async get(id: number): Promise<Vehicle> {
        return (await request<Wrapped<Vehicle>>('GET', `vehicles/${id}`)).data
      },
      async create(payload: VehiclePayload & { name: string; kind: Vehicle['kind']['value'] }): Promise<Vehicle> {
        return (await request<Wrapped<Vehicle>>('POST', 'vehicles', payload)).data
      },
      async update(id: number, payload: VehiclePayload): Promise<Vehicle> {
        return (await request<Wrapped<Vehicle>>('PATCH', `vehicles/${id}`, payload)).data
      },
      async remove(id: number): Promise<void> {
        await request('DELETE', `vehicles/${id}`)
      },
      async addPaper(id: number, payload: VehiclePaperPayload & { type: NonNullable<VehiclePaperPayload['type']> }): Promise<Vehicle> {
        return (await request<Wrapped<Vehicle>>('POST', `vehicles/${id}/papers`, payload)).data
      },
      async updatePaper(id: number, paperId: number, payload: VehiclePaperPayload): Promise<Vehicle> {
        return (await request<Wrapped<Vehicle>>('PATCH', `vehicles/${id}/papers/${paperId}`, payload)).data
      },
      async removePaper(id: number, paperId: number): Promise<Vehicle> {
        return (await request<Wrapped<Vehicle>>('DELETE', `vehicles/${id}/papers/${paperId}`)).data
      },
      /** Relevé du compteur (aussi par le conducteur attitré). */
      async addMileage(id: number, payload: VehicleMileagePayload): Promise<Vehicle> {
        return (await request<Wrapped<Vehicle>>('POST', `vehicles/${id}/mileages`, payload)).data
      },
      async removeMileage(id: number, mileageId: number): Promise<Vehicle> {
        return (await request<Wrapped<Vehicle>>('DELETE', `vehicles/${id}/mileages/${mileageId}`)).data
      },
      async addMaintenance(id: number, payload: VehicleMaintenancePayload & { type: NonNullable<VehicleMaintenancePayload['type']>; done_on: string }): Promise<Vehicle> {
        return (await request<Wrapped<Vehicle>>('POST', `vehicles/${id}/maintenances`, payload)).data
      },
      async updateMaintenance(id: number, maintenanceId: number, payload: VehicleMaintenancePayload): Promise<Vehicle> {
        return (await request<Wrapped<Vehicle>>('PATCH', `vehicles/${id}/maintenances/${maintenanceId}`, payload)).data
      },
      async removeMaintenance(id: number, maintenanceId: number): Promise<Vehicle> {
        return (await request<Wrapped<Vehicle>>('DELETE', `vehicles/${id}/maintenances/${maintenanceId}`)).data
      },
    },

    contracts: {
      list(filters: ContractFilters = {}): Promise<Paginated<Contract>> {
        const { due, ending, ...rest } = filters
        return request('GET', 'contracts', undefined, { ...rest, ...(due ? { due: 1 } : {}), ...(ending ? { ending: 1 } : {}) })
      },
      async get(id: number): Promise<Contract> {
        return (await request<Wrapped<Contract>>('GET', `contracts/${id}`)).data
      },
      async create(payload: ContractPayload & { client_id: number; title: string; start_date: string }): Promise<Contract> {
        return (await request<Wrapped<Contract>>('POST', 'contracts', payload)).data
      },
      async update(id: number, payload: ContractPayload): Promise<Contract> {
        return (await request<Wrapped<Contract>>('PATCH', `contracts/${id}`, payload)).data
      },
      async remove(id: number): Promise<void> {
        await request('DELETE', `contracts/${id}`)
      },
      /** Facture brouillon de la prochaine période. */
      async invoice(id: number): Promise<Invoice> {
        return (await request<Wrapped<Invoice>>('POST', `contracts/${id}/invoice`)).data
      },
      pdf(id: number): Promise<Blob> {
        return requestBlob(`contracts/${id}/pdf`)
      },
      async flatRates(clientId?: number): Promise<FlatRate[]> {
        return (await request<Wrapped<FlatRate[]>>('GET', 'flat-rates', undefined, clientId ? { client_id: clientId } : {})).data
      },
      async createFlatRate(payload: { designation: string; description?: string | null; unit?: string | null; price?: number; client_id?: number | null; article_id?: number | null }): Promise<FlatRate> {
        return (await request<Wrapped<FlatRate>>('POST', 'flat-rates', payload)).data
      },
      async updateFlatRate(id: number, payload: Partial<{ designation: string; description: string | null; unit: string | null; price: number; client_id: number | null }>): Promise<FlatRate> {
        return (await request<Wrapped<FlatRate>>('PATCH', `flat-rates/${id}`, payload)).data
      },
      async removeFlatRate(id: number): Promise<void> {
        await request('DELETE', `flat-rates/${id}`)
      },
    },

    /** Procès-verbaux de réception d'un chantier. */
    receptionReports: {
      async list(projectId: number): Promise<ReceptionReport[]> {
        return (await request<Wrapped<ReceptionReport[]>>('GET', `projects/${projectId}/reception-reports`)).data
      },
      async get(id: number): Promise<ReceptionReport> {
        return (await request<Wrapped<ReceptionReport>>('GET', `reception-reports/${id}`)).data
      },
      async create(projectId: number, payload: ReceptionReportPayload & { title: string; date: string }): Promise<ReceptionReport> {
        return (await request<Wrapped<ReceptionReport>>('POST', `projects/${projectId}/reception-reports`, payload)).data
      },
      async update(id: number, payload: ReceptionReportPayload): Promise<ReceptionReport> {
        return (await request<Wrapped<ReceptionReport>>('PATCH', `reception-reports/${id}`, payload)).data
      },
      async remove(id: number): Promise<void> {
        await request('DELETE', `reception-reports/${id}`)
      },
      async uploadLogo(id: number, party: ReceptionParty, file: Blob, filename: string): Promise<ReceptionReport> {
        const form = new FormData()
        form.append('logo', file, filename)
        return (await request<Wrapped<ReceptionReport>>('POST', `reception-reports/${id}/logos/${party}`, form)).data
      },
      async removeLogo(id: number, party: ReceptionParty): Promise<ReceptionReport> {
        return (await request<Wrapped<ReceptionReport>>('DELETE', `reception-reports/${id}/logos/${party}`)).data
      },
      pdf(id: number): Promise<Blob> {
        return requestBlob(`reception-reports/${id}/pdf`)
      },
    },

    /** Fil de commentaires d'une fiche : qui voit la fiche peut commenter. */
    comments: {
      /** Du plus ancien au plus récent ; avec `updatedSince`, les changements (suppressions comprises). */
      list(type: CommentableType, id: number, updatedSince?: string | null): Promise<{ data: Comment[]; meta: { server_time: string } }> {
        return request('GET', `${type}/${id}/comments`, undefined, updatedSince ? { updated_since: updatedSince } : {})
      },
      /**
       * Commentaires de toutes les fiches visibles d'un type, en quelques appels (copie hors ligne du mobile).
       * Une ancienne API ne connaît pas cette adresse et répond 404.
       */
      all(type: BulkCommentType): Promise<BulkComment[]> {
        return allPages((page) => request('GET', 'comments/all', undefined, { type, page }))
      },
      async create(type: CommentableType, id: number, payload: CommentPayload): Promise<Comment> {
        return (await request<Wrapped<Comment>>('POST', `${type}/${id}/comments`, payload)).data
      },
      /** L'auteur seulement ; les nouvelles mentions sont prévenues. */
      async update(commentId: number, payload: Partial<Omit<CommentPayload, 'client_uuid'>>): Promise<Comment> {
        return (await request<Wrapped<Comment>>('PATCH', `comments/${commentId}`, payload)).data
      },
      async remove(commentId: number): Promise<void> {
        await request('DELETE', `comments/${commentId}`)
      },
      /** Personnes qui voient la fiche, à mentionner avec @. */
      async mentionable(type: CommentableType, id: number): Promise<Mentionable[]> {
        return (await request<Wrapped<Mentionable[]>>('GET', `${type}/${id}/mentionable`)).data
      },
    },

    /** Informations temporaires (`tech_shares.*`) : effacées à l'expiration. */
    techShares: {
      list(filters: TechShareFilters = {}): Promise<SyncPaginated<TechShare>> {
        const { received, mine, ...rest } = filters
        return request('GET', 'tech-shares', undefined, { ...rest, ...(received ? { received: 1 } : {}), ...(mine ? { mine: 1 } : {}) })
      },
      async get(id: number): Promise<TechShare> {
        return (await request<Wrapped<TechShare>>('GET', `tech-shares/${id}`)).data
      },
      async create(payload: TechSharePayload & { title: string; recipients: number[] }): Promise<TechShare> {
        return (await request<Wrapped<TechShare>>('POST', 'tech-shares', payload)).data
      },
      async update(id: number, payload: Omit<TechSharePayload, 'client_uuid'>): Promise<TechShare> {
        return (await request<Wrapped<TechShare>>('PATCH', `tech-shares/${id}`, payload)).data
      },
      async remove(id: number): Promise<void> {
        await request('DELETE', `tech-shares/${id}`)
      },
      /** Le destinataire indique l'avoir lue. */
      async markRead(id: number): Promise<TechShare> {
        return (await request<Wrapped<TechShare>>('POST', `tech-shares/${id}/read`)).data
      },
      /** Efface tout de suite le contenu et les fichiers. */
      async expire(id: number): Promise<TechShare> {
        return (await request<Wrapped<TechShare>>('POST', `tech-shares/${id}/expire`)).data
      },
    },

    /** Demandes d'accès des techniciens (`tech_access_requests.*`). */
    accessRequests: {
      list(filters: TechAccessRequestFilters = {}): Promise<SyncPaginated<TechAccessRequest>> {
        const { pending, mine, ...rest } = filters
        return request('GET', 'tech-access-requests', undefined, { ...rest, ...(pending ? { pending: 1 } : {}), ...(mine ? { mine: 1 } : {}) })
      },
      async get(id: number): Promise<TechAccessRequest> {
        return (await request<Wrapped<TechAccessRequest>>('GET', `tech-access-requests/${id}`)).data
      },
      async create(payload: TechAccessRequestPayload): Promise<TechAccessRequest> {
        return (await request<Wrapped<TechAccessRequest>>('POST', 'tech-access-requests', payload)).data
      },
      /** Accepter (avec l'information à envoyer) ou refuser (avec la raison). */
      async decide(id: number, payload: AccessRequestDecision): Promise<TechAccessRequest> {
        return (await request<Wrapped<TechAccessRequest>>('POST', `tech-access-requests/${id}/decide`, payload)).data
      },
      async remove(id: number): Promise<void> {
        await request('DELETE', `tech-access-requests/${id}`)
      },
    },

    /** Boîte mail des demandes (`client_requests.update`). */
    inbox: {
      list(filters: { status?: 'new' | 'converted' | 'ignored' | 'all'; search?: string; page?: number } = {}): Promise<{ data: InboundEmail[]; meta: InboundEmailMeta }> {
        return request('GET', 'inbound-emails', undefined, { ...filters })
      },
      async get(id: number): Promise<InboundEmail> {
        return (await request<Wrapped<InboundEmail>>('GET', `inbound-emails/${id}`)).data
      },
      /** Relève la boîte tout de suite. */
      /** `failed` : e-mails illisibles, laissés non lus dans la boîte mail. */
      async fetch(): Promise<{ imported: number; skipped: number; failed: number }> {
        return (await request<Wrapped<{ imported: number; skipped: number; failed: number }>>('POST', 'inbound-emails/fetch')).data
      },
      async convert(id: number, payload: { client_id?: number | null; body?: string; priority?: Priority; assigned_to?: number | null } = {}): Promise<{ email: InboundEmail; request: ClientRequest }> {
        return (await request<Wrapped<{ email: InboundEmail; request: ClientRequest }>>('POST', `inbound-emails/${id}/convert`, payload)).data
      },
      async ignore(id: number, restore = false): Promise<InboundEmail> {
        return (await request<Wrapped<InboundEmail>>('POST', `inbound-emails/${id}/ignore`, restore ? { restore: true } : {})).data
      },
      attachment(id: number, index: number): Promise<Blob> {
        return requestBlob(`inbound-emails/${id}/attachments/${index}`)
      },
    },

    /** Liens d'une demande vers des tâches, factures, bordereaux, devis, projets. */
    clientRequestLinks: {
      async candidates(type: ClientRequestLinkType, search = ''): Promise<Array<{ id: number; label: string }>> {
        return (await request<Wrapped<Array<{ id: number; label: string }>>>('GET', 'client-request-link-candidates', undefined, { type, search })).data
      },
      async add(requestId: number, type: ClientRequestLinkType, id: number): Promise<ClientRequest> {
        return (await request<Wrapped<ClientRequest>>('POST', `client-requests/${requestId}/links`, { type, id })).data
      },
      async remove(linkId: number): Promise<ClientRequest> {
        return (await request<Wrapped<ClientRequest>>('DELETE', `client-request-links/${linkId}`)).data
      },
    },

    storageLocations: {
      /** Dans l'ordre de l'arbre (chaque parent suivi de ses sous-emplacements). */
      async list(all = false): Promise<StorageLocation[]> {
        return (await request<Wrapped<StorageLocation[]>>('GET', 'storage-locations', undefined, all ? { all: 1 } : undefined)).data
      },
      async get(id: number): Promise<StorageLocationDetail> {
        return (await request<Wrapped<StorageLocationDetail>>('GET', `storage-locations/${id}`)).data
      },
      async create(payload: StorageLocationPayload & { name: string }): Promise<StorageLocationDetail> {
        return (await request<Wrapped<StorageLocationDetail>>('POST', 'storage-locations', payload)).data
      },
      async update(id: number, payload: StorageLocationPayload): Promise<StorageLocationDetail> {
        return (await request<Wrapped<StorageLocationDetail>>('PATCH', `storage-locations/${id}`, payload)).data
      },
      async remove(id: number): Promise<void> {
        await request('DELETE', `storage-locations/${id}`)
      },
    },

    projects: {
      list(filters: ProjectFilters = {}): Promise<SyncPaginated<Project>> {
        return request('GET', 'projects', undefined, { ...filters })
      },
      /** Résumé du projet en PDF (sans montants pour qui ne voit pas les prix). */
      summaryPdf(id: number): Promise<Blob> {
        return requestBlob(`projects/${id}/summary-pdf`)
      },
      /** Fiche complète : notes, liens et documents. */
      async get(id: number): Promise<Project> {
        return (await request<Wrapped<Project>>('GET', `projects/${id}`)).data
      },
      async create(payload: ProjectPayload): Promise<Project> {
        return (await request<Wrapped<Project>>('POST', 'projects', payload)).data
      },
      async update(id: number, payload: Partial<Omit<ProjectPayload, 'client_uuid'>>): Promise<Project> {
        return (await request<Wrapped<Project>>('PATCH', `projects/${id}`, payload)).data
      },
      async remove(id: number): Promise<void> {
        await request('DELETE', `projects/${id}`)
      },
      async uploadLogo(id: number, file: Blob, filename = 'logo'): Promise<Project> {
        const form = new FormData()
        form.append('logo', file, filename)
        return (await request<Wrapped<Project>>('POST', `projects/${id}/logo`, form)).data
      },
      async removeLogo(id: number): Promise<Project> {
        return (await request<Wrapped<Project>>('DELETE', `projects/${id}/logo`)).data
      },
    },

    /** Outils pratiques (calculs, conversions) et leurs liens avec marques, fournisseurs et articles. */
    practicalTools: {
      async list(): Promise<PracticalToolInfo[]> {
        return (await request<Wrapped<PracticalToolInfo[]>>('GET', 'practical-tools')).data
      },
      /** Outils liés à une marque, un fournisseur ou un article. */
      async forRecord(type: PracticalToolLinkType, id: number): Promise<RecordPracticalTool[]> {
        return (await request<Wrapped<RecordPracticalTool[]>>('GET', `practical-tools/for/${type}/${id}`)).data
      },
      /** Lie l'outil à la fiche (`stock.update`) ; déjà lié, rien ne change. */
      async link(tool: string, type: PracticalToolLinkType, id: number): Promise<PracticalToolLink> {
        return (await request<Wrapped<PracticalToolLink>>('POST', `practical-tools/${tool}/links`, { type, id })).data
      },
      async unlink(linkId: number): Promise<void> {
        await request('DELETE', `practical-tool-links/${linkId}`)
      },
    },

    /** Contacts liés à un projet ou à un devis (un contact peut venir d'un autre client). */
    recordContacts: {
      async list(type: ContactableType, id: number): Promise<RecordContact[]> {
        return (await request<Wrapped<RecordContact[]>>('GET', `${type}/${id}/contacts`)).data
      },
      /** Contacts liés de toutes les fiches visibles d'un type (404 avec une ancienne API). */
      all(type: ContactableType): Promise<BulkRecordContact[]> {
        return allPages((page) => request('GET', 'record-contacts/all', undefined, { type, page }))
      },
      /** Lie le contact ; déjà lié, seul son rôle change. */
      async add(type: ContactableType, id: number, contactId: number, role?: string | null): Promise<RecordContact> {
        const payload = role === undefined ? { contact_id: contactId } : { contact_id: contactId, role }
        return (await request<Wrapped<RecordContact>>('POST', `${type}/${id}/contacts`, payload)).data
      },
      async setRole(linkId: number, role: string | null): Promise<RecordContact> {
        return (await request<Wrapped<RecordContact>>('PATCH', `record-contacts/${linkId}`, { role })).data
      },
      async order(type: ContactableType, id: number, ids: number[]): Promise<RecordContact[]> {
        return (await request<Wrapped<RecordContact[]>>('POST', `${type}/${id}/contacts/order`, { ids })).data
      },
      /** Retire le contact de la fiche (le contact reste). */
      async remove(linkId: number): Promise<void> {
        await request('DELETE', `record-contacts/${linkId}`)
      },
    },

    /** Notes de toute fiche (`clients`, `projects`). */
    notes: {
      async list(type: AttachableType, id: number): Promise<Note[]> {
        return (await request<Wrapped<Note[]>>('GET', `${type}/${id}/notes`)).data
      },
      async create(type: AttachableType, id: number, payload: NotePayload): Promise<Note> {
        return (await request<Wrapped<Note>>('POST', `${type}/${id}/notes`, payload)).data
      },
      async update(noteId: number, payload: Partial<Omit<NotePayload, 'client_uuid'>>): Promise<Note> {
        return (await request<Wrapped<Note>>('PATCH', `notes/${noteId}`, payload)).data
      },
      async remove(noteId: number): Promise<void> {
        await request('DELETE', `notes/${noteId}`)
      },
    },

    links: {
      async list(type: AttachableType, id: number): Promise<Link[]> {
        return (await request<Wrapped<Link[]>>('GET', `${type}/${id}/links`)).data
      },
      async create(type: AttachableType, id: number, payload: LinkPayload): Promise<Link> {
        return (await request<Wrapped<Link>>('POST', `${type}/${id}/links`, payload)).data
      },
      async update(linkId: number, payload: Partial<Omit<LinkPayload, 'client_uuid'>>): Promise<Link> {
        return (await request<Wrapped<Link>>('PATCH', `links/${linkId}`, payload)).data
      },
      async remove(linkId: number): Promise<void> {
        await request('DELETE', `links/${linkId}`)
      },
    },

    /** Imprimantes réseau (`printing.print`, `printing.scan` pour la liste ; réglages : `printing.manage`). */
    printers: {
      async list(): Promise<Printer[]> {
        return (await request<Wrapped<Printer[]>>('GET', 'printers')).data
      },
      async create(payload: PrinterPayload): Promise<Printer> {
        return (await request<Wrapped<Printer>>('POST', 'printers', payload)).data
      },
      async update(id: number, payload: Partial<PrinterPayload>): Promise<Printer> {
        return (await request<Wrapped<Printer>>('PATCH', `printers/${id}`, payload)).data
      },
      async remove(id: number): Promise<void> {
        await request('DELETE', `printers/${id}`)
      },
      /**
       * Impression par e-mail (`printing.print`) : un fichier (PDF généré par l'appli…) ou un document d'une fiche.
       * 1 à 10 exemplaires, 20 Mo au plus par envoi.
       */
      async print(id: number, source: { file: Blob; filename: string } | { documentId: number }, options: { copies?: number; name?: string } = {}): Promise<PrintJob> {
        const form = new FormData()
        if ('file' in source) form.append('file', source.file, source.filename)
        else form.append('document_id', String(source.documentId))
        if (options.copies) form.append('copies', String(options.copies))
        if (options.name) form.append('name', options.name)
        return (await request<Wrapped<PrintJob>>('POST', `printers/${id}/print`, form)).data
      },
      /** Page d'essai (`printing.manage`). */
      async test(id: number): Promise<PrintJob> {
        return (await request<Wrapped<PrintJob>>('POST', `printers/${id}/test`)).data
      },
      /** 50 dernières impressions (les siennes ; toutes avec `printing.manage`). */
      async jobs(printerId?: number): Promise<PrintJob[]> {
        return (await request<Wrapped<PrintJob[]>>('GET', 'print-jobs', undefined, { printer_id: printerId })).data
      },
    },

    /** Scans à classer (`printing.scan`) : reçus des imprimantes ou envoyés depuis le poste. */
    scans: {
      list(filters: ScanFilters = {}): Promise<{ data: Scan[]; meta: ScanMeta }> {
        return request('GET', 'scans', undefined, { ...filters })
      },
      async get(id: number): Promise<Scan> {
        return (await request<Wrapped<Scan>>('GET', `scans/${id}`)).data
      },
      /** Envoi depuis le poste : 20 fichiers au plus (PDF, JPEG, PNG, TIFF, WebP, HEIC ; 20 Mo chacun). */
      async upload(files: Array<{ file: Blob; filename: string }>, printerId?: number | null): Promise<Scan[]> {
        const form = new FormData()
        for (const f of files) form.append('files[]', f.file, f.filename)
        if (printerId) form.append('printer_id', String(printerId))
        return (await request<Wrapped<Scan[]>>('POST', 'scans', form)).data
      },
      /** Relève les imprimantes tout de suite. */
      async fetch(): Promise<ScanFetchResult> {
        return (await request<Wrapped<ScanFetchResult>>('POST', 'scans/fetch')).data
      },
      async update(id: number, payload: { name?: string; printer_id?: number | null }): Promise<Scan> {
        return (await request<Wrapped<Scan>>('PATCH', `scans/${id}`, payload)).data
      },
      /** Rattache le scan à une fiche, où il devient un document (il faut pouvoir modifier la fiche). */
      async attach(id: number, target: { type: AttachableType; id: number; name?: string | null }): Promise<{ scan: Scan; document: Document }> {
        return (await request<Wrapped<{ scan: Scan; document: Document }>>('POST', `scans/${id}/attach`, target)).data
      },
      async ignore(id: number, restore = false): Promise<Scan> {
        return (await request<Wrapped<Scan>>('POST', `scans/${id}/ignore`, restore ? { restore: true } : {})).data
      },
      async remove(id: number): Promise<void> {
        await request('DELETE', `scans/${id}`)
      },
      /** Contenu du fichier (privé), pour l'aperçu, le téléchargement ou l'impression. */
      file(scan: Pick<Scan, 'file_path'>): Promise<Blob> {
        return requestBlob(scan.file_path)
      },
    },

    documents: {
      async list(type: AttachableType, id: number): Promise<Document[]> {
        return (await request<Wrapped<Document[]>>('GET', `${type}/${id}/documents`)).data
      },
      /** 20 Mo au plus ; pas d'exécutable, de HTML ni de SVG. */
      async upload(type: AttachableType, id: number, file: Blob, filename: string, name?: string): Promise<Document> {
        const form = new FormData()
        form.append('file', file, filename)
        if (name) form.append('name', name)
        return (await request<Wrapped<Document>>('POST', `${type}/${id}/documents`, form)).data
      },
      /** Contenu du fichier (privé), à ouvrir ou enregistrer côté appli. */
      download(document: Pick<Document, 'download_path'>): Promise<Blob> {
        return requestBlob(document.download_path)
      },
      async remove(documentId: number): Promise<void> {
        await request('DELETE', `documents/${documentId}`)
      },
    },

    quotes: {
      list(filters: QuoteFilters = {}): Promise<SyncPaginated<Quote>> {
        return request('GET', 'quotes', undefined, { ...filters })
      },
      /** Devis complet : sections et lignes, totaux. */
      async get(id: number): Promise<Quote> {
        return (await request<Wrapped<Quote>>('GET', `quotes/${id}`)).data
      },
      async create(payload: QuotePayload): Promise<Quote> {
        return (await request<Wrapped<Quote>>('POST', 'quotes', payload)).data
      },
      async update(id: number, payload: Partial<Omit<QuotePayload, 'client_uuid'>>): Promise<Quote> {
        return (await request<Wrapped<Quote>>('PATCH', `quotes/${id}`, payload)).data
      },
      async remove(id: number): Promise<void> {
        await request('DELETE', `quotes/${id}`)
      },
      async setStatus(id: number, status: QuoteStatus): Promise<Quote> {
        return (await request<Wrapped<Quote>>('POST', `quotes/${id}/status`, { status })).data
      },
      async duplicate(id: number): Promise<Quote> {
        return (await request<Wrapped<Quote>>('POST', `quotes/${id}/duplicate`)).data
      },
      /** Ajoute des devis du même client au devis groupé ; renvoie le devis groupé à jour. */
      async addGrouped(groupId: number, quoteIds: number[]): Promise<Quote> {
        return (await request<Wrapped<Quote>>('POST', `quotes/${groupId}/grouped-quotes`, { quote_ids: quoteIds })).data
      },
      /** Retire un devis du devis groupé ; renvoie le devis groupé à jour. */
      async removeGrouped(groupId: number, quoteId: number): Promise<Quote> {
        return (await request<Wrapped<Quote>>('DELETE', `quotes/${groupId}/grouped-quotes/${quoteId}`)).data
      },
      /** Quantités déjà commandées par ligne du devis, et achats qui en reprennent des lignes. */
      async purchases(id: number): Promise<QuotePurchases> {
        return (await request<Wrapped<QuotePurchases>>('GET', `quotes/${id}/purchases`)).data
      },
      /** Commande des lignes du devis : ajoutées à un achat en brouillon, ou dans un nouvel achat chez un fournisseur. */
      async toPurchase(id: number, payload: QuotePurchasePayload): Promise<Purchase> {
        return (await request<Wrapped<Purchase>>('POST', `quotes/${id}/purchases`, payload)).data
      },
      /**
       * Commande des lignes du devis réparties par fournisseur de l'article : un achat en brouillon par fournisseur
       * (complété s'il reprend déjà ce devis). Forfaits et lignes sans fournisseur refusés.
       */
      async toPurchases(id: number, lines: QuotePurchasePayload['lines']): Promise<{ purchases: Purchase[]; created: number }> {
        const res = await request<{ data: Purchase[]; meta: { created: number } }>('POST', `quotes/${id}/purchases`, { lines })
        return { purchases: res.data, created: res.meta?.created ?? 0 }
      },
      /** Crée les appareils du chantier du projet depuis les lignes du devis (seul le reste de chaque ligne). */
      async toSite(id: number, payload: QuoteSitePayload): Promise<{ site: Site; created: number }> {
        const res = await request<Wrapped<Site> & { meta: { created: number } }>('POST', `quotes/${id}/site-equipment`, payload)
        return { site: res.data, created: res.meta?.created ?? 0 }
      },
      /**
       * PDF du devis (logo, banque, signature et cachet).
       * `neutral` : version neutre ou non pour ce téléchargement ; sans valeur, le réglage du devis.
       * `tracking` : avec (par défaut) ou sans la feuille de suivi « Déposé / Payé » en fin de document.
       * `proposal` : la proposition technique à la suite du devis, dans le même PDF.
       * `withoutTotal` : sans le tableau des totaux (total HT, taxe, total général) ni la feuille de suivi.
       */
      pdf(id: number, neutral?: boolean, tracking?: boolean, proposal?: boolean, withoutTotal?: boolean): Promise<Blob> {
        const params = new URLSearchParams()
        if (neutral !== undefined) params.set('neutral', neutral ? '1' : '0')
        if (tracking !== undefined) params.set('tracking', tracking ? '1' : '0')
        if (proposal) params.set('proposal', '1')
        if (withoutTotal) params.set('without_total', '1')
        const query = params.toString()
        return requestBlob(`quotes/${id}/pdf${query ? `?${query}` : ''}`)
      },
      /** Copie signée par le client : le devis passe à « Accepté ». */
      async uploadSignedCopy(id: number, file: Blob, filename: string): Promise<Quote> {
        const form = new FormData()
        form.append('file', file, filename)
        return (await request<Wrapped<Quote>>('POST', `quotes/${id}/signed-copy`, form)).data
      },
      async addSection(id: number, payload: { title: string; is_visible?: boolean }): Promise<Quote> {
        return (await request<Wrapped<Quote>>('POST', `quotes/${id}/sections`, payload)).data
      },
      async updateSection(sectionId: number, payload: { title?: string; is_visible?: boolean }): Promise<Quote> {
        return (await request<Wrapped<Quote>>('PATCH', `quote-sections/${sectionId}`, payload)).data
      },
      /**
       * Duplique une section et son contenu : dans le même devis (juste après, « (copie) ») sans `quoteIds`,
       * sinon à la fin de chacun de ces devis (brouillon ou envoyé). Renvoie le devis d'origine et les copies.
       */
      async duplicateSection(sectionId: number, quoteIds: number[] = []): Promise<{ quote: Quote; copiedTo: QuoteSectionCopy[] }> {
        const body = await request<Wrapped<Quote> & { meta?: { copied_to?: QuoteSectionCopy[] } }>(
          'POST',
          `quote-sections/${sectionId}/duplicate`,
          quoteIds.length ? { quote_ids: quoteIds } : {},
        )
        return { quote: body.data, copiedTo: body.meta?.copied_to ?? [] }
      },
      async removeSection(sectionId: number): Promise<Quote> {
        return (await request<Wrapped<Quote>>('DELETE', `quote-sections/${sectionId}`)).data
      },
      async orderSections(id: number, ids: number[]): Promise<Quote> {
        return (await request<Wrapped<Quote>>('POST', `quotes/${id}/sections/order`, { ids })).data
      },
      async addLine(sectionId: number, payload: QuoteLinePayload): Promise<Quote> {
        return (await request<Wrapped<Quote>>('POST', `quote-sections/${sectionId}/lines`, payload)).data
      },
      /** Lie la ligne à un article du stock (null : la délie) sans changer la ligne ; possible sur un devis accepté. */
      async linkArticle(lineId: number, articleId: number | null): Promise<Quote> {
        return (await request<Wrapped<Quote>>('PATCH', `quote-lines/${lineId}/article`, { article_id: articleId })).data
      },
      /** Lie les lignes sans article aux articles de même référence (ou désignation). */
      async linkArticles(id: number): Promise<{ quote: Quote; linked: number; message: string }> {
        const r = await request<{ data: Quote; linked: number; message: string }>('POST', `quotes/${id}/link-articles`)
        return { quote: r.data, linked: r.linked, message: r.message }
      },
      async updateLine(lineId: number, payload: Partial<QuoteLinePayload>): Promise<Quote> {
        return (await request<Wrapped<Quote>>('PATCH', `quote-lines/${lineId}`, payload)).data
      },
      async removeLine(lineId: number): Promise<Quote> {
        return (await request<Wrapped<Quote>>('DELETE', `quote-lines/${lineId}`)).data
      },
      async orderLines(sectionId: number, ids: number[]): Promise<Quote> {
        return (await request<Wrapped<Quote>>('POST', `quote-sections/${sectionId}/lines/order`, { ids })).data
      },
      /** Texte de proposition technique d'une section (modifiable même sur un devis accepté). */
      async setSectionProposal(sectionId: number, proposal: string | null): Promise<Quote> {
        return (await request<Wrapped<Quote>>('PATCH', `quote-sections/${sectionId}`, { proposal })).data
      },
      /**
       * Quantitatif du devis, sans prix ni forfaits (main-d'œuvre) : toutes les sections visibles
       * (avec un récapitulatif), ou une seule avec `sectionId`. PDF par défaut, ou CSV pour un tableur.
       */
      quantities(id: number, options: { format?: 'pdf' | 'csv'; sectionId?: number; neutral?: boolean } = {}): Promise<Blob> {
        const params = new URLSearchParams()
        if (options.format) params.set('format', options.format)
        if (options.sectionId !== undefined) params.set('section_id', String(options.sectionId))
        if (options.neutral !== undefined) params.set('neutral', options.neutral ? '1' : '0')
        const query = params.toString()
        return requestBlob(`quotes/${id}/quantities${query ? `?${query}` : ''}`)
      },
      /** PDF de la proposition technique. */
      proposalPdf(id: number): Promise<Blob> {
        return requestBlob(`quotes/${id}/proposal-pdf`)
      },
      /** Insère un modèle : dans une section existante, ou dans une nouvelle section à son nom. */
      async insertTemplate(id: number, templateId: number, sectionId?: number): Promise<Quote> {
        return (await request<Wrapped<Quote>>('POST', `quotes/${id}/insert-template`, { template_id: templateId, quote_section_id: sectionId })).data
      },
      async addDeposit(id: number, payload: QuoteDepositPayload): Promise<Quote> {
        return (await request<Wrapped<Quote>>('POST', `quotes/${id}/deposits`, payload)).data
      },
      async updateDeposit(depositId: number, payload: QuoteDepositPayload): Promise<Quote> {
        return (await request<Wrapped<Quote>>('PATCH', `quote-deposits/${depositId}`, payload)).data
      },
      async removeDeposit(depositId: number): Promise<Quote> {
        return (await request<Wrapped<Quote>>('DELETE', `quote-deposits/${depositId}`)).data
      },
      /** Dépense réelle (`costs.view`), avec justificatif facultatif. */
      async addExpense(id: number, payload: QuoteExpensePayload, file?: Blob, filename?: string): Promise<Quote> {
        return (await request<Wrapped<Quote>>('POST', `quotes/${id}/expenses`, toForm(payload, file, filename))).data
      },
      async updateExpense(expenseId: number, payload: Partial<QuoteExpensePayload>, file?: Blob, filename?: string): Promise<Quote> {
        return (await request<Wrapped<Quote>>('POST', `quote-expenses/${expenseId}`, toForm(payload, file, filename))).data
      },
      async removeExpense(expenseId: number): Promise<Quote> {
        return (await request<Wrapped<Quote>>('DELETE', `quote-expenses/${expenseId}`)).data
      },
      async addDeliveryNote(id: number, payload: DeliveryNotePayload = {}): Promise<Quote> {
        return (await request<Wrapped<Quote>>('POST', `quotes/${id}/delivery-notes`, payload)).data
      },
      async updateDeliveryNote(noteId: number, payload: DeliveryNotePayload): Promise<Quote> {
        return (await request<Wrapped<Quote>>('PATCH', `delivery-notes/${noteId}`, payload)).data
      },
      async removeDeliveryNote(noteId: number): Promise<Quote> {
        return (await request<Wrapped<Quote>>('DELETE', `delivery-notes/${noteId}`)).data
      },
      /** Matériel livré : les lignes liées à un article sortent du stock (tout ou rien). */
      async releaseDeliveryNote(noteId: number): Promise<Quote> {
        return (await request<Wrapped<Quote>>('POST', `delivery-notes/${noteId}/release`)).data
      },
      /** Annule la sortie : les articles reviennent en stock. */
      async restockDeliveryNote(noteId: number): Promise<Quote> {
        return (await request<Wrapped<Quote>>('POST', `delivery-notes/${noteId}/restock`)).data
      },
      deliveryNotePdf(noteId: number): Promise<Blob> {
        return requestBlob(`delivery-notes/${noteId}/pdf`)
      },
      /**
       * Destinataires proposés (contacts liés au devis d'abord, puis client et ses contacts), objet et message.
       * `document: 'proposal'` : pour envoyer la proposition technique seule.
       */
      async emailDraft(id: number, document: QuoteEmailDocument = 'quote'): Promise<QuoteEmailDraft> {
        return (await request<Wrapped<QuoteEmailDraft>>('GET', `quotes/${id}/email-draft${document === 'proposal' ? '?document=proposal' : ''}`)).data
      },
      /** Lignes retirées du quantitatif (`hidden`) ; les autres y sont. Possible même sur un devis accepté. */
      async setQuantitiesLines(id: number, hidden: number[]): Promise<Quote> {
        return (await request<Wrapped<Quote>>('POST', `quotes/${id}/quantities/lines`, { hidden })).data
      },
      /** Envoie le devis par e-mail avec son PDF (un brouillon passe à « Envoyé »), ou la proposition seule (`document: 'proposal'`). */
      async send(id: number, payload: QuoteSendPayload): Promise<Quote> {
        return sendEmail<Quote>(`quotes/${id}/send`, payload)
      },
    },

    /** Espace client, côté équipe : accès (`users.manage`), ce qui est montré, réponses aux questions. */
    clientPortal: {
      async get(clientId: number): Promise<ClientPortalSettings> {
        return (await request<Wrapped<ClientPortalSettings>>('GET', `clients/${clientId}/portal`)).data
      },
      async invite(clientId: number, payload: { name: string; email: string; contact_id?: number | null }): Promise<ClientPortalInvitation> {
        return (await request<Wrapped<ClientPortalInvitation>>('POST', `clients/${clientId}/portal-accounts`, payload)).data
      },
      /** Nouveau lien ; le précédent ne marche plus. */
      async reinvite(accountId: number): Promise<ClientPortalInvitation> {
        return (await request<Wrapped<ClientPortalInvitation>>('POST', `portal-accounts/${accountId}/invite`)).data
      },
      async update(accountId: number, payload: { name?: string; is_active?: boolean }): Promise<ClientPortalAccount> {
        return (await request<Wrapped<ClientPortalAccount>>('PATCH', `portal-accounts/${accountId}`, payload)).data
      },
      async remove(accountId: number): Promise<void> {
        await request('DELETE', `portal-accounts/${accountId}`)
      },
      async setVisible(type: ClientVisibleType, id: number, visible: boolean): Promise<boolean> {
        return (await request<Wrapped<{ client_visible: boolean }>>('PUT', `client-visibility/${type}/${id}`, { visible })).data.client_visible
      },
      async messages(quoteId: number): Promise<PortalMessage[]> {
        return (await request<Wrapped<PortalMessage[]>>('GET', `quotes/${quoteId}/client-messages`)).data
      },
      async reply(quoteId: number, body: string): Promise<PortalMessage[]> {
        return (await request<Wrapped<PortalMessage[]>>('POST', `quotes/${quoteId}/client-messages`, { body })).data
      },
    },

    /** Espace client, côté client : à utiliser avec un client d'API à part, qui garde son propre jeton. */
    portal: {
      async login(email: string, password: string): Promise<PortalAccount> {
        const session = await request<{ token: string; account: PortalAccount }>('POST', 'portal/auth/login', { email, password })
        await options.storage.set(session.token)
        return session.account
      },
      /** Invitation ou mot de passe oublié : choisit le mot de passe et connecte. */
      async setPassword(payload: { token: string; password: string; password_confirmation: string }): Promise<PortalAccount> {
        const session = await request<{ token: string; account: PortalAccount }>('POST', 'portal/auth/password', payload)
        await options.storage.set(session.token)
        return session.account
      },
      async forgotPassword(email: string): Promise<string> {
        return (await request<{ message: string }>('POST', 'portal/auth/forgot-password', { email })).message
      },
      async logout(): Promise<void> {
        try {
          await request('POST', 'portal/auth/logout')
        } finally {
          await options.storage.set(null)
        }
      },
      async me(): Promise<PortalAccount> {
        return (await request<Wrapped<PortalAccount>>('GET', 'portal/me')).data
      },
      async overview(): Promise<PortalOverview> {
        return (await request<Wrapped<PortalOverview>>('GET', 'portal/overview')).data
      },
      async project(id: number): Promise<PortalProject> {
        return (await request<Wrapped<PortalProject>>('GET', `portal/projects/${id}`)).data
      },
      async quote(id: number): Promise<PortalQuote> {
        return (await request<Wrapped<PortalQuote>>('GET', `portal/quotes/${id}`)).data
      },
      async ask(quoteId: number, body: string): Promise<PortalMessage[]> {
        return (await request<Wrapped<PortalMessage[]>>('POST', `portal/quotes/${quoteId}/messages`, { body })).data
      },
      file(kind: PortalFile, id: number): Promise<Blob> {
        return requestBlob(`portal/${kind}/${id}/${kind === 'documents' ? 'download' : 'pdf'}`)
      },
    },

    /** Relevés de factures (`invoices.*`) : grouper des factures émises d'un client, sans les changer. */
    invoiceStatements: {
      list(filters: { client_id?: number; search?: string; page?: number; per_page?: number } = {}): Promise<Paginated<InvoiceStatement>> {
        return request('GET', 'invoice-statements', undefined, { ...filters })
      },
      async get(id: number): Promise<InvoiceStatement> {
        return (await request<Wrapped<InvoiceStatement>>('GET', `invoice-statements/${id}`)).data
      },
      async create(payload: InvoiceStatementPayload): Promise<InvoiceStatement> {
        return (await request<Wrapped<InvoiceStatement>>('POST', 'invoice-statements', payload)).data
      },
      async update(id: number, payload: InvoiceStatementUpdatePayload): Promise<InvoiceStatement> {
        return (await request<Wrapped<InvoiceStatement>>('PATCH', `invoice-statements/${id}`, payload)).data
      },
      /** Le relevé seul : ses factures ne changent pas. */
      async remove(id: number): Promise<void> {
        await request('DELETE', `invoice-statements/${id}`)
      },
      /** `details` : chaque facture à la suite de la liste (par défaut). */
      pdf(id: number, details = true): Promise<Blob> {
        return requestBlob(`invoice-statements/${id}/pdf${details ? '' : '?details=0'}`)
      },
      async emailDraft(id: number): Promise<QuoteEmailDraft> {
        return (await request<Wrapped<QuoteEmailDraft>>('GET', `invoice-statements/${id}/email-draft`)).data
      },
      async send(id: number, payload: Omit<QuoteSendPayload, 'attach_proposal' | 'document'>): Promise<InvoiceStatement> {
        return sendEmail<InvoiceStatement>(`invoice-statements/${id}/send`, payload)
      },
      /** Déduit des factures les acomptes déjà payés sur leurs devis. */
      async deductDeposits(id: number): Promise<InvoiceStatement> {
        return (await request<Wrapped<InvoiceStatement>>('POST', `invoice-statements/${id}/deduct-deposits`)).data
      },
      /** Règlement global, réparti de la facture la plus ancienne à la plus récente. */
      async addPayment(id: number, payload: InvoicePaymentPayload): Promise<InvoiceStatement> {
        return (await request<Wrapped<InvoiceStatement>>('POST', `invoice-statements/${id}/payments`, payload)).data
      },
    },

    /** Factures et paiements : `invoices.*` ; émission et annulation : `invoices.issue`. */
    invoices: {
      list(filters: InvoiceFilters = {}): Promise<SyncPaginated<Invoice>> {
        const { unpaid, overdue, ...rest } = filters
        return request('GET', 'invoices', undefined, { ...rest, ...(unpaid ? { unpaid: 1 } : {}), ...(overdue ? { overdue: 1 } : {}) })
      },
      async summary(): Promise<InvoiceSummary> {
        return (await request<Wrapped<InvoiceSummary>>('GET', 'invoices/summary')).data
      },
      async get(id: number): Promise<Invoice> {
        return (await request<Wrapped<Invoice>>('GET', `invoices/${id}`)).data
      },
      /** Devis acceptés du client avec un reste à facturer, pour une facture groupée. */
      async groupableQuotes(clientId: number): Promise<GroupableQuote[]> {
        return (await request<Wrapped<GroupableQuote[]>>('GET', 'invoices/groupable-quotes', undefined, { client_id: clientId })).data
      },
      /** Crée un brouillon (sans numéro). */
      async create(payload: InvoiceCreatePayload): Promise<Invoice> {
        return (await request<Wrapped<Invoice>>('POST', 'invoices', payload)).data
      },
      /** Brouillon : tout ; facture émise : `notes` seulement. */
      async update(id: number, payload: InvoicePayload): Promise<Invoice> {
        return (await request<Wrapped<Invoice>>('PATCH', `invoices/${id}`, payload)).data
      },
      /** Brouillon seulement. */
      async remove(id: number): Promise<void> {
        await request('DELETE', `invoices/${id}`)
      },
      async addLine(id: number, payload: InvoiceLinePayload): Promise<Invoice> {
        return (await request<Wrapped<Invoice>>('POST', `invoices/${id}/lines`, payload)).data
      },
      async updateLine(lineId: number, payload: Partial<InvoiceLinePayload>): Promise<Invoice> {
        return (await request<Wrapped<Invoice>>('PATCH', `invoice-lines/${lineId}`, payload)).data
      },
      async removeLine(lineId: number): Promise<Invoice> {
        return (await request<Wrapped<Invoice>>('DELETE', `invoice-lines/${lineId}`)).data
      },
      /** Attribue le numéro FAC et verrouille la facture ; échéance à 30 jours par défaut. */
      async issue(id: number, payload: { issued_at?: string; due_at?: string | null } = {}): Promise<Invoice> {
        return (await request<Wrapped<Invoice>>('POST', `invoices/${id}/issue`, payload)).data
      },
      async cancel(id: number): Promise<Invoice> {
        return (await request<Wrapped<Invoice>>('POST', `invoices/${id}/cancel`)).data
      },
      /** Déduit les acomptes déjà payés sur le devis (facture émise). */
      async deductDeposits(id: number): Promise<Invoice> {
        return (await request<Wrapped<Invoice>>('POST', `invoices/${id}/deduct-deposits`)).data
      },
      async addPayment(id: number, payload: InvoicePaymentPayload): Promise<Invoice> {
        return (await request<Wrapped<Invoice>>('POST', `invoices/${id}/payments`, payload)).data
      },
      async removePayment(paymentId: number): Promise<Invoice> {
        return (await request<Wrapped<Invoice>>('DELETE', `invoice-payments/${paymentId}`)).data
      },
      /**
       * PDF de la facture ; `tracking` : avec (par défaut) ou sans la feuille de suivi « Déposé / Payé ».
       * `options.withoutTotal` : sans le tableau des totaux (total général, reste à payer) ni la feuille de suivi ;
       * `options.proposal` : la proposition technique du devis facturé à la suite.
       */
      pdf(id: number, tracking?: boolean, options: { withoutTotal?: boolean; proposal?: boolean } = {}): Promise<Blob> {
        const params = new URLSearchParams()
        if (tracking !== undefined) params.set('tracking', tracking ? '1' : '0')
        if (options.proposal) params.set('proposal', '1')
        if (options.withoutTotal) params.set('without_total', '1')
        const query = params.toString()
        return requestBlob(`invoices/${id}/pdf${query ? `?${query}` : ''}`)
      },
      async emailDraft(id: number): Promise<QuoteEmailDraft> {
        return (await request<Wrapped<QuoteEmailDraft>>('GET', `invoices/${id}/email-draft`)).data
      },
      async send(id: number, payload: Omit<QuoteSendPayload, 'attach_proposal'>): Promise<Invoice> {
        return sendEmail<Invoice>(`invoices/${id}/send`, payload)
      },
      /** Relance suivante proposée (`level` : numéro de la relance). */
      async reminderDraft(id: number): Promise<QuoteEmailDraft & { level: number }> {
        return (await request<Wrapped<QuoteEmailDraft & { level: number }>>('GET', `invoices/${id}/reminder-draft`)).data
      },
      async remind(id: number, payload: Omit<QuoteSendPayload, 'attach_proposal'>): Promise<Invoice> {
        return sendEmail<Invoice>(`invoices/${id}/remind`, payload)
      },
      /** Avoir : `amount` absent = tout ce qui reste à annuler. */
      async createCreditNote(id: number, payload: { reason: string; amount?: number; issued_at?: string }): Promise<{ id: number; number: string; amount: number }> {
        return (await request<Wrapped<{ id: number; number: string; amount: number }>>('POST', `invoices/${id}/credit-notes`, payload)).data
      },
      creditNotePdf(creditNoteId: number): Promise<Blob> {
        return requestBlob(`credit-notes/${creditNoteId}/pdf`)
      },
      /** Échéancier des encaissements attendus (factures, acomptes, contrats). */
      async schedule(months = 6): Promise<{ data: ScheduleItem[]; meta: { total: number; overdue: number } }> {
        return request('GET', 'invoices/schedule', undefined, { months })
      },
    },

    brands: {
      async list(search?: string): Promise<Brand[]> {
        return (await request<Wrapped<Brand[]>>('GET', 'brands', undefined, { search })).data
      },
      async get(id: number): Promise<Brand> {
        return (await request<Wrapped<Brand>>('GET', `brands/${id}`)).data
      },
      async uploadLogo(id: number, file: Blob, filename = 'logo'): Promise<Brand> {
        const form = new FormData()
        form.append('logo', file, filename)
        return (await request<Wrapped<Brand>>('POST', `brands/${id}/logo`, form)).data
      },
      async removeLogo(id: number): Promise<Brand> {
        return (await request<Wrapped<Brand>>('DELETE', `brands/${id}/logo`)).data
      },
      async create(payload: { name: string; description?: string | null; website?: string | null }): Promise<Brand> {
        return (await request<Wrapped<Brand>>('POST', 'brands', payload)).data
      },
      async update(id: number, payload: { name?: string; description?: string | null; website?: string | null }): Promise<Brand> {
        return (await request<Wrapped<Brand>>('PATCH', `brands/${id}`, payload)).data
      },
      /** Refusé tant que la marque a des articles. */
      async remove(id: number): Promise<void> {
        await request('DELETE', `brands/${id}`)
      },
    },

    providers: {
      list(filters: SyncFilters & { search?: string } = {}): Promise<SyncPaginated<Provider>> {
        return request('GET', 'providers', undefined, { ...filters })
      },
      async get(id: number): Promise<Provider> {
        return (await request<Wrapped<Provider>>('GET', `providers/${id}`)).data
      },
      async uploadLogo(id: number, file: Blob, filename = 'logo'): Promise<Provider> {
        const form = new FormData()
        form.append('logo', file, filename)
        return (await request<Wrapped<Provider>>('POST', `providers/${id}/logo`, form)).data
      },
      async removeLogo(id: number): Promise<Provider> {
        return (await request<Wrapped<Provider>>('DELETE', `providers/${id}/logo`)).data
      },
      async create(payload: ProviderPayload & { name: string }): Promise<Provider> {
        return (await request<Wrapped<Provider>>('POST', 'providers', payload)).data
      },
      async update(id: number, payload: ProviderPayload): Promise<Provider> {
        return (await request<Wrapped<Provider>>('PATCH', `providers/${id}`, payload)).data
      },
      async remove(id: number): Promise<void> {
        await request('DELETE', `providers/${id}`)
      },
    },

    /** Articles du stock : quantité changée seulement par les mouvements (`stock.move`). */
    articles: {
      list(filters: ArticleFilters = {}): Promise<SyncPaginated<Article>> {
        const { low, active, nested, ...rest } = filters
        return request('GET', 'articles', undefined, {
          ...rest,
          ...(low ? { low: 1 } : {}),
          ...(nested ? { nested: 1 } : {}),
          ...(active === undefined ? {} : { active: active === 'all' ? 'all' : active ? 1 : 0 }),
        })
      },
      async summary(): Promise<StockSummary> {
        return (await request<Wrapped<StockSummary>>('GET', 'articles/summary')).data
      },
      /** Paramètres du coût des articles achetés à l'étranger (`costs.view`), pour l'aperçu du formulaire. */
      async importCosts(): Promise<ImportCostParameters> {
        return (await request<Wrapped<ImportCostParameters>>('GET', 'articles/import-costs')).data
      },
      /** Fiche : articles liés et 50 derniers mouvements. */
      async get(id: number): Promise<Article> {
        return (await request<Wrapped<Article>>('GET', `articles/${id}`)).data
      },
      /** Code-barres ou référence exacte (scan). */
      async findByBarcode(code: string): Promise<Article | null> {
        const result = await request<SyncPaginated<Article>>('GET', 'articles', undefined, { barcode: code, active: 'all' })
        return result.data[0] ?? null
      },
      async create(payload: ArticlePayload & { designation: string }): Promise<Article> {
        return (await request<Wrapped<Article>>('POST', 'articles', payload)).data
      },
      async update(id: number, payload: ArticlePayload): Promise<Article> {
        return (await request<Wrapped<Article>>('PATCH', `articles/${id}`, payload)).data
      },
      async remove(id: number): Promise<void> {
        await request('DELETE', `articles/${id}`)
      },
      /** Copie l'article (sans son image ni sa quantité en stock, qui démarre à 0). */
      async duplicate(id: number): Promise<Article> {
        return (await request<Wrapped<Article>>('POST', `articles/${id}/duplicate`)).data
      },
      async uploadImage(id: number, file: Blob, filename = 'image'): Promise<Article> {
        const form = new FormData()
        form.append('image', file, filename)
        return (await request<Wrapped<Article>>('POST', `articles/${id}/image`, form)).data
      },
      async removeImage(id: number): Promise<Article> {
        return (await request<Wrapped<Article>>('DELETE', `articles/${id}/image`)).data
      },
      /** Fichier de l'image de l'article (pour la retoucher dans l'éditeur d'image). */
      image(id: number): Promise<Blob> {
        return requestBlob(`articles/${id}/image`)
      },
      async setDependencies(id: number, items: Array<{ article_id: number; quantity: number }>): Promise<Article> {
        return (await request<Wrapped<Article>>('PUT', `articles/${id}/dependencies`, { items })).data
      },
      /** Entrée, sortie ou inventaire ; renvoie l'article à jour. */
      async move(id: number, payload: StockMovementPayload): Promise<Article> {
        return (await request<Wrapped<Article>>('POST', `articles/${id}/movements`, payload)).data
      },
      movements(filters: { article_id?: number; project_id?: number; type?: string; condition?: StockCondition; from?: string; to?: string; search?: string; page?: number; per_page?: number } = {}): Promise<Paginated<StockMovement>> {
        return request('GET', 'stock-movements', undefined, { ...filters })
      },
    },

    /** Fournisseurs d'un article (offres) : le principal en tête ; son prix est le coût de l'article. */
    articleOffers: {
      async list(articleId: number): Promise<ArticleOffer[]> {
        return (await request<Wrapped<ArticleOffer[]>>('GET', `articles/${articleId}/providers`)).data
      },
      /** Articles que vend un fournisseur (principal ou non). */
      async forProvider(providerId: number): Promise<ArticleOffer[]> {
        return (await request<Wrapped<ArticleOffer[]>>('GET', `providers/${providerId}/articles`)).data
      },
      async create(articleId: number, payload: ArticleOfferPayload & { provider_id: number }): Promise<ArticleOffer> {
        return (await request<Wrapped<ArticleOffer>>('POST', `articles/${articleId}/providers`, payload)).data
      },
      async update(id: number, payload: ArticleOfferPayload): Promise<ArticleOffer> {
        return (await request<Wrapped<ArticleOffer>>('PATCH', `article-providers/${id}`, payload)).data
      },
      /** Devient le fournisseur principal ; son prix devient le coût de l'article. */
      async makePreferred(id: number): Promise<ArticleOffer> {
        return (await request<Wrapped<ArticleOffer>>('POST', `article-providers/${id}/preferred`)).data
      },
      async remove(id: number): Promise<void> {
        await request('DELETE', `article-providers/${id}`)
      },
    },

    /** Achats : brouillon → (demande de prix) → commandé → reçu en partie → reçu ; paiements au fournisseur. */
    purchases: {
      list(filters: PurchaseFilters = {}): Promise<SyncPaginated<Purchase>> {
        const { open, unpaid, ...rest } = filters
        return request('GET', 'purchases', undefined, { ...rest, ...(open ? { open: 1 } : {}), ...(unpaid ? { unpaid: 1 } : {}) })
      },
      async get(id: number): Promise<Purchase> {
        return (await request<Wrapped<Purchase>>('GET', `purchases/${id}`)).data
      },
      async create(payload: PurchasePayload & { provider_id: number }): Promise<Purchase> {
        return (await request<Wrapped<Purchase>>('POST', 'purchases', payload)).data
      },
      async update(id: number, payload: Omit<PurchasePayload, 'lines' | 'low_stock' | 'client_uuid'>): Promise<Purchase> {
        return (await request<Wrapped<Purchase>>('PATCH', `purchases/${id}`, payload)).data
      },
      async remove(id: number): Promise<void> {
        await request('DELETE', `purchases/${id}`)
      },
      async addLine(id: number, payload: PurchaseLinePayload): Promise<Purchase> {
        return (await request<Wrapped<Purchase>>('POST', `purchases/${id}/lines`, payload)).data
      },
      async updateLine(lineId: number, payload: PurchaseLinePayload): Promise<Purchase> {
        return (await request<Wrapped<Purchase>>('PATCH', `purchase-lines/${lineId}`, payload)).data
      },
      async removeLine(lineId: number): Promise<Purchase> {
        return (await request<Wrapped<Purchase>>('DELETE', `purchase-lines/${lineId}`)).data
      },
      /** Le brouillon devient une demande de prix (DP-…) : lignes toujours modifiables pour saisir les prix reçus. */
      async priceRequest(id: number): Promise<Purchase> {
        return (await request<Wrapped<Purchase>>('POST', `purchases/${id}/price-request`)).data
      },
      async order(id: number, payload: { ordered_at?: string; expected_at?: string | null } = {}): Promise<Purchase> {
        return (await request<Wrapped<Purchase>>('POST', `purchases/${id}/order`, payload)).data
      },
      async cancel(id: number): Promise<Purchase> {
        return (await request<Wrapped<Purchase>>('POST', `purchases/${id}/cancel`)).data
      },
      /** Fusionne dans cet achat d'autres brouillons du même fournisseur (mis à la corbeille ensuite). */
      async merge(id: number, ids: number[]): Promise<Purchase> {
        return (await request<Wrapped<Purchase>>('POST', `purchases/${id}/merge`, { ids })).data
      },
      async receive(id: number, payload: PurchaseReceivePayload = {}): Promise<Purchase> {
        return (await request<Wrapped<Purchase>>('POST', `purchases/${id}/receive`, payload)).data
      },
      /** Bon de commande (`costs.view`) ; `price_request` : demande de prix, sans prix. */
      pdf(id: number, document: PurchaseEmailDocument = 'purchase_order'): Promise<Blob> {
        return requestBlob(`purchases/${id}/pdf${document === 'price_request' ? '?document=price_request' : ''}`)
      },
      async emailDraft(id: number, document?: PurchaseEmailDocument): Promise<QuoteEmailDraft> {
        return (await request<Wrapped<QuoteEmailDraft>>('GET', `purchases/${id}/email-draft${document ? `?document=${document}` : ''}`)).data
      },
      async send(id: number, payload: Omit<QuoteSendPayload, 'attach_proposal' | 'document'> & { document?: PurchaseEmailDocument }): Promise<Purchase> {
        return sendEmail<Purchase>(`purchases/${id}/send`, payload)
      },
      async addPayment(id: number, payload: PurchasePaymentPayload): Promise<Purchase> {
        return (await request<Wrapped<Purchase>>('POST', `purchases/${id}/payments`, payload)).data
      },
      async removePayment(paymentId: number): Promise<Purchase> {
        return (await request<Wrapped<Purchase>>('DELETE', `purchase-payments/${paymentId}`)).data
      },
    },

    /** Tâches et planning ; `update` avec `status` seul : personnes affectées comprises. */
    tasks: {
      list(filters: TaskFilters = {}): Promise<SyncPaginated<Task>> {
        const { open, overdue, unscheduled, ...rest } = filters
        return request('GET', 'tasks', undefined, {
          ...rest,
          ...(open ? { open: 1 } : {}),
          ...(overdue ? { overdue: 1 } : {}),
          ...(unscheduled ? { unscheduled: 1 } : {}),
        })
      },
      async summary(): Promise<TaskSummary> {
        return (await request<Wrapped<TaskSummary>>('GET', 'tasks/summary')).data
      },
      async get(id: number): Promise<Task> {
        return (await request<Wrapped<Task>>('GET', `tasks/${id}`)).data
      },
      async create(payload: TaskPayload & { title: string }): Promise<Task> {
        return (await request<Wrapped<Task>>('POST', 'tasks', payload)).data
      },
      async update(id: number, payload: Omit<TaskPayload, 'subtasks' | 'client_uuid'>): Promise<Task> {
        return (await request<Wrapped<Task>>('PATCH', `tasks/${id}`, payload)).data
      },
      async remove(id: number): Promise<void> {
        await request('DELETE', `tasks/${id}`)
      },
      async addSubtask(id: number, title: string): Promise<Task> {
        return (await request<Wrapped<Task>>('POST', `tasks/${id}/subtasks`, { title })).data
      },
      async updateSubtask(subtaskId: number, payload: { title?: string; is_done?: boolean }): Promise<Task> {
        return (await request<Wrapped<Task>>('PATCH', `subtasks/${subtaskId}`, payload)).data
      },
      async removeSubtask(subtaskId: number): Promise<Task> {
        return (await request<Wrapped<Task>>('DELETE', `subtasks/${subtaskId}`)).data
      },
    },

    /** Dépenses : chacun les siennes (à valider), le comptable toutes (`accounting.*`). */
    expenses: {
      list(filters: ExpenseFilters = {}): Promise<SyncPaginated<Expense>> {
        return request('GET', 'expenses', undefined, { ...filters })
      },
      async summary(): Promise<ExpenseSummary> {
        return (await request<Wrapped<ExpenseSummary>>('GET', 'expenses/summary')).data
      },
      async get(id: number): Promise<Expense> {
        return (await request<Wrapped<Expense>>('GET', `expenses/${id}`)).data
      },
      /** Avec `file` : justificatif (photo, PDF) envoyé en même temps. */
      async create(payload: ExpensePayload & { label: string; amount: number; spent_at: string }, file?: Blob, filename?: string): Promise<Expense> {
        return (await request<Wrapped<Expense>>('POST', 'expenses', file ? toForm(payload, file, filename) : payload)).data
      },
      async update(id: number, payload: ExpensePayload): Promise<Expense> {
        return (await request<Wrapped<Expense>>('PATCH', `expenses/${id}`, payload)).data
      },
      async uploadReceipt(id: number, file: Blob, filename = 'justificatif'): Promise<Expense> {
        return (await request<Wrapped<Expense>>('POST', `expenses/${id}/receipt`, toForm({}, file, filename))).data
      },
      async remove(id: number): Promise<void> {
        await request('DELETE', `expenses/${id}`)
      },
      async approve(id: number): Promise<Expense> {
        return (await request<Wrapped<Expense>>('POST', `expenses/${id}/approve`)).data
      },
      async reject(id: number, reason: string): Promise<Expense> {
        return (await request<Wrapped<Expense>>('POST', `expenses/${id}/reject`, { reason })).data
      },
      async reimburse(id: number): Promise<Expense> {
        return (await request<Wrapped<Expense>>('POST', `expenses/${id}/reimburse`)).data
      },
    },

    expenseCategories: {
      async list(all = false): Promise<ExpenseCategory[]> {
        return (await request<Wrapped<ExpenseCategory[]>>('GET', 'expense-categories', undefined, all ? { all: 1 } : undefined)).data
      },
      async create(payload: { name: string; color?: string | null }): Promise<ExpenseCategory> {
        return (await request<Wrapped<ExpenseCategory>>('POST', 'expense-categories', payload)).data
      },
      async update(id: number, payload: { name?: string; color?: string | null; is_active?: boolean }): Promise<ExpenseCategory> {
        return (await request<Wrapped<ExpenseCategory>>('PATCH', `expense-categories/${id}`, payload)).data
      },
      async remove(id: number): Promise<void> {
        await request('DELETE', `expense-categories/${id}`)
      },
    },

    /** Caisses : membres, versements, solde. */
    expenseSpaces: {
      async list(all = false): Promise<ExpenseSpace[]> {
        return (await request<Wrapped<ExpenseSpace[]>>('GET', 'expense-spaces', undefined, all ? { all: 1 } : undefined)).data
      },
      async get(id: number): Promise<ExpenseSpace> {
        return (await request<Wrapped<ExpenseSpace>>('GET', `expense-spaces/${id}`)).data
      },
      async create(payload: { name: string; description?: string | null; member_ids?: number[] }): Promise<ExpenseSpace> {
        return (await request<Wrapped<ExpenseSpace>>('POST', 'expense-spaces', payload)).data
      },
      /** `member_ids` : remplacent les membres. */
      async update(id: number, payload: { name?: string; description?: string | null; is_active?: boolean; member_ids?: number[] }): Promise<ExpenseSpace> {
        return (await request<Wrapped<ExpenseSpace>>('PATCH', `expense-spaces/${id}`, payload)).data
      },
      async remove(id: number): Promise<void> {
        await request('DELETE', `expense-spaces/${id}`)
      },
      async fund(id: number, payload: { amount: number; funded_at?: string; method?: string | null; note?: string | null }): Promise<ExpenseSpace> {
        return (await request<Wrapped<ExpenseSpace>>('POST', `expense-spaces/${id}/fundings`, payload)).data
      },
      async removeFunding(fundingId: number): Promise<ExpenseSpace> {
        return (await request<Wrapped<ExpenseSpace>>('DELETE', `expense-space-fundings/${fundingId}`)).data
      },
    },

    transactions: {
      list(filters: AccountingFilters & { direction?: 'in' | 'out'; page?: number; per_page?: number } = {}): Promise<Paginated<Transaction>> {
        return request('GET', 'transactions', undefined, { ...filters })
      },
      async create(payload: TransactionPayload & { direction: 'in' | 'out'; label: string; amount: number; transacted_at: string }): Promise<Transaction> {
        return (await request<Wrapped<Transaction>>('POST', 'transactions', payload)).data
      },
      async update(id: number, payload: TransactionPayload): Promise<Transaction> {
        return (await request<Wrapped<Transaction>>('PATCH', `transactions/${id}`, payload)).data
      },
      async remove(id: number): Promise<void> {
        await request('DELETE', `transactions/${id}`)
      },
    },

    /** Bilan et journal (`accounting.view`) ; période par défaut : l'année en cours. */
    accounting: {
      async summary(filters: AccountingFilters = {}): Promise<AccountingSummary> {
        return (await request<Wrapped<AccountingSummary>>('GET', 'accounting/summary', undefined, { ...filters })).data
      },
      ledger(filters: AccountingFilters & { direction?: 'in' | 'out'; source?: string; search?: string; page?: number; per_page?: number } = {}): Promise<Paginated<LedgerEntry>> {
        return request('GET', 'accounting/ledger', undefined, { ...filters })
      },
    },

    /** Systèmes et modèles de devis. Gestion : `quotes.update` + `costs.view`. */
    quoteTemplates: {
      async catalog(): Promise<{ systems: QuoteSystem[]; templates_without_system: QuoteTemplateSummary[] }> {
        return (await request<Wrapped<{ systems: QuoteSystem[]; templates_without_system: QuoteTemplateSummary[] }>>('GET', 'quote-systems')).data
      },
      async get(id: number): Promise<QuoteTemplate> {
        return (await request<Wrapped<QuoteTemplate>>('GET', `quote-templates/${id}`)).data
      },
      async create(payload: QuoteTemplatePayload): Promise<QuoteTemplate> {
        return (await request<Wrapped<QuoteTemplate>>('POST', 'quote-templates', payload)).data
      },
      /** `lines` envoyées : elles remplacent celles du modèle. */
      async update(id: number, payload: Partial<QuoteTemplatePayload>): Promise<QuoteTemplate> {
        return (await request<Wrapped<QuoteTemplate>>('PATCH', `quote-templates/${id}`, payload)).data
      },
      async remove(id: number): Promise<void> {
        await request('DELETE', `quote-templates/${id}`)
      },
      /** Reprend le coût et le coefficient actuels des articles liés (articles supprimés ou sans coût ignorés). */
      async refreshFromArticles(id: number): Promise<{ template: QuoteTemplate; updated: number; skipped: number; message: string }> {
        const r = await request<{ data: QuoteTemplate; updated: number; skipped: number; message: string }>('POST', `quote-templates/${id}/refresh-from-articles`)
        return { template: r.data, updated: r.updated, skipped: r.skipped, message: r.message }
      },
      async fromSection(sectionId: number, payload: { name: string; description?: string | null; quote_system_id?: number | null }): Promise<QuoteTemplate> {
        return (await request<Wrapped<QuoteTemplate>>('POST', `quote-sections/${sectionId}/save-as-template`, payload)).data
      },
      async createSystem(payload: { name: string; description?: string | null; icon?: string | null }): Promise<Omit<QuoteSystem, 'templates'>> {
        return (await request<Wrapped<Omit<QuoteSystem, 'templates'>>>('POST', 'quote-systems', payload)).data
      },
      async updateSystem(id: number, payload: { name?: string; description?: string | null; icon?: string | null }): Promise<Omit<QuoteSystem, 'templates'>> {
        return (await request<Wrapped<Omit<QuoteSystem, 'templates'>>>('PATCH', `quote-systems/${id}`, payload)).data
      },
      /** Ses modèles sont gardés, « sans système ». */
      async removeSystem(id: number): Promise<void> {
        await request('DELETE', `quote-systems/${id}`)
      },
    },

    company: {
      async get(): Promise<Company> {
        return (await request<Wrapped<Company>>('GET', 'company')).data
      },
      async update(payload: CompanyPayload): Promise<Company> {
        return (await request<Wrapped<Company>>('PATCH', 'company', payload)).data
      },
      async uploadLogo(file: Blob, filename = 'logo'): Promise<Company> {
        const form = new FormData()
        form.append('logo', file, filename)
        return (await request<Wrapped<Company>>('POST', 'company/logo', form)).data
      },
      async removeLogo(): Promise<Company> {
        return (await request<Wrapped<Company>>('DELETE', 'company/logo')).data
      },
      /** Signature ou cachet (PNG privé, `signature.manage`). */
      image(kind: 'signature' | 'stamp'): Promise<Blob> {
        return requestBlob(`company/${kind}`)
      },
      async uploadImage(kind: 'signature' | 'stamp', file: Blob, filename = `${kind}.png`): Promise<Company> {
        const form = new FormData()
        form.append('image', file, filename)
        return (await request<Wrapped<Company>>('POST', `company/${kind}`, form)).data
      },
      async removeImage(kind: 'signature' | 'stamp'): Promise<Company> {
        return (await request<Wrapped<Company>>('DELETE', `company/${kind}`)).data
      },
    },

    bankAccounts: {
      async list(): Promise<BankAccount[]> {
        return (await request<Wrapped<BankAccount[]>>('GET', 'bank-accounts')).data
      },
      async create(payload: BankAccountPayload): Promise<BankAccount> {
        return (await request<Wrapped<BankAccount>>('POST', 'bank-accounts', payload)).data
      },
      async update(id: number, payload: Partial<BankAccountPayload>): Promise<BankAccount> {
        return (await request<Wrapped<BankAccount>>('PATCH', `bank-accounts/${id}`, payload)).data
      },
      async remove(id: number): Promise<void> {
        await request('DELETE', `bank-accounts/${id}`)
      },
    },

    settings: {
      async get(): Promise<AppSettings> {
        return (await request<Wrapped<AppSettings>>('GET', 'settings')).data
      },
      async update(payload: SettingsPayload): Promise<AppSettings> {
        return (await request<Wrapped<AppSettings>>('PATCH', 'settings', payload)).data
      },
      async numberingPreview(type: DocumentType, format?: string): Promise<string> {
        return (await request<Wrapped<{ next: string }>>('GET', 'settings/numbering-preview', undefined, { type, format })).data.next
      },
    },

    /** Signatures d'e-mail : les siennes, et celles de l'entreprise. */
    emailSignatures: {
      list(): Promise<EmailSignatureList> {
        return request('GET', 'email-signatures')
      },
      /** `shared: true` : signature commune à l'entreprise (`company.update`). */
      async create(payload: { name: string; body: string; is_default?: boolean; image_width?: number; shared?: boolean }): Promise<EmailSignature> {
        return (await request<Wrapped<EmailSignature>>('POST', 'email-signatures', payload)).data
      },
      async update(id: number, payload: { name?: string; body?: string; is_default?: boolean; image_width?: number }): Promise<EmailSignature> {
        return (await request<Wrapped<EmailSignature>>('PATCH', `email-signatures/${id}`, payload)).data
      },
      /** Photo ou logo : JPEG ou PNG, 1 Mo. */
      async uploadImage(id: number, file: Blob, filename = 'signature.png'): Promise<EmailSignature> {
        const form = new FormData()
        form.append('image', file, filename)
        return (await request<Wrapped<EmailSignature>>('POST', `email-signatures/${id}/image`, form)).data
      },
      async removeImage(id: number): Promise<EmailSignature> {
        return (await request<Wrapped<EmailSignature>>('DELETE', `email-signatures/${id}/image`)).data
      },
      async remove(id: number): Promise<void> {
        await request('DELETE', `email-signatures/${id}`)
      },
    },

    assignees: {
      /** Personnes actives à qui confier une demande ou une tâche. */
      async list(): Promise<Assignee[]> {
        return (await request<Wrapped<Assignee[]>>('GET', 'assignees')).data
      },
    },

    notifications: {
      list(options: { unread?: boolean; page?: number; per_page?: number } = {}): Promise<NotificationPage> {
        return request('GET', 'notifications', undefined, { ...options })
      },
      async read(id: AppNotification['id']): Promise<void> {
        await request('POST', `notifications/${id}/read`)
      },
      async readAll(): Promise<void> {
        await request('POST', 'notifications/read-all')
      },
    },

    /**
     * Récupère toutes les pages d'une liste depuis `updated_since` (synchro du mobile).
     * Renvoie les fiches (suppressions comprises) et le `server_time` à garder pour la fois suivante.
     */
    async syncAll<T>(
      list: (filters: SyncFilters) => Promise<SyncPaginated<T>>,
      updatedSince?: string | null,
    ): Promise<{ items: T[]; serverTime: string }> {
      const items: T[] = []
      let page = 1
      let serverTime = ''
      for (;;) {
        const response = await list({ updated_since: updatedSince ?? undefined, page, per_page: 500 })
        items.push(...response.data)
        if (page === 1) serverTime = response.meta.server_time
        if (page >= (response.meta.last_page ?? 1)) break
        page++
      }
      return { items, serverTime }
    },
  }
}

export type ApiClient = ReturnType<typeof createApiClient>

/** Toutes les pages d'une lecture groupée. */
async function allPages<T>(load: (page: number) => Promise<Paginated<T>>): Promise<T[]> {
  const items: T[] = []
  for (let page = 1; ; page++) {
    const response = await load(page)
    items.push(...response.data)
    if (page >= (response.meta.last_page ?? 1)) return items
  }
}

function safeJson(text: string): unknown {
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}

function defaultMessage(status: number): string {
  switch (status) {
    case 401:
      return 'Votre session a expiré. Reconnectez-vous.'
    case 403:
      return "Vous n'avez pas le droit de faire cette action."
    case 404:
      return 'Élément introuvable.'
    case 422:
      return 'Certains champs sont invalides.'
    case 429:
      return 'Trop de tentatives. Réessayez dans une minute.'
    default:
      return status >= 500 ? 'Erreur du serveur. Réessayez plus tard.' : 'Une erreur est survenue.'
  }
}
