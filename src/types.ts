/**
 * Types des réponses de l'API Dash4 (dash4-api, /api/v1).
 * À garder alignés sur les API Resources Laravel.
 */

export type AccountType = 'manager' | 'technician'

export type RoleName =
  | 'admin'
  | 'manager'
  | 'project_manager'
  | 'sales'
  | 'accountant'
  | 'storekeeper'
  | 'technician'
  /** Lecture seule (démonstrations) : consulte tout sauf les coûts et la banque, ne modifie rien. */
  | 'viewer'

export interface LabelledValue<T extends string = string> {
  value: T
  label: string
}

export interface RoleRef {
  name: RoleName
  label: string
}

export interface User {
  id: number
  firstname: string
  lastname: string
  full_name: string
  email: string
  phone: string | null
  job_title: string | null
  /** Photo de profil (espace personnel). */
  avatar_url?: string | null
  account_type: LabelledValue<AccountType>
  is_active: boolean
  roles: RoleRef[]
  /** Présent seulement pour l'utilisateur connecté (/auth/me, /auth/login). */
  permissions?: string[]
  last_login_at: string | null
  created_at: string | null
  updated_at: string | null
}

/** Utilisateur connecté : les permissions sont toujours présentes. */
export interface CurrentUser extends User {
  permissions: string[]
  /** Préférences de l'espace personnel (absentes d'une ancienne API). */
  preferences?: UserPreferences
}

export interface Role {
  name: RoleName
  label: string
  account_type: AccountType
  permissions: string[]
}

export interface LoginPayload {
  email: string
  password: string
  device_name?: string
}

export interface LoginResponse {
  token: string
  token_type: 'Bearer'
  expires_at: string
  user: CurrentUser
}

export interface UserPayload {
  firstname: string
  lastname: string
  email: string
  phone?: string | null
  job_title?: string | null
  account_type: AccountType
  password?: string
  roles: RoleName[]
  is_active?: boolean
}

export interface UserFilters {
  search?: string
  account_type?: AccountType
  is_active?: boolean
  role?: RoleName
  page?: number
  per_page?: number
}

export interface PaginationMeta {
  current_page: number
  from: number | null
  last_page: number
  per_page: number
  to: number | null
  total: number
}

export interface Paginated<T> {
  data: T[]
  meta: PaginationMeta
}

export interface Wrapped<T> {
  data: T
}

/** Valeur d'énumération renvoyée par l'API : code + libellé français. */
export interface Labelled<V extends string> {
  value: V
  label: string
}

/** Réponse de liste paginée ; `meta.server_time` sert de `updated_since` à la synchro suivante. */
export interface SyncPaginated<T> {
  data: T[]
  meta: PaginationMeta & { server_time: string }
}

export interface SyncFilters {
  /** Date ISO : ne renvoie que les fiches modifiées depuis, suppressions comprises. */
  updated_since?: string
  page?: number
  per_page?: number
}

// ---------------------------------------------------------------------------
// Clients et contacts
// ---------------------------------------------------------------------------

export type ClientType = 'company' | 'individual' | 'public_body' | 'association'
export type ClientStatus = 'prospect' | 'active' | 'inactive'
export type Civility = 'mr' | 'mrs'

export const CLIENT_TYPE_LABELS: Record<ClientType, string> = {
  company: 'Entreprise',
  individual: 'Particulier',
  public_body: 'Organisme public',
  association: 'Association',
}

export const CLIENT_STATUS_LABELS: Record<ClientStatus, string> = {
  prospect: 'Prospect',
  active: 'Client actif',
  inactive: 'Inactif',
}

export const CIVILITY_LABELS: Record<Civility, string> = {
  mr: 'M.',
  mrs: 'Mme',
}

export interface Phone {
  id: number
  label: string | null
  number: string
}

export interface Email {
  id: number
  label: string | null
  address: string
}

export interface PhoneInput {
  label?: string | null
  number: string
}

export interface EmailInput {
  label?: string | null
  address: string
}

export interface Contact {
  id: number
  client_uuid: string | null
  client_id: number | null
  client?: { id: number; name: string } | null
  civility: Labelled<Civility> | null
  firstname: string
  lastname: string | null
  full_name: string
  job_title: string | null
  company: string | null
  email: string | null
  phone: string | null
  notes: string | null
  phones?: Phone[]
  emails?: Email[]
  created_at: string | null
  updated_at: string | null
  deleted_at: string | null
}

export interface Client {
  id: number
  client_uuid: string | null
  name: string
  type: Labelled<ClientType>
  status: Labelled<ClientStatus>
  description: string | null
  address: string | null
  is_favorite: boolean
  /** Adresse publique du logo, ou null. */
  logo_url: string | null
  contacts_count?: number
  /** Présents seulement sur la fiche (GET /clients/{id}). */
  contacts?: Contact[]
  phones?: Phone[]
  emails?: Email[]
  created_at: string | null
  updated_at: string | null
  deleted_at: string | null
}

export interface ClientPayload {
  /** Identifiant généré par le mobile pour éviter les doublons quand l'envoi est rejoué (création seulement). */
  client_uuid?: string
  name: string
  type?: ClientType
  status?: ClientStatus
  description?: string | null
  address?: string | null
  is_favorite?: boolean
  /** Envoyé : remplace la liste. Absent : la liste ne change pas. */
  phones?: PhoneInput[]
  emails?: EmailInput[]
}

export interface ClientFilters extends SyncFilters {
  search?: string
  type?: ClientType
  status?: ClientStatus
  favorite?: boolean
  sort?: 'name' | '-updated_at'
}

export interface ContactPayload {
  client_uuid?: string
  client_id?: number | null
  civility?: Civility | null
  firstname: string
  lastname?: string | null
  job_title?: string | null
  company?: string | null
  email?: string | null
  phone?: string | null
  notes?: string | null
  phones?: PhoneInput[]
  emails?: EmailInput[]
}

export interface ContactFilters extends SyncFilters {
  search?: string
  client_id?: number
}

// ---------------------------------------------------------------------------
// Demandes clients
// ---------------------------------------------------------------------------

export type ClientRequestStatus = 'new' | 'in_progress' | 'done' | 'dismissed'
export type ClientRequestSource = 'phone' | 'whatsapp' | 'email' | 'visit' | 'other'
export type Priority = 'low' | 'normal' | 'high'

export const CLIENT_REQUEST_STATUS_LABELS: Record<ClientRequestStatus, string> = {
  new: 'Nouvelle',
  in_progress: 'En cours',
  done: 'Traitée',
  dismissed: 'Classée sans suite',
}

/** Statuts de la boîte « À traiter ». */
export const OPEN_CLIENT_REQUEST_STATUSES: ClientRequestStatus[] = ['new', 'in_progress']

export const CLIENT_REQUEST_SOURCE_LABELS: Record<ClientRequestSource, string> = {
  phone: 'Appel',
  whatsapp: 'WhatsApp',
  email: 'E-mail',
  visit: 'Visite',
  other: 'Autre',
}

export const PRIORITY_LABELS: Record<Priority, string> = {
  low: 'Basse',
  normal: 'Normale',
  high: 'Urgente',
}

export interface UserRef {
  id: number
  full_name: string
}

export interface ClientRequest {
  id: number
  client_uuid: string | null
  body: string
  client_id: number | null
  client?: { id: number; name: string } | null
  /** Personne qui n'est pas encore cliente. */
  contact_name: string | null
  contact_phone: string | null
  source: Labelled<ClientRequestSource>
  status: Labelled<ClientRequestStatus>
  priority: Labelled<Priority>
  assigned_to: number | null
  assignee?: UserRef | null
  creator?: UserRef | null
  processor?: UserRef | null
  remind_at: string | null
  processed_at: string | null
  /** Encore « Nouvelle » après le délai de relance (2 jours par défaut). */
  is_overdue: boolean
  /** Ce que la demande est devenue (tâche, devis, projet…). */
  converted_to: { type: string; id: number } | null
  contact_email?: string | null
  /** Tâches, factures, bordereaux, devis, projets liés à la demande. */
  links?: ClientRequestLink[]
  /** Demande née d'un e-mail de la boîte de réception. */
  inbound_email_id?: number | null
  created_at: string | null
  updated_at: string | null
  deleted_at: string | null
}

export interface ClientRequestPayload {
  client_uuid?: string
  body: string
  client_id?: number | null
  contact_name?: string | null
  contact_phone?: string | null
  contact_email?: string | null
  source?: ClientRequestSource
  /** Ignorés pour un compte qui ne traite pas les demandes (technicien). */
  status?: ClientRequestStatus
  priority?: Priority
  assigned_to?: number | null
  remind_at?: string | null
}

export interface ClientRequestFilters extends SyncFilters {
  /** Boîte « À traiter » : Nouvelle et En cours. */
  open?: boolean
  /** Plusieurs statuts séparés par des virgules, ex. `done,dismissed`. */
  status?: string
  assigned?: 'me' | 'none'
  client_id?: number
  priority?: Priority
  source?: ClientRequestSource
  overdue?: boolean
  search?: string
}

export interface ClientRequestSummary {
  open: number
  new: number
  overdue: number
  mine: number
  reminders_due: number
  overdue_days: number
}

export interface Assignee {
  id: number
  full_name: string
  job_title: string | null
  account_type: AccountType
}

// ---------------------------------------------------------------------------
// Notifications
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// Commentaires
// ---------------------------------------------------------------------------

/** Fiches qui ont un fil de commentaires. */
export type CommentableType = 'clients' | 'projects' | 'quotes' | 'invoices' | 'articles' | 'brands' | 'providers' | 'purchases' | 'expenses' | 'tasks' | 'client-requests' | 'journals' | 'tech-shares' | 'installed-systems' | 'equipment' | 'reception-reports' | 'contracts' | 'vehicles' | 'tools'

export interface Comment {
  id: number
  client_uuid: string | null
  body: string
  author?: UserRef | null
  created_by: number | null
  /** Personnes mentionnées (et prévenues). */
  mentions?: Array<{ id: number; full_name: string }>
  /** Pièces jointes (documents du type `comments`). */
  files?: Document[]
  edited_at: string | null
  can: { update: boolean; delete: boolean }
  created_at: string | null
  updated_at: string | null
  deleted_at: string | null
}

export interface CommentPayload {
  client_uuid?: string
  body: string
  /** Ids des personnes mentionnées ; celles qui ne voient pas la fiche sont ignorées. */
  mentions?: number[]
}

export interface Mentionable {
  id: number
  full_name: string
  job_title: string | null
}

export interface AppNotification {
  id: string
  /** Ex. `client_request.overdue`, `client_request.reminder`. */
  kind: string
  title: string
  body: string
  client_request_id?: number
  task_id?: number
  /** Chantier affecté (`site.assigned`). */
  project_id?: number
  tech_share_id?: number | null
  tech_access_request_id?: number
  comment_id?: number
  contract_id?: number
  vehicle_id?: number
  invoice_id?: number
  /** Question d'un client sur un devis (`quote.question`). */
  quote_id?: number
  tool_id?: number
  tool_loan_id?: number
  /** Badges qui expirent (`badge.expiring`). */
  badge_template_id?: number | null
  /** Fiche concernée (mention dans un commentaire). */
  subject_type?: CommentableType
  subject_id?: number
  read_at: string | null
  created_at: string | null
}

export interface NotificationPage {
  data: AppNotification[]
  meta: { current_page: number; last_page: number; per_page: number; total: number; unread_count: number }
}

// ---------------------------------------------------------------------------
// Projets, notes, liens et documents
// ---------------------------------------------------------------------------

export type ProjectStatus = 'planned' | 'in_progress' | 'on_hold' | 'completed' | 'cancelled'

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  planned: 'À venir',
  in_progress: 'En cours',
  on_hold: 'En pause',
  completed: 'Terminé',
  cancelled: 'Annulé',
}

/** Projets encore actifs (liste par défaut). */
export const ACTIVE_PROJECT_STATUSES: ProjectStatus[] = ['planned', 'in_progress', 'on_hold']

/** Fiches qui acceptent notes, liens et documents (segment de l'adresse de l'API). */
/** Fiches auxquelles on lie des contacts. */
export type ContactableType = 'projects' | 'quotes'

/** Contact lié à un projet ou à un devis, avec son rôle (« Maître d'ouvrage », « Architecte »…). */
export interface RecordContact {
  id: number
  role: string | null
  position: number
  contact: Contact
  created_at: string | null
}

export type AttachableType = 'clients' | 'projects' | 'quotes' | 'invoices' | 'invoice-statements' | 'articles' | 'brands' | 'providers' | 'purchases' | 'expenses' | 'tasks' | 'client-requests' | 'journals' | 'journal-sections' | 'tech-shares' | 'comments' | 'buildings' | 'installed-systems' | 'equipment' | 'reception-reports' | 'sheets' | 'contracts' | 'messages' | 'vehicles' | 'vehicle-papers' | 'tools' | 'systems'

export interface Note {
  id: number
  client_uuid: string | null
  body: string
  is_pinned: boolean
  creator?: UserRef | null
  created_at: string | null
  updated_at: string | null
}

export interface NotePayload {
  client_uuid?: string
  body: string
  is_pinned?: boolean
}

export interface Link {
  id: number
  client_uuid: string | null
  label: string | null
  url: string
  creator?: UserRef | null
  created_at: string | null
}

export interface LinkPayload {
  client_uuid?: string
  label?: string | null
  url: string
}

export interface Document {
  /** Montré dans l'espace client (absent si l'API ne le connaît pas). */
  client_visible?: boolean
  id: number
  name: string
  mime_type: string | null
  size: number
  /** Chemin à passer à `api.documents.download` (fichier privé). */
  download_path: string
  creator?: UserRef | null
  created_at: string | null
}

export interface Project {
  /** Montré dans l'espace client (absent si l'API ne le connaît pas). */
  client_visible?: boolean
  id: number
  client_uuid: string | null
  name: string
  description: string | null
  status: Labelled<ProjectStatus>
  client_id: number | null
  client?: { id: number; name: string } | null
  /** Sous-projet : son projet parent (un seul niveau ; un sous-projet n'en a pas d'autres). */
  parent_id: number | null
  parent?: { id: number; name: string; client: { id: number; name: string } | null } | null
  /** Sous-projet : ses documents portent le client du projet parent à la place de l'entreprise. */
  client_branding: boolean
  children_count?: number
  /** Sous-projets visibles : sur la fiche, ou dans la liste avec `include=children`. */
  children?: ProjectChild[]
  manager_id: number | null
  manager?: UserRef | null
  start_date: string | null
  end_date: string | null
  address: string | null
  latitude: number | null
  longitude: number | null
  logo_url: string | null
  /** Photo principale du chantier (`POST projects/{id}/photo`, si `can_update`). */
  photo_url: string | null
  is_favorite: boolean
  notes_count?: number
  links_count?: number
  documents_count?: number
  /** Sur la fiche, ou dans la liste avec `include=notes,links`. */
  notes?: Note[]
  links?: Link[]
  documents?: Document[]
  /** Le compte connecté peut modifier ce projet (droits et « ses projets »). */
  can_update: boolean
  created_at: string | null
  updated_at: string | null
  deleted_at: string | null
}

export interface ProjectChild {
  id: number
  name: string
  status: Labelled<ProjectStatus>
  client_branding: boolean
  client: { id: number; name: string } | null
  manager: { id: number; full_name: string } | null
  start_date: string | null
  end_date: string | null
}

export interface ProjectPayload {
  client_uuid?: string
  name: string
  client_id: number
  description?: string | null
  status?: ProjectStatus
  manager_id?: number | null
  start_date?: string | null
  end_date?: string | null
  address?: string | null
  latitude?: number | null
  longitude?: number | null
  is_favorite?: boolean
  /** Projet parent (null : projet principal). */
  parent_id?: number | null
  client_branding?: boolean
}

export interface ProjectFilters extends SyncFilters {
  search?: string
  /** Plusieurs statuts séparés par des virgules. */
  status?: string
  /** À venir, en cours, en pause. */
  active?: boolean
  client_id?: number
  manager?: 'me'
  favorite?: boolean
  /** Sous-projets d'un projet. */
  parent_id?: number
  /** Sans les sous-projets. */
  top_level?: boolean
  /** Synchro du mobile : `notes,links` ; `children` : sous-projets sous leur parent. */
  include?: string
}

/**
 * Projets qu'on peut choisir comme parent : les projets principaux, sauf le projet lui-même
 * (un projet qui a des sous-projets ne peut pas devenir un sous-projet : liste vide).
 */
export function parentProjectOptions<T extends Pick<Project, 'id' | 'parent_id'>>(projects: T[], current?: Pick<Project, 'id' | 'children_count'> | null): T[] {
  if (current?.children_count) return []
  return projects.filter((p) => p.parent_id == null && p.id !== current?.id)
}

// ---------------------------------------------------------------------------
// Entreprise, banque, paramètres
// ---------------------------------------------------------------------------

/** TVA ajoutée, BRS (retenue à la source, entreprises individuelles) déduite, ou sans taxe. */
export type TaxMode = 'vat' | 'brs' | 'none'

export const TAX_MODE_LABELS: Record<TaxMode, string> = {
  vat: 'TVA',
  brs: 'BRS (retenue à la source)',
  none: 'Sans taxe',
}

export type DocumentType = 'quote' | 'invoice' | 'credit_note' | 'delivery_note' | 'purchase_order' | 'price_request' | 'statement'

export const DOCUMENT_TYPE_LABELS: Record<DocumentType, string> = {
  quote: 'Devis',
  invoice: 'Factures',
  credit_note: 'Avoirs',
  delivery_note: 'Bons de livraison',
  purchase_order: 'Bons de commande',
  price_request: 'Demandes de prix',
  statement: 'Relevés de factures',
}

export type SignatureDocument = 'quote' | 'invoice' | 'delivery_note' | 'purchase_order' | 'report' | 'acceptance' | 'contract' | 'internship'

export const SIGNATURE_DOCUMENT_LABELS: Record<SignatureDocument, string> = {
  quote: 'Devis',
  invoice: 'Factures',
  delivery_note: 'Bons de livraison',
  purchase_order: 'Bons de commande',
  report: "Rapports d'intervention",
  acceptance: 'Procès-verbaux',
  contract: 'Contrats',
  internship: 'Attestations et rapports de stage',
}

export interface Company {
  name: string
  legal_form: string | null
  logo_url: string | null
  address: string | null
  city: string | null
  country: string | null
  phone: string | null
  email: string | null
  website: string | null
  ninea: string | null
  rccm: string | null
  share_capital: string | null
  legal_mentions: string | null
  terms: string | null
  /** Seulement pour `signature.manage`. */
  signature?: {
    has_signature: boolean
    has_stamp: boolean
    on: Record<SignatureDocument, boolean>
  }
  updated_at: string | null
}

export type CompanyPayload = Partial<Omit<Company, 'logo_url' | 'signature' | 'updated_at'>> & {
  signature_on?: Partial<Record<SignatureDocument, boolean>>
}

export interface BankAccount {
  id: number
  label: string | null
  bank_name: string
  holder: string
  account_number: string
  iban: string | null
  bic: string | null
  is_default: boolean
  updated_at: string | null
}

export type BankAccountPayload = Omit<BankAccount, 'id' | 'updated_at' | 'is_default'> & { is_default?: boolean }

export type Currency = 'XOF' | 'EUR' | 'USD'

export interface AppSettings {
  currency: Currency
  vat_rate: number
  brs_rate: number
  default_tax: TaxMode
  /** Formats : {YYYY}, {YY}, {MM}, {####}. */
  numbering: Record<DocumentType, string>
  /** Prochain numéro de chaque type de document. */
  next_numbers: Record<DocumentType, string>
  /** Relances de paiement : paliers en jours après l'échéance, envoi automatique au client. */
  reminders?: ReminderSettings
  /** Articles achetés à l'étranger : taux du dollar, taxe (%) et frais de port (F CFA). */
  import_costs?: ImportCostSettings
}

export interface ImportCostSettings {
  usd_rate: number
  tax_rate: number
  shipping: number
}

/** Devises d'achat à l'étranger. */
export type ForeignCurrency = 'EUR' | 'USD'

/** Paramètres du coût d'un article acheté à l'étranger (l'euro a une parité fixe). */
export interface ImportCostParameters {
  rates: Record<ForeignCurrency, number>
  tax_rate: number
  shipping: number
}

export interface ReminderSettings {
  auto: boolean
  days: number[]
}

export type SettingsPayload = Partial<Omit<AppSettings, 'next_numbers' | 'numbering' | 'import_costs'>> & {
  numbering?: Partial<Record<DocumentType, string>>
  import_costs?: Partial<ImportCostSettings>
}

// ---------------------------------------------------------------------------
// Devis
// ---------------------------------------------------------------------------

export type QuoteStatus = 'draft' | 'sent' | 'accepted' | 'refused' | 'cancelled'

/** Devis ordinaire, ou devis groupé (regroupe de petits devis d'un client pour les facturer en une fois). */
export type QuoteKind = 'standard' | 'grouped'

/** Devis regroupé dans un devis groupé. Montants : `prices.view`. */
export interface GroupedQuoteSummary {
  id: number
  number: string
  title: string
  issued_at: string | null
  status: Labelled<QuoteStatus>
  project: { id: number; name: string } | null
  net_amount?: number
  total?: number
}

export const QUOTE_STATUS_LABELS: Record<QuoteStatus, string> = {
  draft: 'Brouillon',
  sent: 'Envoyé',
  accepted: 'Accepté',
  refused: 'Refusé',
  cancelled: 'Annulé',
}

/** Changements de statut permis (même règle que l'API). Accepter / refuser : `quotes.validate`. */
export const QUOTE_TRANSITIONS: Record<QuoteStatus, QuoteStatus[]> = {
  draft: ['sent', 'accepted', 'cancelled'],
  sent: ['draft', 'accepted', 'refused', 'cancelled'],
  accepted: ['sent', 'cancelled'],
  refused: ['draft'],
  cancelled: ['draft'],
}

/** Statuts où le devis se modifie encore ; sinon il se duplique. */
export const EDITABLE_QUOTE_STATUSES: QuoteStatus[] = ['draft', 'sent']

export type QuoteLineCategory = 'central' | 'device' | 'cable' | 'accessory' | 'service' | 'other'

export const QUOTE_LINE_CATEGORY_LABELS: Record<QuoteLineCategory, string> = {
  central: 'Centrale',
  device: 'Organe',
  cable: 'Câble',
  accessory: 'Accessoires',
  service: "Main-d'œuvre / forfait",
  other: 'Autre',
}

/** Article du stock lié à une ligne de devis (fiche consultable, photo). */
export interface QuoteLineArticle {
  id: number
  designation: string
  reference: string | null
  image_url: string | null
  /** Marge autour de la photo, en % de son cadre (0 à 30) : voir `imagePaddingStyle`. */
  image_padding?: number
  quantity: number
  unit: string | null
  /** Article retiré du stock depuis. */
  deleted: boolean
}

export interface QuoteLine {
  id: number
  quote_section_id: number
  position: number
  /** Ligne qui reprend un devis regroupé : non modifiable dans le devis groupé. */
  source_quote_id: number | null
  article_id: number | null
  article?: QuoteLineArticle | null
  designation: string
  reference: string | null
  comment: string | null
  /** Ligne reprise dans le quantitatif (les forfaits n'y sont jamais). */
  show_in_quantities: boolean
  category: Labelled<QuoteLineCategory>
  unit: string | null
  quantity: number
  /** Avec `prices.view`. */
  unit_price?: number
  line_total?: number
  /** Avec `costs.view` : prix unitaire = coût × coefficient. */
  unit_cost?: number
  coefficient?: number
}

export interface QuoteSection {
  id: number
  title: string
  position: number
  /** Section masquée : ni imprimée ni comptée. */
  is_visible: boolean
  /** Texte de la proposition technique pour cette section. */
  proposal: string | null
  subtotal?: number
  lines: QuoteLine[]
}

export interface Quote {
  id: number
  client_uuid: string | null
  number: string
  title: string
  status: Labelled<QuoteStatus>
  /** Devis ordinaire ou groupé (fixé à la création). */
  kind: Labelled<QuoteKind>
  /** Devis groupé qui contient ce devis (null : aucun). */
  group_quote_id: number | null
  group_quote?: { id: number; number: string; title: string; status: QuoteStatus } | null
  /** Devis groupé seulement, sur la fiche : les devis regroupés. */
  grouped_quotes?: GroupedQuoteSummary[]
  client_id: number
  /** Nom du client propre à ce devis (null : celui de la fiche client). */
  client_name?: string | null
  client?: { id: number; name: string } | null
  project_id: number | null
  project?: { id: number; name: string } | null
  introduction: string | null
  payment_terms: string | null
  notes: string | null
  issued_at: string
  valid_until: string | null
  tax_mode: Labelled<TaxMode>
  vat_rate: number
  brs_rate: number
  discount_rate: number
  bank_account_id: number | null
  bank_account?: { id: number; bank_name: string; label: string | null } | null
  show_signature: boolean
  /** Devis neutre : PDF sans logo, coordonnées, mentions, banque, signature ni conditions générales. */
  is_neutral: boolean
  is_favorite: boolean
  /** Montants : `prices.view`. */
  subtotal?: number
  discount_amount?: number
  net_amount?: number
  tax_amount?: number
  total?: number
  /** Coûts et marge : `costs.view`. */
  cost_total?: number
  margin?: number
  margin_rate?: number | null
  /** Sur la fiche. */
  sections?: QuoteSection[]
  proposal_options: ProposalOptions
  /** Acomptes : `prices.view`, sur la fiche. */
  deposits?: QuoteDeposit[]
  deposits_total?: number
  deposits_paid?: number
  remaining_amount?: number
  /** Dépenses réelles et marge réelle : `costs.view`, sur la fiche. */
  expenses?: QuoteExpense[]
  expenses_total?: number
  real_margin?: number
  delivery_notes?: DeliveryNote[]
  emails?: QuoteEmailRecord[]
  /** Factures du devis et reste à facturer (hors taxes) : `prices.view`, sur la fiche. */
  invoices?: QuoteInvoiceSummary[]
  invoiced_net?: number
  remaining_to_invoice?: number
  sent_at: string | null
  decided_at: string | null
  signed_at: string | null
  signed_document_id: number | null
  creator?: UserRef | null
  can: { update: boolean; validate: boolean; delete: boolean; export: boolean; edit_prices: boolean }
  created_at: string | null
  updated_at: string | null
  deleted_at: string | null
}

export interface QuotePayload {
  client_uuid?: string
  /** À la création seulement. */
  kind?: QuoteKind
  client_id: number
  client_name?: string | null
  project_id?: number | null
  title: string
  introduction?: string | null
  payment_terms?: string | null
  notes?: string | null
  issued_at?: string
  valid_until?: string | null
  tax_mode?: TaxMode
  discount_rate?: number
  bank_account_id?: number | null
  show_signature?: boolean
  /** Modifiable même sur un devis accepté (présentation du PDF seulement). */
  is_neutral?: boolean
  is_favorite?: boolean
  proposal_options?: Partial<ProposalOptions>
}

export interface QuoteLinePayload {
  /** Article du stock : désignation, catégorie, coût et coefficient repris de l'article (sauf ce qui est envoyé). */
  article_id?: number | null
  designation?: string
  reference?: string | null
  comment?: string | null
  category?: QuoteLineCategory
  unit?: string | null
  quantity?: number
  /** Demandent `costs.view`. */
  unit_cost?: number
  coefficient?: number
  position?: number
  /** Déplacer la ligne dans une autre section du même devis. */
  quote_section_id?: number
}

export interface QuoteFilters extends SyncFilters {
  search?: string
  /** Plusieurs statuts séparés par des virgules. */
  status?: string
  client_id?: number
  project_id?: number
  year?: number
  kind?: QuoteKind
  /** Id d'un devis groupé : devis de son client que l'on peut encore y ajouter. */
  groupable_for?: number
}

// ---------------------------------------------------------------------------
// Devis, étape 2 : modèles, proposition technique, acomptes, dépenses, bordereaux, e-mails
// ---------------------------------------------------------------------------

export interface ProposalOptions {
  show_logo: boolean
  show_client: boolean
  /** Nom affiché à la place du client (proposition anonyme), ou null. */
  client_label: string | null
  show_project: boolean
  show_introduction: boolean
  show_lines: boolean
  show_prices: boolean
  show_footer: boolean
}

export interface QuoteDeposit {
  id: number
  label: string
  description: string | null
  amount: number
  due_date: string | null
  is_paid: boolean
  paid_at: string | null
  show_on_pdf: boolean
}

export interface QuoteDepositPayload {
  label?: string | null
  description?: string | null
  /** Montant en F CFA, ou `percent` du total du devis. */
  amount?: number
  percent?: number
  due_date?: string | null
  is_paid?: boolean
  paid_at?: string | null
  show_on_pdf?: boolean
}

export interface QuoteExpense {
  id: number
  label: string
  description: string | null
  amount: number
  spent_at: string | null
  is_paid: boolean
  /** Une dépense saisie depuis le devis est validée d'office. */
  status?: Labelled<ExpenseStatus>
  document: { id: number; name: string; download_path: string } | null
  creator: UserRef | null
}

export interface QuoteExpensePayload {
  label: string
  description?: string | null
  amount: number
  spent_at?: string
  is_paid?: boolean
}

export type DeliveryNoteType = 'delivery' | 'works'

export const DELIVERY_NOTE_TYPE_LABELS: Record<DeliveryNoteType, string> = {
  delivery: 'Bordereau de livraison',
  works: 'Bordereau de travaux',
}

export interface DeliveryNoteLine {
  id?: number
  /** Article du stock : sort du stock quand le bordereau est livré. */
  article_id?: number | null
  designation: string
  reference: string | null
  unit: string | null
  quantity: number
  /** Sort du stock neuf (par défaut) ou du stock d'occasion. */
  condition?: StockCondition
}

export interface DeliveryNote {
  id: number
  number: string
  type: Labelled<DeliveryNoteType>
  title: string
  delivered_at: string
  done: string | null
  todo: string | null
  show_logo: boolean
  /** Rempli quand le matériel est sorti du stock. */
  stock_released_at: string | null
  lines: DeliveryNoteLine[]
}

export interface DeliveryNotePayload {
  type?: DeliveryNoteType
  title?: string
  delivered_at?: string
  done?: string | null
  todo?: string | null
  show_logo?: boolean
  /** Absent à la création : équipements du devis (centrale, organes, câble). */
  lines?: Array<Omit<DeliveryNoteLine, 'id'>>
}

export interface QuoteEmailRecord {
  id: number
  to: string[]
  cc: string[]
  subject: string
  attachments: string[]
  sent_at: string | null
  sender: UserRef | null
}

export interface QuoteEmailDraft {
  /** Taille totale des pièces jointes au choix ; absent si l'API ne sait pas les joindre. */
  attachments_max_bytes?: number
  suggestions: Array<{ email: string; name: string; label: string | null }>
  subject: string
  /** Sans signature : celle choisie (`signature_id`) est ajoutée sous le message à l'envoi. */
  message: string
  default_signature_id: number | null
  signatures: Array<{ id: number; name: string; shared: boolean; preview: string; image_url: string | null; image_width: number }>
}

export interface QuoteEmailPayload {
  to: string[]
  cc?: string[]
  subject: string
  message: string
  attach_proposal?: boolean
  signature_id?: number | null
  /** `proposal` : la proposition technique seule (le statut du devis ne change pas). */
  document?: QuoteEmailDocument
}

/** Envoi d'un devis, d'une facture, d'un rapport ou d'un achat avec d'autres pièces jointes (18 Mo au total, PDF compris). */
export interface QuoteSendPayload extends QuoteEmailPayload {
  /** Documents de la fiche à joindre. */
  document_ids?: number[]
  /** Fichiers à joindre (10 au plus). */
  files?: { file: Blob; filename: string }[]
  /** Garder aussi `files` dans les documents de la fiche. */
  keep_files?: boolean
}

/** Document envoyé depuis un devis : le devis (par défaut) ou la proposition technique seule. */
export type QuoteEmailDocument = 'quote' | 'proposal'

export interface QuoteTemplateSummary {
  id: number
  quote_system_id: number | null
  name: string
  description: string | null
  icon: string | null
  lines_count: number
}

export interface QuoteSystem {
  id: number
  name: string
  description: string | null
  icon: string | null
  templates: QuoteTemplateSummary[]
}

export interface QuoteTemplateLine {
  id?: number
  position?: number
  article_id: number | null
  article?: QuoteLineArticle | null
  designation: string
  reference: string | null
  category: Labelled<QuoteLineCategory>
  unit: string | null
  quantity: number
  unit_price?: number
  unit_cost?: number
  coefficient?: number
}

export interface QuoteTemplate {
  id: number
  quote_system_id: number | null
  system: { id: number; name: string } | null
  name: string
  description: string | null
  icon: string | null
  lines: QuoteTemplateLine[]
}

export interface QuoteTemplatePayload {
  name: string
  description?: string | null
  icon?: string | null
  quote_system_id?: number | null
  lines?: Array<{
    article_id?: number | null
    designation: string
    reference?: string | null
    category?: QuoteLineCategory
    unit?: string | null
    quantity?: number
    unit_cost?: number
    coefficient?: number
  }>
}

// ---------------------------------------------------------------------------
// Signatures d'e-mail
// ---------------------------------------------------------------------------

export interface EmailSignature {
  id: number
  name: string
  /** Texte avec variables : {nom} {prenom} {fonction} {telephone} {email} {entreprise} {site} {adresse}. */
  body: string
  is_default: boolean
  /** Commune à l'entreprise (gérée avec `company.update`). */
  shared: boolean
  /** Texte avec les informations du compte connecté. */
  preview: string
  /** Photo ou logo sous le texte (intégré au message à l'envoi). */
  image_url: string | null
  /** Largeur de l'image dans l'e-mail, en pixels (40 à 600). */
  image_width: number
  can_edit: boolean
}

export interface EmailSignatureList {
  data: EmailSignature[]
  meta: {
    variables: Array<{ key: string; label: string }>
    default_id: number | null
    can_manage_shared: boolean
  }
}

// ---------------------------------------------------------------------------
// Factures et paiements (`invoices.view` ; jamais un technicien)
// ---------------------------------------------------------------------------

export type InvoiceStatus = 'draft' | 'issued' | 'partially_paid' | 'paid' | 'cancelled'

/** Partie du devis facturée ; `custom` : facture libre. */
export type InvoiceScope = 'all' | 'equipment' | 'equipment_accessories' | 'labor' | 'remainder' | 'custom'

export type PaymentMethod = 'bank_transfer' | 'cheque' | 'cash' | 'wave' | 'orange_money' | 'free_money' | 'card' | 'other'

export const INVOICE_SCOPES: Array<{ value: Exclude<InvoiceScope, 'custom'>; label: string }> = [
  { value: 'all', label: 'Tout le devis' },
  { value: 'equipment', label: 'Matériel' },
  { value: 'equipment_accessories', label: 'Matériel + accessoires' },
  { value: 'labor', label: "Main-d'œuvre" },
  { value: 'remainder', label: 'Reliquat (solde)' },
]

export const PAYMENT_METHODS: Array<{ value: PaymentMethod; label: string }> = [
  { value: 'bank_transfer', label: 'Virement' },
  { value: 'cheque', label: 'Chèque' },
  { value: 'cash', label: 'Espèces' },
  { value: 'wave', label: 'Wave' },
  { value: 'orange_money', label: 'Orange Money' },
  { value: 'free_money', label: 'Free Money' },
  { value: 'card', label: 'Carte bancaire' },
  { value: 'other', label: 'Autre' },
]

export interface QuoteInvoiceSummary {
  /** Facture groupée : `subtotal` est la part de ce devis, `total` et `paid_amount` toute la facture. */
  grouped?: boolean
  id: number
  number: string | null
  title: string
  status: Labelled<InvoiceStatus>
  subtotal: number
  total: number
  paid_amount: number
  quote_deposit_id: number | null
}

export interface InvoiceLine {
  id: number
  position: number
  designation: string
  reference: string | null
  unit: string | null
  quantity: number
  /** Négatif pour une remise ou une déduction. */
  unit_price: number
  line_total: number
  /** Facture groupée : le devis que facture la ligne. */
  source_quote_id?: number | null
}

export interface InvoicePayment {
  id: number
  amount: number
  paid_at: string | null
  method: Labelled<PaymentMethod>
  /** Acompte payé sur le devis, déduit de la facture (absent avec une API plus ancienne). */
  quote_deposit_id?: number | null
  reference: string | null
  note: string | null
  creator: UserRef | null
}

export interface Invoice {
  /** Montré dans l'espace client (absent si l'API ne le connaît pas). */
  client_visible?: boolean
  id: number
  client_uuid: string | null
  /** Attribué à l'émission ; `null` pour un brouillon. */
  number: string | null
  title: string
  status: Labelled<InvoiceStatus>
  scope: Labelled<InvoiceScope>
  percent: number
  quote_id: number | null
  quote?: { id: number; number: string; title: string; total: number } | null
  /** Relevés qui contiennent la facture, sur la fiche. */
  statements?: { id: number; number: string }[]
  /** Facture groupée, sur la fiche : les devis facturés. */
  quotes?: { id: number; number: string; title: string }[]
  quote_deposit_id: number | null
  client_id: number
  client?: { id: number; name: string } | null
  project_id: number | null
  project?: { id: number; name: string } | null
  issued_at: string | null
  due_at: string | null
  is_overdue: boolean
  introduction: string | null
  payment_terms: string | null
  notes: string | null
  tax_mode: Labelled<TaxMode>
  vat_rate: number
  brs_rate: number
  bank_account_id: number | null
  bank_account?: { id: number; bank_name: string; label: string | null } | null
  show_signature: boolean
  subtotal: number
  tax_amount: number
  total: number
  paid_amount: number
  /** Acomptes du devis déduits, compris dans `paid_amount` (fiche et relevé). */
  deposits_amount?: number
  /** Fiche : acomptes payés sur le devis, à déduire (à l'émission pour un brouillon). */
  deductible_deposits?: number
  /** Total des avoirs émis sur la facture. */
  credited_amount?: number
  /** Reste à payer : total − paiements − avoirs. */
  remaining_amount: number
  /** Montant qu'un nouvel avoir peut encore annuler. */
  creditable_amount?: number
  paid_at: string | null
  /** Sur la fiche. */
  lines?: InvoiceLine[]
  payments?: InvoicePayment[]
  credit_notes?: CreditNote[]
  reminders?: InvoiceReminder[]
  emails?: QuoteEmailRecord[]
  creator?: UserRef | null
  issuer?: UserRef | null
  /** `edit` : brouillon modifiable ; `issue` : émettre ou annuler. */
  can: { update: boolean; edit: boolean; issue: boolean; delete: boolean }
  created_at: string | null
  updated_at: string | null
  deleted_at: string | null
}

/** Relevé : factures émises d'un client dans un seul document. Montants : ceux de ses factures (annulées exclues). */
export interface InvoiceStatement {
  id: number
  number: string
  title: string
  notes: string | null
  issued_at: string | null
  client_id: number
  client?: { id: number; name: string } | null
  /** Dans l'ordre choisi à la main (`manual_order`), sinon de la plus ancienne à la plus récente. */
  invoices?: Invoice[]
  /** Absent : l'API ne sait pas encore ordonner. */
  manual_order?: boolean
  invoices_count: number
  total: number
  paid_amount: number
  /** Acomptes des devis déduits, compris dans `paid_amount`. */
  deposits_amount?: number
  /** Fiche : acomptes payés sur les devis, pas encore déduits des factures. */
  deductible_deposits?: number
  credited_amount: number
  remaining_amount: number
  emails?: QuoteEmailRecord[]
  creator?: UserRef | null
  can: { update: boolean; delete: boolean }
  created_at: string | null
}

export interface InvoiceStatementPayload {
  client_uuid?: string
  /** Factures émises, pas encore soldées, du même client (deux au moins). */
  invoice_ids: number[]
  /** Déduire des factures les acomptes déjà payés sur leurs devis (oui par défaut). */
  deduct_deposits?: boolean
  title?: string | null
  notes?: string | null
}

export interface InvoiceStatementUpdatePayload {
  title?: string
  notes?: string | null
  issued_at?: string
  /** Liste complète des factures (deux au moins) : les absentes sont retirées, les nouvelles doivent être émises et non soldées. */
  invoice_ids?: number[]
  /** Avec `invoice_ids` : `true` garde l'ordre de la liste, `false` revient à l'ordre des dates ; absent, l'ordre ne change pas. */
  manual_order?: boolean
  /** Déduire des factures ajoutées les acomptes déjà payés sur leurs devis (oui par défaut). */
  deduct_deposits?: boolean
}

export interface InvoiceFilters extends SyncFilters {
  search?: string
  /** Plusieurs statuts séparés par des virgules. */
  status?: string
  unpaid?: boolean
  overdue?: boolean
  client_id?: number
  quote_id?: number
  project_id?: number
  year?: number
}

export interface InvoiceSummary {
  to_collect: number
  unpaid_count: number
  overdue_amount: number
  overdue_count: number
  collected_this_month: number
  drafts: number
}

/** Trois façons de créer : depuis un devis accepté, depuis un acompte prévu, ou libre. */
export type InvoiceCreatePayload = { client_uuid?: string } & (
  | { quote_id: number; scope: Exclude<InvoiceScope, 'custom'>; percent?: number; title?: string | null }
  | { quote_deposit_id: number }
  | { client_id: number; title?: string | null }
  /** Facture groupée : plusieurs devis acceptés du même client, une ligne par devis. */
  | { quote_ids: number[]; title?: string | null }
)

/** Devis accepté avec un reste à facturer, proposé pour une facture groupée. Montants hors taxes. */
export interface GroupableQuote {
  id: number
  number: string
  title: string
  issued_at: string | null
  project: { id: number; name: string } | null
  tax_mode: Labelled<TaxMode>
  vat_rate: number
  brs_rate: number
  net_amount: number
  invoiced_net: number
  remaining_to_invoice: number
  /** Acomptes payés, taxe comprise, déduits à l'émission (absent avec une API plus ancienne). */
  deposits_paid?: number
}

export interface InvoicePayload {
  title?: string
  introduction?: string | null
  payment_terms?: string | null
  notes?: string | null
  due_at?: string | null
  tax_mode?: TaxMode
  bank_account_id?: number | null
  show_signature?: boolean
}

export interface InvoiceLinePayload {
  designation: string
  reference?: string | null
  unit?: string | null
  quantity?: number
  unit_price: number
}

export interface InvoicePaymentPayload {
  amount: number
  paid_at?: string
  method: PaymentMethod
  reference?: string | null
  note?: string | null
}

// ---------------------------------------------------------------------------
// Stock : marques, fournisseurs, articles, mouvements (`stock.*`)
// ---------------------------------------------------------------------------

export interface Brand {
  id: number
  name: string
  description: string | null
  website: string | null
  logo_url: string | null
  articles_count: number
  can: { update: boolean; delete: boolean }
}

export interface Provider {
  id: number
  client_uuid: string | null
  name: string
  contact_name: string | null
  phone: string | null
  email: string | null
  address: string | null
  latitude: number | null
  longitude: number | null
  website: string | null
  description: string | null
  logo_url: string | null
  articles_count: number
  /** Sur la fiche. */
  purchases_count: number | null
  can: { update: boolean; delete: boolean }
  updated_at: string | null
  deleted_at: string | null
}

export type ProviderPayload = Partial<Omit<Provider, 'id' | 'articles_count' | 'purchases_count' | 'logo_url' | 'can' | 'updated_at' | 'deleted_at'>> & { name?: string }

export type StockMovementType = 'in' | 'out' | 'inventory' | 'purchase' | 'delivery'
/** Stock neuf, ou d'occasion (déposé d'un chantier, retourné, récupéré). */
export type StockCondition = 'new' | 'used'

export const STOCK_MOVEMENT_LABELS: Record<StockMovementType, string> = {
  in: 'Entrée',
  out: 'Sortie',
  inventory: 'Inventaire',
  purchase: "Réception d'achat",
  delivery: 'Bordereau de livraison',
}

export interface StockMovement {
  id: number
  client_uuid: string | null
  article_id: number
  article?: { id: number; designation: string; reference: string | null; unit: string | null } | null
  type: Labelled<StockMovementType>
  /** Stock concerné : neuf ou occasion. */
  condition: Labelled<StockCondition>
  /** Positif : entrée ; négatif : sortie. */
  quantity: number
  quantity_after: number
  reason: string | null
  source: { type: string; id: number; number: string | null; quote_id: number | null } | null
  project_id: number | null
  project?: { id: number; name: string } | null
  /** `costs.view`. */
  unit_cost?: number | null
  creator?: UserRef | null
  moved_at: string | null
}

export interface Article {
  id: number
  client_uuid: string | null
  designation: string
  reference: string | null
  barcode: string | null
  description: string | null
  category: Labelled<QuoteLineCategory>
  unit: string | null
  brand_id: number | null
  brand?: { id: number; name: string } | null
  /** Fournisseur principal : le coût de l'article suit le prix de son offre. */
  provider_id: number | null
  provider?: { id: number; name: string } | null
  /** Sur la fiche : nombre de fournisseurs (offres). */
  providers_count?: number
  quantity: number
  /** Stock d'occasion, à part du neuf : ni seuil ni achat. */
  used_quantity: number
  min_quantity: number | null
  is_low: boolean
  storage_location_id: number | null
  plan_icon_id?: number | null
  storage_location?: { id: number; name: string; code: string | null; path?: string } | null
  /** Nom de l'emplacement. */
  location: string | null
  weight: number | null
  image_url: string | null
  /** Marge autour de la photo, en % de son cadre (0 à 30) : voir `imagePaddingStyle`. */
  image_padding: number
  is_active: boolean
  /** `prices.view` : coût × coefficient. */
  unit_price?: number
  /** `costs.view`. */
  unit_cost?: number
  coefficient?: number
  /** Acheté à l'étranger (`costs.view`) : prix en devise, d'où le coût en F CFA est calculé. */
  foreign_price?: number | null
  foreign_currency?: ForeignCurrency | null
  stock_value?: number
  /** Sur la fiche. */
  dependencies?: Array<{ id: number; designation: string; reference: string | null; unit: string | null; quantity: number; stock: number }>
  movements?: StockMovement[]
  can: { update: boolean; delete: boolean; move: boolean }
  created_at: string | null
  updated_at: string | null
  deleted_at: string | null
}

/**
 * Offre d'un fournisseur pour un article (`articles/{id}/providers`). Prix et dernier prix payé avec `costs.view`.
 * Le coût de l'article suit le prix de l'offre du fournisseur principal ; une réception d'achat enregistre le dernier prix payé.
 */
export interface ArticleOffer {
  id: number
  article_id: number
  provider_id: number
  provider?: { id: number; name: string; phone: string | null; email: string | null; deleted: boolean } | null
  /** Sur la liste d'un fournisseur. */
  article?: { id: number; designation: string; reference: string | null; quantity: number; min_quantity: number | null; is_low: boolean } | null
  /** Fournisseur principal de l'article. */
  is_preferred: boolean | null
  /** Référence chez ce fournisseur (reprise sur les lignes d'achat). */
  provider_reference: string | null
  lead_time_days: number | null
  min_order_quantity: number | null
  url: string | null
  notes: string | null
  is_active: boolean
  unit_cost?: number | null
  foreign_price?: number | null
  foreign_currency?: ForeignCurrency | null
  price_updated_at?: string | null
  last_purchase_cost?: number | null
  last_purchased_at?: string | null
  created_at: string | null
  updated_at: string | null
}

export interface ArticleOfferPayload {
  provider_reference?: string | null
  /** `costs.view`. */
  unit_cost?: number | null
  foreign_price?: number | null
  foreign_currency?: ForeignCurrency | null
  lead_time_days?: number | null
  min_order_quantity?: number | null
  url?: string | null
  notes?: string | null
  is_active?: boolean
  /** En faire le fournisseur principal (son prix devient le coût de l'article). */
  preferred?: boolean
}

export interface ArticleFilters extends SyncFilters {
  search?: string
  barcode?: string
  brand_id?: number
  provider_id?: number
  storage_location_id?: number
  /** Avec les articles rangés dans les sous-emplacements. */
  nested?: boolean
  /** Plusieurs catégories séparées par des virgules. */
  category?: string
  low?: boolean
  /** Seulement les articles qui ont du stock d'occasion. */
  used?: boolean
  /** Seulement les articles sans photo. */
  without_image?: boolean
  /** `all` : actifs et inactifs. */
  active?: boolean | 'all'
  /** Ordre : désignation (par défaut), `recent` (dernier ajouté d'abord), `oldest` (premier ajouté d'abord). */
  sort?: 'designation' | 'recent' | 'oldest'
}

export interface ArticlePayload {
  client_uuid?: string
  designation?: string
  reference?: string | null
  barcode?: string | null
  description?: string | null
  category?: QuoteLineCategory
  unit?: string | null
  brand_id?: number | null
  provider_id?: number | null
  /** `costs.view`. */
  unit_cost?: number
  coefficient?: number
  /** Prix en euro ou dollar : l'API en calcule le coût (`unit_cost`) ; `null` l'efface. */
  foreign_price?: number | null
  foreign_currency?: ForeignCurrency | null
  min_quantity?: number | null
  storage_location_id?: number | null
  /** Icône sur les plans (ses équipements la prennent). */
  plan_icon_id?: number | null
  weight?: number | null
  /** Marge autour de la photo, en % de son cadre (0 à 30). */
  image_padding?: number
  is_active?: boolean
  /** À la création : enregistrée comme un inventaire. */
  initial_quantity?: number | null
}

export interface StockMovementPayload {
  client_uuid?: string
  type: 'in' | 'out' | 'inventory'
  /** Inventaire : la quantité comptée. */
  quantity: number
  /** Stock concerné ; neuf par défaut. */
  condition?: StockCondition
  reason?: string | null
  project_id?: number | null
  moved_at?: string
}

export interface StockSummary {
  articles: number
  low: number
  out: number
  /** `costs.view`. */
  stock_value?: number
}

// ---------------------------------------------------------------------------
// Achats (`purchases.*`) — montants avec `costs.view`
// ---------------------------------------------------------------------------

export type PurchaseStatus = 'draft' | 'price_request' | 'ordered' | 'partially_received' | 'received' | 'cancelled'

/** Paiement de l'achat au fournisseur. */
export type PurchasePaymentStatus = 'unpaid' | 'partial' | 'paid'

export interface PurchasePayment {
  id: number
  amount: number
  paid_at: string | null
  method: Labelled<PaymentMethod>
  reference: string | null
  note: string | null
  creator: UserRef | null
}

export interface PurchasePaymentPayload {
  /** File d'attente du mobile : un paiement envoyé deux fois n'est enregistré qu'une fois. */
  client_uuid?: string
  amount: number
  paid_at?: string
  method: PaymentMethod
  reference?: string | null
  note?: string | null
}

/** Document envoyé au fournisseur : la demande de prix (sans prix) ou le bon de commande. */
export type PurchaseEmailDocument = 'price_request' | 'purchase_order'

export interface PurchaseLine {
  id: number
  position: number
  article_id: number | null
  /** Ligne de devis d'où vient la ligne (commande depuis un devis). */
  quote_line_id: number | null
  article: { id: number; designation: string; quantity: number } | null
  designation: string
  reference: string | null
  unit: string | null
  quantity: number
  received_quantity: number
  remaining_quantity: number
  unit_cost?: number
  line_total?: number
}

export interface Purchase {
  id: number
  client_uuid: string | null
  number: string
  /** Numéro de la demande de prix (DP-…), une fois demandée. */
  price_request_number: string | null
  price_requested_at: string | null
  title: string | null
  status: Labelled<PurchaseStatus>
  provider_id: number
  provider?: { id: number; name: string; phone?: string | null; email?: string | null } | null
  project_id: number | null
  project?: { id: number; name: string } | null
  ordered_at: string | null
  expected_at: string | null
  is_late: boolean
  received_at: string | null
  tax_mode: Labelled<TaxMode>
  vat_rate: number
  subtotal?: number
  tax_amount?: number
  total?: number
  /** `costs.view` : montant payé au fournisseur, reste à payer, statut. */
  paid_amount?: number
  remaining_amount?: number
  payment_status?: Labelled<PurchasePaymentStatus>
  notes: string | null
  lines?: PurchaseLine[]
  /** Devis d'où viennent des lignes (avec les lignes). */
  quotes?: Array<{ id: number; number: string; title: string }>
  receptions?: Array<{
    id: number
    received_at: string | null
    lines: Array<{ purchase_line_id: number; article_id: number | null; designation: string; quantity: number }>
    note: string | null
    receiver: UserRef | null
  }>
  /** `costs.view`. */
  payments?: PurchasePayment[]
  /** E-mails envoyés au fournisseur. */
  emails?: QuoteEmailRecord[]
  creator?: UserRef | null
  can: { update: boolean; edit: boolean; order: boolean; price_request: boolean; pay: boolean; receive: boolean; delete: boolean }
  created_at: string | null
  updated_at: string | null
  deleted_at: string | null
}

/** Achats d'un devis : quantité déjà commandée par ligne (hors achats annulés) et achats concernés. */
export interface QuotePurchases {
  /** Clé : id de la ligne du devis. */
  ordered: Record<string, number>
  /**
   * Fournisseur de chaque ligne à commander (hors forfaits), clé : id de la ligne du devis.
   * Sinon ce qui manque : `no_article` (ligne non liée au stock), `no_provider` (article sans fournisseur).
   */
  providers: Record<string, { provider: { id: number; name: string } | null; missing: 'no_article' | 'no_provider' | null }>
  purchases: Array<{
    id: number
    number: string
    title: string | null
    status: Labelled<PurchaseStatus>
    provider: { id: number; name: string } | null
    /** Brouillon modifiable : on peut y ajouter des lignes. */
    can_edit: boolean
  }>
}

/**
 * Commander des lignes d'un devis : dans un achat en brouillon (`purchase_id`), un nouvel achat (`provider_id`),
 * ou, sans l'un ni l'autre, réparties par fournisseur (voir `quotes.toPurchases`).
 */
export interface QuotePurchasePayload {
  purchase_id?: number
  provider_id?: number
  title?: string | null
  lines: Array<{ quote_line_id: number; quantity: number }>
}

export interface PurchaseFilters extends SyncFilters {
  search?: string
  status?: string
  /** Commandés, pas encore tout reçus. */
  open?: boolean
  /** Liste séparée par des virgules (`unpaid,partial`). */
  payment_status?: string
  /** Commandés, pas encore soldés. */
  unpaid?: boolean
  provider_id?: number
  project_id?: number
}

export interface PurchaseLinePayload {
  article_id?: number | null
  designation?: string
  reference?: string | null
  unit?: string | null
  quantity?: number
  /** `costs.view`. */
  unit_cost?: number
}

export interface PurchasePayload {
  client_uuid?: string
  provider_id?: number
  project_id?: number | null
  title?: string | null
  expected_at?: string | null
  tax_mode?: 'vat' | 'none'
  notes?: string | null
  /** À la création : articles de ce fournisseur sous leur seuil. */
  low_stock?: boolean
  lines?: PurchaseLinePayload[]
}

export interface PurchaseReceivePayload {
  /** File d'attente du mobile : une réception envoyée deux fois n'est faite qu'une fois. */
  client_uuid?: string
  /** Absent : tout le reste à recevoir. */
  lines?: Array<{ id: number; quantity: number }>
  received_at?: string
  note?: string | null
  /** Oui par défaut : le coût des articles prend le prix d'achat. */
  update_costs?: boolean
}

// ---------------------------------------------------------------------------
// Comptabilité : dépenses, caisses, catégories, transactions, bilan
// ---------------------------------------------------------------------------

export type ExpenseStatus = 'submitted' | 'approved' | 'rejected' | 'reimbursed'

export const EXPENSE_STATUS_LABELS: Record<ExpenseStatus, string> = {
  submitted: 'À valider',
  approved: 'Validée',
  rejected: 'Refusée',
  reimbursed: 'Remboursée',
}

export interface ExpenseCategory {
  id: number
  name: string
  color: string | null
  is_active: boolean
  expenses_count: number
}

export interface Expense {
  id: number
  client_uuid: string | null
  label: string
  description: string | null
  amount: number
  spent_at: string | null
  status: Labelled<ExpenseStatus>
  expense_category_id: number | null
  category?: { id: number; name: string; color: string | null } | null
  expense_space_id: number | null
  space?: { id: number; name: string } | null
  project_id: number | null
  project?: { id: number; name: string } | null
  quote_id: number | null
  quote?: { id: number; number: string } | null
  provider_id: number | null
  provider?: { id: number; name: string } | null
  /** Article du stock acheté (facultatif). */
  article_id?: number | null
  article?: { id: number; designation: string; reference: string | null } | null
  vehicle_id?: number | null
  vehicle?: { id: number; name: string; plate: string | null } | null
  payment_method: Labelled<PaymentMethod> | null
  /** Payée avec son propre argent : à lui rembourser. */
  advanced: boolean
  is_paid: boolean
  to_reimburse: boolean
  rejection_reason: string | null
  decided_at: string | null
  decider?: UserRef | null
  reimbursed_at: string | null
  document?: { id: number; name: string; mime_type: string | null; download_path: string } | null
  creator?: UserRef | null
  created_by: number | null
  /** `decide` : valider, refuser, rembourser. */
  can: { update: boolean; delete: boolean; decide: boolean }
  created_at: string | null
  updated_at: string | null
  deleted_at: string | null
}

export interface ExpenseFilters extends SyncFilters {
  status?: string
  mine?: boolean
  to_reimburse?: boolean
  expense_space_id?: number
  project_id?: number
  vehicle_id?: number
  quote_id?: number
  expense_category_id?: number
  created_by?: number
  from?: string
  to?: string
  search?: string
}

export interface ExpensePayload {
  client_uuid?: string
  label?: string
  description?: string | null
  amount?: number
  spent_at?: string
  expense_category_id?: number | null
  expense_space_id?: number | null
  project_id?: number | null
  quote_id?: number | null
  provider_id?: number | null
  article_id?: number | null
  vehicle_id?: number | null
  payment_method?: PaymentMethod | null
  advanced?: boolean
  is_paid?: boolean
}

export interface ExpenseSummary {
  to_approve_count: number
  to_approve_amount: number
  to_reimburse_count: number
  to_reimburse_amount: number
  this_month: number
}

export interface ExpenseSpace {
  id: number
  name: string
  description: string | null
  is_active: boolean
  /** Versé dans la caisse. */
  funded: number
  /** Dépenses payées avec la caisse (non avancées, non refusées). */
  spent: number
  /** Dont à valider. */
  pending: number
  balance: number
  members: UserRef[]
  /** Sur la fiche. */
  fundings?: Array<{ id: number; amount: number; funded_at: string | null; method: Labelled<PaymentMethod> | null; note: string | null; creator: UserRef | null }>
  can: { update: boolean; fund: boolean; delete: boolean }
}

export interface Transaction {
  id: number
  client_uuid: string | null
  direction: 'in' | 'out'
  label: string
  amount: number
  transacted_at: string | null
  expense_category_id: number | null
  category: { id: number; name: string } | null
  project_id: number | null
  project: { id: number; name: string } | null
  client_id: number | null
  client: { id: number; name: string } | null
  provider_id: number | null
  provider: { id: number; name: string } | null
  method: Labelled<PaymentMethod> | null
  reference: string | null
  note: string | null
  creator: UserRef | null
}

export interface TransactionPayload {
  client_uuid?: string
  direction?: 'in' | 'out'
  label?: string
  amount?: number
  transacted_at?: string
  expense_category_id?: number | null
  project_id?: number | null
  client_id?: number | null
  provider_id?: number | null
  method?: PaymentMethod | null
  reference?: string | null
  note?: string | null
}

export type LedgerSource = 'invoice' | 'expense' | 'purchase' | 'transaction'

export const LEDGER_SOURCE_LABELS: Record<LedgerSource, string> = {
  invoice: 'Factures encaissées',
  expense: 'Dépenses',
  purchase: 'Achats reçus',
  transaction: 'Transactions',
}

export interface LedgerEntry {
  date: string
  direction: 'in' | 'out'
  amount: number
  label: string
  source: { type: LedgerSource; id: number; number: string | null }
  category: string | null
  project: { id: number; name: string } | null
}

export interface AccountingSummary {
  from: string
  to: string
  in: number
  out: number
  net: number
  by_month: Array<{ month: string; in: number; out: number }>
  by_category: Array<{ direction: 'in' | 'out'; category: string; amount: number }>
  by_source: Array<{ source: LedgerSource; in: number; out: number }>
}

export interface AccountingFilters {
  from?: string
  to?: string
  project_id?: number
}

// ---------------------------------------------------------------------------
// Tâches et planning (`tasks.*`)
// ---------------------------------------------------------------------------

export type TaskStatus = 'todo' | 'in_progress' | 'blocked' | 'done' | 'cancelled'

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  todo: 'À faire',
  in_progress: 'En cours',
  blocked: 'Bloquée',
  done: 'Terminée',
  cancelled: 'Annulée',
}

export const OPEN_TASK_STATUSES: TaskStatus[] = ['todo', 'in_progress', 'blocked']

export interface Subtask {
  id: number
  position: number
  title: string
  is_done: boolean
}

export interface Task {
  id: number
  client_uuid: string | null
  title: string
  description: string | null
  status: Labelled<TaskStatus>
  priority: Labelled<Priority>
  project_id: number | null
  project?: { id: number; name: string; address: string | null; latitude: number | null; longitude: number | null; client?: { id: number; name: string } | null } | null
  client_id: number | null
  client?: { id: number; name: string; address: string | null } | null
  /** Jamais envoyé à un technicien. */
  quote_id: number | null
  quote?: { id: number; number: string } | null
  client_request_id: number | null
  location: string | null
  /** Heure locale, sans fuseau : « 2026-11-23T08:30:00 ». */
  starts_at: string | null
  ends_at: string | null
  due_date: string | null
  is_overdue: boolean
  assignees?: UserRef[]
  subtasks: Subtask[]
  subtasks_done: number
  subtasks_count: number
  completed_at: string | null
  completer?: UserRef | null
  creator?: UserRef | null
  created_by: number | null
  /** `progress` : statut, sous-tâches, notes et photos (personnes affectées comprises). */
  can: { update: boolean; progress: boolean; assign: boolean; delete: boolean }
  created_at: string | null
  updated_at: string | null
  deleted_at: string | null
}

export interface TaskFilters extends SyncFilters {
  status?: string
  open?: boolean
  /** Identifiant, ou « me ». */
  assigned_to?: number | 'me'
  project_id?: number
  client_id?: number
  quote_id?: number
  priority?: Priority
  overdue?: boolean
  /** Avec `to` : créneau au planning qui chevauche la période. */
  from?: string
  to?: string
  unscheduled?: boolean
  search?: string
}

export interface TaskPayload {
  client_uuid?: string
  title?: string
  description?: string | null
  status?: TaskStatus
  priority?: Priority
  project_id?: number | null
  client_id?: number | null
  quote_id?: number | null
  client_request_id?: number | null
  location?: string | null
  /** « AAAA-MM-JJ HH:MM », heure locale. */
  starts_at?: string | null
  ends_at?: string | null
  due_date?: string | null
  /** `tasks.assign`. */
  assignee_ids?: number[]
  /** À la création seulement. */
  subtasks?: string[]
}

export interface TaskSummary {
  mine_open: number
  mine_today: number
  mine_overdue: number
  overdue: number
  unassigned: number
}

// ---------------------------------------------------------------------------
// Emplacements du stock ; boîte mail des demandes ; liens d'une demande
// ---------------------------------------------------------------------------

/** Emplacement du stock, éventuellement rangé dans un autre (magasin › armoire › étagère › bac). */
export interface StorageLocation {
  id: number
  /** Emplacement qui le contient (null : à la racine). */
  parent_id: number | null
  name: string
  /** « Magasin › Armoire A › Étagère 2 ». */
  path: string
  /** 0 à la racine. */
  depth: number
  children_count: number
  code: string | null
  description: string | null
  is_active: boolean
  /** Articles rangés directement ici. */
  articles_count: number
  /** Pièces rangées directement ici (somme des quantités). */
  units: number
  /** Avec les sous-emplacements, à tous les niveaux. */
  total_articles_count: number
  total_units: number
  can: { update: boolean; delete: boolean }
}

/** Fiche d'un emplacement : ses parents (de la racine au parent direct) et ses sous-emplacements directs. */
export interface StorageLocationDetail extends StorageLocation {
  ancestors: Array<{ id: number; name: string }>
  children: StorageLocation[]
}

export interface StorageLocationPayload {
  parent_id?: number | null
  name?: string
  code?: string | null
  description?: string | null
  is_active?: boolean
}

/** Séparateur des chemins d'emplacements. */
export const STORAGE_PATH_SEPARATOR = ' › '

export type ClientRequestLinkType = 'task' | 'invoice' | 'delivery_note' | 'quote' | 'project'

export const CLIENT_REQUEST_LINK_TYPES: Array<{ value: ClientRequestLinkType; label: string }> = [
  { value: 'task', label: 'Tâche' },
  { value: 'invoice', label: 'Facture' },
  { value: 'delivery_note', label: 'Bordereau' },
  { value: 'quote', label: 'Devis' },
  { value: 'project', label: 'Projet' },
]

export interface ClientRequestLink {
  id: number
  type: ClientRequestLinkType
  type_label: string
  target_id: number
  label: string
  /** Bordereau : devis qui le porte. */
  quote_id: number | null
}

export type InboundEmailStatus = 'new' | 'converted' | 'ignored'

export interface InboundEmail {
  id: number
  from_email: string | null
  from_name: string | null
  to: string | null
  subject: string
  preview: string
  /** Sur la fiche. */
  body_text?: string | null
  has_html?: boolean
  received_at: string | null
  status: Labelled<InboundEmailStatus>
  client: { id: number; name: string } | null
  client_request_id: number | null
  attachments: Array<{ index: number; name: string; mime: string; size: number }>
  handler?: UserRef | null
  handled_at: string | null
}

export interface InboundEmailMeta extends PaginationMeta {
  new_count: number
  configured: boolean
  address: string | null
}

// ---------------------------------------------------------------------------
// Imprimantes réseau : scans et impressions (`printing.*`)
// ---------------------------------------------------------------------------

export interface Printer {
  id: number
  name: string
  location: string | null
  model: string | null
  /** Adresse IP ou nom sur le réseau local (page de réglage : http://adresse). */
  network_address: string | null
  is_default: boolean
  is_active: boolean
  /** Adresse d'impression par e-mail renseignée et imprimante active. */
  can_print_by_email: boolean
  /** Réglages, avec `printing.manage` seulement. */
  print_email?: string | null
  scan_sender?: string | null
  scan_folder?: string | null
  notes: string | null
  created_at: string | null
  updated_at: string | null
}

export interface PrinterPayload {
  name: string
  location?: string | null
  model?: string | null
  network_address?: string | null
  print_email?: string | null
  scan_sender?: string | null
  scan_folder?: string | null
  is_default?: boolean
  is_active?: boolean
  notes?: string | null
}

export type PrintJobStatus = 'sent' | 'failed'

export interface PrintJob {
  id: number
  printer: { id: number; name: string } | null
  document_id: number | null
  name: string
  copies: number
  size: number
  status: Labelled<PrintJobStatus>
  error: string | null
  creator?: UserRef | null
  created_at: string | null
}

export type ScanSource = 'email' | 'folder' | 'upload'
export type ScanStatus = 'new' | 'attached' | 'ignored'

export interface Scan {
  id: number
  name: string
  mime_type: string | null
  size: number
  source: Labelled<ScanSource>
  status: Labelled<ScanStatus>
  printer: { id: number; name: string } | null
  sender: string | null
  subject: string | null
  received_at: string | null
  /** Chemin à passer à `api.scans.file` (fichier privé). */
  file_path: string
  document_id: number | null
  /** Fiche à laquelle le scan a été rattaché. */
  attached_to: { type: AttachableType; id: number; label: string } | null
  creator?: UserRef | null
  handler?: UserRef | null
  handled_at: string | null
}

export interface ScanMeta extends PaginationMeta {
  new_count: number
  email: { configured: boolean; address: string | null }
  folder: { configured: boolean }
}

export interface ScanFilters {
  status?: ScanStatus | 'all'
  search?: string
  printer_id?: number
  page?: number
  per_page?: number
}

export interface ScanFetchResult {
  imported: number
  skipped: number
  failed: number
  errors: string[]
}

// ---------------------------------------------------------------------------
// Journaux d'intervention (`journals.*`)
// ---------------------------------------------------------------------------

export type JournalType = 'intervention' | 'installation' | 'maintenance' | 'repair' | 'visit' | 'other'

export const JOURNAL_TYPES: Array<{ value: JournalType; label: string }> = [
  { value: 'intervention', label: 'Intervention' },
  { value: 'installation', label: 'Installation' },
  { value: 'maintenance', label: 'Maintenance' },
  { value: 'repair', label: 'Dépannage' },
  { value: 'visit', label: 'Visite technique' },
  { value: 'other', label: 'Autre' },
]

export interface JournalSection {
  id?: number
  position?: number
  title: string
  body: string | null
  /** Photos de la section (documents du type `journal-sections`). */
  photos?: Document[]
}

export interface JournalParticipant {
  id: number
  user_id: number | null
  contact_id: number | null
  name: string
  role: string | null
  /** Membre de l'équipe, contact du client, ou nom libre. */
  kind: 'team' | 'contact' | 'other'
}

export interface JournalParticipantPayload {
  user_id?: number | null
  contact_id?: number | null
  name?: string | null
  role?: string | null
}

export interface Journal {
  /** Montré dans l'espace client (absent si l'API ne le connaît pas). */
  client_visible?: boolean
  id: number
  client_uuid: string | null
  title: string
  type: Labelled<JournalType>
  date: string | null
  starts_at: string | null
  ends_at: string | null
  project_id: number | null
  project?: { id: number; name: string } | null
  client_id: number | null
  client?: { id: number; name: string } | null
  /** Jamais envoyé à un technicien. */
  quote_id: number | null
  quote?: { id: number; number: string } | null
  task_id: number | null
  task?: { id: number; title: string } | null
  summary: string | null
  latitude: number | null
  longitude: number | null
  sections?: JournalSection[]
  participants?: JournalParticipant[]
  photos_count?: number
  /** Envois du rapport par e-mail. */
  emails?: QuoteEmailRecord[]
  creator?: UserRef | null
  created_by: number | null
  can: { update: boolean; delete: boolean }
  created_at: string | null
  updated_at: string | null
  deleted_at: string | null
}

export interface JournalFilters extends SyncFilters {
  project_id?: number
  client_id?: number
  task_id?: number
  type?: JournalType
  from?: string
  to?: string
  mine?: boolean
  search?: string
}

export interface JournalPayload {
  client_uuid?: string
  title?: string
  type?: JournalType
  date?: string
  /** « AAAA-MM-JJ HH:MM », heure locale. */
  starts_at?: string | null
  ends_at?: string | null
  project_id?: number | null
  client_id?: number | null
  quote_id?: number | null
  /** Depuis une tâche : projet, client et intervenants repris. */
  task_id?: number | null
  summary?: string | null
  latitude?: number | null
  longitude?: number | null
  /**
   * Remplacent la liste : une section avec son `id` est modifiée (ses photos restent),
   * sans `id` elle est créée ; les sections absentes sont retirées avec leurs photos.
   */
  sections?: Array<{ id?: number; title: string; body?: string | null }>
  participants?: JournalParticipantPayload[]
}

// ---------------------------------------------------------------------------
// Espace technicien : informations temporaires et demandes d'accès
// ---------------------------------------------------------------------------

export type TechShareCategory = 'info' | 'access' | 'equipment' | 'document'

export const TECH_SHARE_CATEGORIES: Array<{ value: TechShareCategory; label: string }> = [
  { value: 'info', label: 'Information' },
  { value: 'access', label: 'Accès / codes' },
  { value: 'equipment', label: 'Matériel' },
  { value: 'document', label: 'Document' },
]

export interface TechShareRecipient {
  id: number
  full_name: string
  read_at: string | null
}

/** Information temporaire : à l'expiration, `content` et `files` sont vides. */
export interface TechShare {
  id: number
  client_uuid: string | null
  category: Labelled<TechShareCategory>
  title: string
  content: string | null
  project_id: number | null
  project?: { id: number; name: string } | null
  task_id: number | null
  task?: { id: number; title: string; status: string } | null
  expires_at: string | null
  /** Expire quand la tâche est terminée ou annulée. */
  expires_with_task: boolean
  expired: boolean
  expired_at: string | null
  recipients?: TechShareRecipient[]
  /** Je fais partie des destinataires. */
  is_recipient: boolean
  /** Ma lecture (si je suis destinataire). */
  read_at: string | null
  files?: Document[]
  creator?: UserRef | null
  created_by: number | null
  can: { update: boolean; delete: boolean }
  created_at: string | null
  updated_at: string | null
  deleted_at: string | null
}

export interface TechShareFilters extends SyncFilters {
  status?: 'active' | 'expired'
  received?: boolean
  mine?: boolean
  project_id?: number
  task_id?: number
  search?: string
}

export interface TechSharePayload {
  client_uuid?: string
  category?: TechShareCategory
  title?: string
  content?: string | null
  project_id?: number | null
  task_id?: number | null
  /** Date et heure ISO 8601 (heure du serveur pour l'expiration). */
  expires_at?: string | null
  expires_with_task?: boolean
  /** Remplacent la liste. */
  recipients?: number[]
}

export type AccessRequestStatus = 'pending' | 'approved' | 'rejected'

export const ACCESS_REQUEST_STATUSES: Array<{ value: AccessRequestStatus; label: string }> = [
  { value: 'pending', label: 'En attente' },
  { value: 'approved', label: 'Acceptée' },
  { value: 'rejected', label: 'Refusée' },
]

export interface TechAccessRequest {
  id: number
  client_uuid: string | null
  subject: string
  reason: string | null
  needed_on: string | null
  status: Labelled<AccessRequestStatus>
  user_id: number
  user?: UserRef | null
  project_id: number | null
  project?: { id: number; name: string } | null
  task_id: number | null
  task?: { id: number; title: string } | null
  response: string | null
  decided_at: string | null
  decider?: UserRef | null
  /** Information envoyée en réponse. */
  tech_share_id: number | null
  can: { decide: boolean; delete: boolean }
  created_at: string | null
  updated_at: string | null
  deleted_at: string | null
}

export interface TechAccessRequestFilters extends SyncFilters {
  status?: AccessRequestStatus
  pending?: boolean
  mine?: boolean
  project_id?: number
}

export interface TechAccessRequestPayload {
  client_uuid?: string
  subject: string
  reason?: string | null
  needed_on?: string | null
  project_id?: number | null
  task_id?: number | null
}

export interface AccessRequestDecision {
  decision: 'approved' | 'rejected'
  /** Obligatoire pour un refus. */
  response?: string | null
  /** Information envoyée au demandeur (accord). */
  share?: { title?: string | null; content: string; category?: TechShareCategory; expires_at: string } | null
}

// ---------------------------------------------------------------------------
// Suivi de chantier : bâtiments, systèmes installés, équipements, avancement, PV
// ---------------------------------------------------------------------------

export interface SiteRoom {
  id: number
  name: string
  description: string | null
  position: number
}

export interface SiteLevel extends SiteRoom {
  rooms: SiteRoom[]
}

export interface SiteBuilding extends SiteRoom {
  levels: SiteLevel[]
}

export type EquipmentStatus = 'planned' | 'installed' | 'commissioned' | 'faulty' | 'removed'

export const EQUIPMENT_STATUSES: Array<{ value: EquipmentStatus; label: string }> = [
  { value: 'planned', label: 'Prévu' },
  { value: 'installed', label: 'Posé' },
  { value: 'commissioned', label: 'Mis en service' },
  { value: 'faulty', label: 'En panne' },
  { value: 'removed', label: 'Déposé' },
]

export interface Characteristic {
  label: string
  value: string
}

/** Équipement : l'article lié est donné sans aucun prix. */
export interface Equipment {
  id: number
  client_uuid: string | null
  installed_system_id: number
  /** Équipement secondaire (disque d'un enregistreur…). */
  parent_id: number | null
  name: string
  type: string | null
  model: string | null
  serial_number: string | null
  quantity: number
  status: Labelled<EquipmentStatus>
  characteristics: Characteristic[]
  description: string | null
  position: number
  article_id: number | null
  /** Ligne du devis dont l'appareil a été créé. */
  quote_line_id?: number | null
  /** Article du stock lié, sans prix ; photo et marge comme sur la fiche article (`imagePaddingStyle`). */
  article?: { id: number; designation: string; reference: string | null; image_url?: string | null; image_padding?: number; plan_icon_id?: number | null } | null
  level_id: number | null
  room_id: number | null
  updated_at: string | null
}

export interface EquipmentPayload {
  client_uuid?: string
  installed_system_id?: number
  parent_id?: number | null
  article_id?: number | null
  level_id?: number | null
  room_id?: number | null
  name?: string | null
  type?: string | null
  model?: string | null
  serial_number?: string | null
  quantity?: number
  status?: EquipmentStatus
  characteristics?: Characteristic[]
  description?: string | null
  position?: number
}

export interface ProgressEntry {
  id: number
  date: string | null
  percent: number
  note: string | null
  /** « equipment » : calculé depuis l'état des équipements ; null : saisi. */
  source?: 'equipment' | null
  creator: UserRef | null
}

export interface InstalledSystem {
  id: number
  project_id: number
  building_id: number | null
  system_id: number | null
  system?: { id: number; name: string; icon: string | null; documents_count?: number } | null
  /** Documents propres à ce système sur ce chantier. */
  documents_count?: number
  name: string
  description: string | null
  position: number
  /** Pourcentage du relevé le plus récent. */
  progress: number
  /** Avancement calculé depuis l'état des équipements (désactivable). */
  auto_progress?: boolean
  progress_entries?: ProgressEntry[]
  equipment?: Equipment[]
  updated_at: string | null
}

export interface InstalledSystemPayload {
  system_id?: number | null
  building_id?: number | null
  name?: string | null
  description?: string | null
  position?: number
  auto_progress?: boolean
}

/** Chantier complet d'un projet. */
export interface Site {
  project: { id: number; name: string }
  buildings: SiteBuilding[]
  systems: InstalledSystem[]
  /** Baies (racks) du chantier. */
  racks?: Rack[]
  /** Moyenne des systèmes. */
  progress: number
  equipment_count: number
  reception_reports_count: number
  can: { manage: boolean; create: boolean; delete: boolean }
  updated_at: string | null
}

export interface SiteSystem {
  id: number
  name: string
  icon: string | null
  description: string | null
  /** Documents de référence (fiches techniques, schémas types), joints au catalogue. */
  documents_count?: number
}

export interface PlacePayload {
  name?: string
  description?: string | null
  position?: number
}

export type ReceptionStatus = 'draft' | 'with_reserves' | 'accepted' | 'signed'

export const RECEPTION_STATUSES: Array<{ value: ReceptionStatus; label: string }> = [
  { value: 'draft', label: 'Brouillon' },
  { value: 'with_reserves', label: 'Réception avec réserves' },
  { value: 'accepted', label: 'Réception sans réserve' },
  { value: 'signed', label: 'Signé' },
]

export type ReceptionParty = 'client' | 'owner' | 'engineer' | 'inspector'

export interface Reserve {
  text: string
  lifted_at: string | null
}

export interface ReceptionReport {
  /** Montré dans l'espace client (absent si l'API ne le connaît pas). */
  client_visible?: boolean
  id: number
  project_id: number
  project?: { id: number; name: string }
  quote_id: number | null
  quote?: { id: number; number: string | null; title: string } | null
  title: string
  subtitle: string | null
  date: string | null
  status: Labelled<ReceptionStatus>
  location: string | null
  parties: Array<{ key: ReceptionParty; label: string; name: string | null; logo_url: string | null }>
  observations: string | null
  reserves: Reserve[]
  systems?: Array<{ id: number; name: string; progress: number }>
  creator?: UserRef | null
  can: { update: boolean; delete: boolean }
  created_at: string | null
  updated_at: string | null
}

export interface ReceptionReportPayload {
  title?: string
  subtitle?: string | null
  date?: string
  status?: ReceptionStatus
  location?: string | null
  quote_id?: number | null
  client_name?: string | null
  owner_name?: string | null
  engineer_name?: string | null
  inspector_name?: string | null
  observations?: string | null
  reserves?: Reserve[]
  /** Systèmes réceptionnés ; à la création, tous par défaut. */
  system_ids?: number[]
}

// --- Plans, quantitatifs, fiches -------------------------------------------------------

export interface PlanMarker {
  id: number
  client_uuid: string | null
  equipment_id: number | null
  /** Icône choisie sur le repère (sinon celle de l'article). */
  plan_icon_id: number | null
  /** Calque choisi sur le repère (sinon le système de l'équipement). */
  installed_system_id: number | null
  /** Icône affichée : celle du repère, sinon celle de l'article de l'équipement. */
  icon_id: number | null
  /** Calque : système installé, ou null (« Sans système »). */
  layer_id: number | null
  page: number
  /** Position relative, de 0 (gauche / haut) à 1 (droite / bas). */
  x: number
  y: number
  /** Taille : part de la largeur du plan (0,03 = 3 %). */
  size: number
  /** Rotation en degrés (0 à 359). */
  rotation: number
  /** Symbole retourné en miroir (gauche ↔ droite), avant la rotation ; les codes (DOF, NC2…) restent lisibles. */
  mirrored: boolean
  label: string | null
  show_label: boolean
  color: string | null
}

/** Place de la légende : sous le plan, à droite, ou posée sur le plan (à déplacer). */
export type LegendPosition = 'below' | 'right' | 'overlay'

export interface PlanSettings {
  /** Calques masqués : identifiants de systèmes en texte, `none` pour les repères sans système. */
  hidden_layers: string[]
  legend: boolean
  labels: boolean
  legend_position: LegendPosition
  /** Légende posée sur le plan : coin haut gauche, de 0 à 1. */
  legend_x: number
  legend_y: number
  /** Taille de la légende (1 = normale, de 0,5 à 2,5). */
  legend_scale: number
}

/** Aperçu d'une page (plan, repères visibles, légende) envoyé par l'éditeur, utilisé dans les PDF. */
export interface PlanRender {
  page: number
  path: string
  width: number | null
  height: number | null
  updated_at: string | null
}

export interface Plan {
  id: number
  project_id: number
  building_id: number | null
  level_id: number | null
  name: string
  /** `cad` : plan DashCAD (projet ouvert par `api.plans.cad`) ; `image` et `pdf` : anciens plans, en lecture seule. */
  kind: PlanKind
  /** Plans DashCAD : augmente à chaque enregistrement (contre les écrasements). */
  revision: number
  mime: string
  size: number
  position: number
  /** Fichier privé : à télécharger avec le jeton (`api.plans.file`). */
  download_path: string
  settings: PlanSettings
  renders: PlanRender[]
  markers?: PlanMarker[]
  /** Liste de tous les plans (`api.plans.all`). */
  project?: { id: number; name: string } | null
  building?: { id: number; name: string } | null
  level?: { id: number; name: string } | null
  updated_at: string | null
}

export type PlanKind = 'image' | 'pdf' | 'cad'

/** Projet DashCAD d'un plan (`GET plans/{id}/cad`) : texte JSON, comme un fichier .dashcad. */
export interface PlanCad {
  id: number
  name: string
  revision: number
  doc: string
}

/** Symbole DashCAD lié à un équipement du chantier (position relative dans le dessin, de 0 à 1). */
export interface PlanCadMarker {
  equipment_id: number
  label?: string | null
  x: number
  y: number
}

export interface PlanCadSavePayload {
  doc: string
  /** Révision ouverte. */
  base_revision: number
  name?: string | null
  /** Aperçu (data URL JPEG ou PNG) : il va dans le DOE et le PDF du plan. */
  render?: string | null
  render_width?: number | null
  render_height?: number | null
  markers?: PlanCadMarker[]
  /** `fail` (défaut) : 409 si le plan a changé ailleurs ; `copy` : enregistré comme nouveau plan ; `overwrite`. */
  on_conflict?: 'fail' | 'copy' | 'overwrite'
  /** Mobile : contre les doublons si l'envoi est rejoué. */
  client_uuid?: string
}

export interface PlanCadSaved {
  data: Plan
  meta: { conflict: boolean; copied: boolean }
}

export interface PlanMarkerPayload {
  client_uuid?: string
  x?: number
  y?: number
  page?: number
  equipment_id?: number | null
  plan_icon_id?: number | null
  installed_system_id?: number | null
  size?: number
  rotation?: number
  mirrored?: boolean
  label?: string | null
  show_label?: boolean
  color?: string | null
}

/** Icône de la bibliothèque des plans : symbole intégré (`symbol`) ou image (`file_path`, jeton requis). */
export interface PlanIcon {
  id: number
  /** Clé d'une icône de la bibliothèque standard (sinon null). */
  slug?: string | null
  name: string
  category: string | null
  symbol: string | null
  /** Texte écrit dans la forme (DOF, CDI, NC2…), comme sur les légendes des plans. */
  code?: string | null
  color: string | null
  text_color?: string | null
  /** Seconde couleur, moitié basse de la forme (extincteurs). */
  secondary_color?: string | null
  position?: number
  file_path: string | null
  mime: string | null
  /** Image dont on peut changer la couleur (teinte de `color` ou du repère), nuances gardées. */
  tintable?: boolean
  /** Auteur et source d'une image sous licence (ex. « Freepik — Flaticon »), repris dans les crédits de l'application. */
  credit?: string | null
  articles_count: number | null
  updated_at: string | null
}

export interface PlanIconPayload {
  name?: string
  category?: string | null
  symbol?: string | null
  code?: string | null
  color?: string | null
  text_color?: string | null
  secondary_color?: string | null
  position?: number
  tintable?: boolean
  credit?: string | null
}

export interface QuantityRow {
  id?: number
  article_id: number | null
  article?: { id: number; designation: string; reference: string | null; image_url?: string | null; image_padding?: number } | null
  designation: string
  unit: string | null
  quantity: number
  level_id: number | null
  room_id: number | null
  description: string | null
  position?: number
}

export interface Quantity {
  id: number
  project_id: number
  building_id: number | null
  installed_system_id: number | null
  name: string
  description: string | null
  /** Devis créé à partir du quantitatif (seulement pour qui voit les devis). */
  quote?: { id: number; number: string | null; title: string } | null
  rows?: QuantityRow[]
  updated_at: string | null
}

/** Quantitatif ou systèmes du chantier en PDF : fusionné, détaillé par niveau, ou les deux. */
export type QuantityPdfMode = 'both' | 'merged' | 'levels'

export const QUANTITY_PDF_MODES: Array<{ value: QuantityPdfMode; label: string }> = [
  { value: 'both', label: 'Fusionné et détaillé par niveau' },
  { value: 'merged', label: 'Fusionné (total par article)' },
  { value: 'levels', label: 'Détaillé par niveau' },
]

export interface QuantityPayload {
  name?: string
  description?: string | null
  building_id?: number | null
  installed_system_id?: number | null
  /** Remplacent la liste. */
  rows?: Array<Pick<QuantityRow, 'article_id' | 'designation' | 'unit' | 'quantity' | 'level_id' | 'room_id' | 'description'>>
}

export interface SheetZone {
  id?: number
  position?: number
  number: string
  name: string
  code: string | null
  equipment_label: string | null
  equipment_id: number | null
  room_id: number | null
}

export interface Sheet {
  id: number
  project_id: number
  building_id: number | null
  installed_system_id: number | null
  title: string
  type: string | null
  date: string | null
  contact_name: string | null
  contact_phone: string | null
  contact_email: string | null
  notes: string | null
  zones?: SheetZone[]
  updated_at: string | null
}

export interface SheetPayload {
  title?: string
  type?: string | null
  date?: string | null
  building_id?: number | null
  installed_system_id?: number | null
  contact_name?: string | null
  contact_phone?: string | null
  contact_email?: string | null
  notes?: string | null
  /** Remplacent la liste. */
  zones?: Array<Omit<SheetZone, 'id' | 'position'>>
}

// ---------------------------------------------------------------------------
// Badges
// ---------------------------------------------------------------------------

export type BadgeField = 'job_title' | 'department' | 'division' | 'employee_number' | 'valid_until'

export const BADGE_FIELDS: Array<{ value: BadgeField; label: string }> = [
  { value: 'job_title', label: 'Fonction' },
  { value: 'department', label: 'Service' },
  { value: 'division', label: 'Direction' },
  { value: 'employee_number', label: 'Matricule' },
  { value: 'valid_until', label: "Valable jusqu'au" },
]

/** Éléments d'une face de badge, placés librement en mm (voir `src/badges.ts`). */
export type BadgeElementType = 'text' | 'field' | 'photo' | 'logo' | 'shape'

/** Champs imprimables d'un badge (personne, badge, projet, client). */
export type BadgeFieldKey =
  | 'full_name' | 'firstname' | 'lastname' | 'job_title' | 'department' | 'division' | 'company'
  | 'employee_number' | 'number' | 'valid_until' | 'phone' | 'email' | 'blood_group' | 'emergency_contact'
  | 'extra_1' | 'extra_2' | 'project' | 'client'

export interface BadgeElement {
  id: string
  type: BadgeElementType
  /** Position et taille en mm depuis le coin haut gauche de la carte. */
  x: number
  y: number
  w: number
  h: number
  /** Texte fixe (type `text`). */
  text?: string
  /** Champ imprimé (type `field`). */
  field?: BadgeFieldKey
  /** Libellé imprimé au-dessus de la valeur d'un champ (« Matricule »…). */
  label?: string
  /** Taille du texte en points. */
  font_size?: number
  bold?: boolean
  italic?: boolean
  uppercase?: boolean
  align?: 'left' | 'center' | 'right'
  color?: string
  background?: string
  border_color?: string
  /** Arrondi des coins en mm. */
  radius?: number
}

export interface BadgeTemplate {
  id: number
  client_id: number | null
  client?: { id: number; name: string } | null
  project_id: number | null
  project?: { id: number; name: string } | null
  name: string
  description: string | null
  orientation: 'landscape' | 'portrait'
  width_mm: number
  height_mm: number
  has_back: boolean
  primary_color: string
  text_color: string
  title: string | null
  subtitle: string | null
  fields: BadgeField[]
  footer: string | null
  /** Recto : la mise en page enregistrée, ou celle reprise des réglages d'avant. */
  front_layout: BadgeElement[]
  back_layout: BadgeElement[]
  has_custom_layout: boolean
  /** `{####}` = compteur sur 4 chiffres, `{YYYY}` = année. */
  number_format: string
  next_number: number
  next_number_preview: string
  default_validity_months: number | null
  logo_url: string | null
  background_url: string | null
  back_background_url: string | null
  active_badges_count?: number
  to_print_count?: number
  updated_at: string | null
}

export type BadgeTemplatePayload = Partial<Pick<BadgeTemplate,
  | 'client_id' | 'project_id' | 'name' | 'description' | 'orientation' | 'has_back' | 'primary_color' | 'text_color'
  | 'title' | 'subtitle' | 'fields' | 'footer' | 'front_layout' | 'back_layout' | 'number_format' | 'next_number'
  | 'default_validity_months'>>

export type BadgeImageKind = 'logo' | 'background' | 'back_background'

export type BadgeStatus = 'to_print' | 'printed' | 'given' | 'returned' | 'expired' | 'lost'

export interface BadgeEvent {
  status: Labelled<BadgeStatus>
  note: string | null
  creator: UserRef | null
  created_at: string | null
}

export interface Badge {
  id: number
  badge_holder_id: number | null
  badge_template_id: number | null
  template?: { id: number; name: string } | null
  project_id: number | null
  project?: { id: number; name: string } | null
  client_id: number | null
  client?: { id: number; name: string } | null
  number: string | null
  status: Labelled<BadgeStatus>
  /** À imprimer, imprimé ou remis : en circulation. */
  is_active: boolean
  // Personne (reprise de sa fiche)
  firstname: string | null
  lastname: string | null
  full_name: string
  job_title: string | null
  department: string | null
  division: string | null
  employee_number: string | null
  company: string | null
  address: string | null
  photo_url: string | null
  valid_until: string | null
  printed_at: string | null
  given_at: string | null
  returned_at: string | null
  events?: BadgeEvent[]
  updated_at: string | null
}

export type BadgePayload = Partial<Pick<Badge, 'badge_template_id' | 'firstname' | 'lastname' | 'job_title' | 'department' | 'division' | 'employee_number' | 'address' | 'valid_until'>>

export type BadgeUpdatePayload = BadgePayload & Partial<Pick<Badge, 'number' | 'project_id' | 'client_id'>>

export interface BadgeFilters {
  template_id?: number
  holder_id?: number
  project_id?: number
  client_id?: number
  /** Un état, `active` (à imprimer, imprimé, remis), `to_collect` (imprimé ou remis, personne partie) ou `all`. */
  status?: BadgeStatus | 'active' | 'to_collect' | 'all'
  search?: string
  page?: number
  per_page?: number
}

export interface BadgeListMeta {
  current_page: number
  last_page: number
  per_page: number
  total: number
  /** Nombre de badges du modèle par état, et à récupérer (avec `template_id`). */
  counts: Partial<Record<BadgeStatus | 'to_collect', number>> | null
}

export type BadgePdfFormat = 'card' | 'a4' | 'handover'

export type BadgeHolderStatus = 'active' | 'left'

/** Personne qui porte un badge, saisie une fois puis affectée à des modèles. */
export interface BadgeHolder {
  id: number
  firstname: string | null
  lastname: string
  full_name: string
  photo_url: string | null
  job_title: string | null
  department: string | null
  division: string | null
  client_id: number | null
  client?: { id: number; name: string } | null
  company_name: string | null
  /** Client de Dash4 ou nom libre. */
  company: string | null
  employee_number: string | null
  phone: string | null
  email: string | null
  blood_group: string | null
  emergency_contact: string | null
  extra_1: string | null
  extra_2: string | null
  status: Labelled<BadgeHolderStatus>
  left_at: string | null
  notes: string | null
  active_badges_count?: number
  badges?: Badge[]
  created_at: string | null
  updated_at: string | null
}

export type BadgeHolderPayload = Partial<Pick<BadgeHolder,
  | 'firstname' | 'lastname' | 'job_title' | 'department' | 'division' | 'client_id' | 'company_name' | 'employee_number'
  | 'phone' | 'email' | 'blood_group' | 'emergency_contact' | 'extra_1' | 'extra_2' | 'left_at' | 'notes'>> & { status?: BadgeHolderStatus }

export interface BadgeHolderFilters {
  search?: string
  client_id?: number
  status?: BadgeHolderStatus | 'all'
  /** Personnes qui ont un badge actif de ce modèle. */
  template_id?: number
  /** Personnes qui n'ont pas de badge actif de ce modèle (pour en affecter). */
  without_template_id?: number
  page?: number
  per_page?: number
}

export interface BadgeHolderImportResult {
  created: number
  updated: number
  skipped: Array<{ row: number; name: string; existing_id: number }>
  assigned: number
  ids: number[]
}

export interface BadgeAssignResult {
  data: Badge[]
  skipped: Array<{ id: number; name: string; reason: string }>
  message: string
}

// ---------------------------------------------------------------------------
// Contrats et forfaits
// ---------------------------------------------------------------------------

export type ContractStatus = 'draft' | 'active' | 'suspended' | 'ended'
export type BillingPeriod = 'monthly' | 'quarterly' | 'half_yearly' | 'yearly'

export const CONTRACT_STATUSES: Array<{ value: ContractStatus; label: string }> = [
  { value: 'draft', label: 'Brouillon' },
  { value: 'active', label: 'En cours' },
  { value: 'suspended', label: 'Suspendu' },
  { value: 'ended', label: 'Terminé' },
]

export const BILLING_PERIODS: Array<{ value: BillingPeriod; label: string; months: number }> = [
  { value: 'monthly', label: 'Mensuelle', months: 1 },
  { value: 'quarterly', label: 'Trimestrielle', months: 3 },
  { value: 'half_yearly', label: 'Semestrielle', months: 6 },
  { value: 'yearly', label: 'Annuelle', months: 12 },
]

/** Forfait : `price` seulement avec `prices.view`. */
export interface FlatRate {
  id: number
  designation: string
  description: string | null
  unit: string | null
  client_id: number | null
  client?: { id: number; name: string } | null
  article_id: number | null
  price?: number
}

export interface ContractLine {
  id?: number
  flat_rate_id: number | null
  designation: string
  unit: string | null
  quantity: number
  /** Prix par période (avec `prices.view`). */
  unit_price?: number
  line_total?: number
}

export interface Contract {
  id: number
  number: string | null
  client_id: number
  client?: { id: number; name: string } | null
  project_id: number | null
  project?: { id: number; name: string } | null
  title: string
  status: Labelled<ContractStatus>
  start_date: string | null
  end_date: string | null
  tacit_renewal: boolean
  billing_period: Labelled<BillingPeriod>
  next_invoice_date: string | null
  /** Une période est à facturer. */
  invoice_due: boolean
  /** L'échéance tombe dans le préavis. */
  ends_soon: boolean
  visits_per_year: number
  notice_days: number
  description: string | null
  terms: string | null
  period_amount?: number
  /** Visites de maintenance planifiées (chacune avec sa tâche). */
  visits?: ContractVisit[]
  lines?: ContractLine[]
  invoices?: Array<{ id: number; number: string | null; status: Labelled<string>; period_start: string | null; period_end: string | null; total?: number }>
  can: { update: boolean; delete: boolean; invoice: boolean }
  created_at: string | null
  updated_at: string | null
}

export interface ContractFilters {
  status?: ContractStatus
  client_id?: number
  due?: boolean
  ending?: boolean
  search?: string
  page?: number
  per_page?: number
}

export interface ContractPayload {
  client_id?: number
  project_id?: number | null
  title?: string
  status?: ContractStatus
  start_date?: string
  end_date?: string | null
  tacit_renewal?: boolean
  billing_period?: BillingPeriod
  next_invoice_date?: string | null
  visits_per_year?: number
  notice_days?: number
  description?: string | null
  terms?: string | null
  /** Remplacent la liste. */
  lines?: Array<Pick<ContractLine, 'flat_rate_id' | 'designation' | 'unit' | 'quantity' | 'unit_price'>>
}

// ---------------------------------------------------------------------------
// Tableau de bord
// ---------------------------------------------------------------------------

export type DashboardWidgetKey =
  | 'my_tasks' | 'client_requests' | 'revenue' | 'receivables' | 'quotes' | 'team_tasks' | 'sites'
  | 'contracts' | 'expenses' | 'stock' | 'purchases' | 'tech_space'

export const DASHBOARD_WIDGETS: Record<DashboardWidgetKey, string> = {
  my_tasks: 'Mes tâches',
  client_requests: 'Demandes clients',
  revenue: 'Encaissements',
  receivables: 'Impayés',
  quotes: 'Devis',
  team_tasks: "Tâches de l'équipe",
  sites: 'Chantiers',
  contracts: 'Contrats',
  expenses: 'Dépenses',
  stock: 'Stock bas',
  purchases: 'Achats',
  tech_space: 'Espace technicien',
}

/** Données des widgets (seulement ceux que le compte a le droit de voir, et non masqués). */
export interface DashboardWidgets {
  my_tasks?: { open: number; overdue: number; today: number; items: Array<{ id: number; title: string; due_date: string | null; status: string; overdue: boolean }> }
  client_requests?: { open: number; new: number; late: number; reminders: number }
  revenue?: { this_month: number; last_month: number; invoiced_this_month: number; series: Array<{ month: string; amount: number }> }
  receivables?: { count: number; amount: number; overdue_count: number; overdue_amount: number }
  quotes?: { drafts: number; sent: number; accepted_this_month: number; sent_amount?: number }
  team_tasks?: { open: number; overdue: number; blocked: number; unassigned: number }
  sites?: { items: Array<{ id: number; name: string; progress: number; systems: number }> }
  contracts?: { active: number; due: number; ending: number }
  expenses?: { my_submitted: number; my_to_reimburse: number; my_submitted_amount: number; to_validate?: number; to_reimburse?: number }
  stock?: { low: number; items: Array<{ id: number; designation: string; quantity: number; min_quantity: number | null }> }
  purchases?: { drafts: number; awaiting: number; price_requests?: number; /** `costs.view` : reste à payer aux fournisseurs. */ to_pay?: number }
  tech_space?: { unread_shares: number; my_pending_requests: number; to_decide: number }
}

export interface DashboardLayout {
  order: DashboardWidgetKey[]
  hidden: DashboardWidgetKey[]
}

export interface DashboardData {
  layout: DashboardLayout
  widgets: DashboardWidgets
}

// ─── Espace personnel : profil et CV ───────────────────────────────────────────

export interface ProfilePayload {
  firstname?: string
  lastname?: string
  phone?: string | null
  job_title?: string | null
  /** Changements seulement : fusionnés avec les préférences enregistrées. */
  preferences?: { theme?: Theme; notifications?: Partial<Record<NotificationCategory, boolean>> }
}

export type Theme = 'system' | 'light' | 'dark'

export type NotificationCategory = 'mentions' | 'tasks' | 'requests' | 'tech' | 'expenses' | 'stock' | 'contracts' | 'invoices' | 'fleet' | 'tools' | 'badges'

export interface UserPreferences {
  theme: Theme
  notifications: Record<NotificationCategory, boolean>
}

export const THEMES: { value: Theme; label: string }[] = [
  { value: 'system', label: 'Comme l’appareil' },
  { value: 'light', label: 'Clair' },
  { value: 'dark', label: 'Sombre' },
]

/** Catégories de notifications que l'on peut couper (les alertes de sécurité restent toujours actives). */
export const NOTIFICATION_CATEGORIES: { value: NotificationCategory; label: string }[] = [
  { value: 'mentions', label: 'Mentions dans les commentaires' },
  { value: 'tasks', label: 'Tâches qui me sont confiées' },
  { value: 'requests', label: 'Demandes clients' },
  { value: 'tech', label: 'Espace technicien (informations, demandes d’accès)' },
  { value: 'expenses', label: 'Dépenses' },
  { value: 'stock', label: 'Stock bas' },
  { value: 'contracts', label: 'Contrats de maintenance' },
  { value: 'invoices', label: 'Factures à relancer' },
  { value: 'fleet', label: 'Parc automobile (papiers, entretiens)' },
  { value: 'tools', label: 'Outillage (prêts et retours)' },
  { value: 'badges', label: 'Badges qui expirent' },
]

/** Le thème sombre s'applique-t-il ? (`system` : selon l'appareil) */
export function isDarkTheme(theme: Theme | undefined, systemPrefersDark: boolean): boolean {
  return theme === 'dark' || ((theme ?? 'system') === 'system' && systemPrefersDark)
}

export interface PasswordPayload {
  current_password: string
  password: string
  password_confirmation: string
}

export type CvSectionType = 'experience' | 'education' | 'skills' | 'certifications' | 'languages' | 'projects' | 'free'

export const CV_SECTION_TYPES: { value: CvSectionType; label: string }[] = [
  { value: 'experience', label: 'Expériences' },
  { value: 'education', label: 'Formations' },
  { value: 'skills', label: 'Compétences' },
  { value: 'certifications', label: 'Certifications' },
  { value: 'languages', label: 'Langues' },
  { value: 'projects', label: 'Projets réalisés' },
  { value: 'free', label: 'Autre' },
]

export interface CvItem {
  id?: number
  title: string
  subtitle: string | null
  place: string | null
  /** Dates libres : « 2020 », « 03/2021 »… */
  start_date: string | null
  end_date: string | null
  current: boolean
  description: string | null
  /** Niveau 1 à 5 (compétences, langues). */
  level: number | null
}

export interface CvSection {
  id?: number
  name: string
  type: CvSectionType
  type_label?: string
  items: CvItem[]
}

export type CvFont = 'sans' | 'serif' | 'mono'
export type CvLayout = 'one_column' | 'two_columns'

export interface Cv {
  id: number
  user_id: number
  name: string
  title: string | null
  fullname: string | null
  summary: string | null
  photo_url: string | null
  phone: string | null
  email: string | null
  address: string | null
  website: string | null
  accent_color: string
  font: CvFont
  layout: CvLayout
  show_photo: boolean
  /** Partagé avec les administrateurs. */
  shared: boolean
  sections: CvSection[]
  can: { update: boolean }
  updated_at: string | null
}

export type CvPayload = Partial<Omit<Cv, 'id' | 'user_id' | 'photo_url' | 'can' | 'updated_at' | 'sections'>> & {
  /** Envoyées : remplacent tout le contenu du CV. */
  sections?: CvSection[]
}

// ─── Messagerie interne ────────────────────────────────────────────────────────

export type ConversationType = 'direct' | 'group'

export interface ConversationMember {
  id: number
  full_name: string
  job_title: string | null
  avatar_url: string | null
  /** Dernier message lu par ce membre (pour « Vu »). */
  last_read_message_id: number | null
}

export interface Conversation {
  id: number
  type: ConversationType
  /** Conversation privée : le nom de l'autre personne. */
  title: string
  project: { id: number; name: string } | null
  task: { id: number; title: string } | null
  members: ConversationMember[]
  last_message: { id: number; excerpt: string; author: UserRef | null; created_at: string | null } | null
  unread_count: number
  last_message_at: string | null
  can: { manage: boolean }
  created_at: string | null
  updated_at: string | null
}

export interface ConversationPayload {
  client_uuid?: string
  type: ConversationType
  /** Autres participants (la personne connectée est ajoutée d'office). */
  user_ids: number[]
  title?: string | null
  project_id?: number | null
  task_id?: number | null
}

export interface Message {
  id: number
  client_uuid: string | null
  conversation_id: number
  user_id: number | null
  author?: UserRef | null
  /** null si le message est supprimé. */
  body: string | null
  files: Document[]
  edited_at: string | null
  can: { update: boolean }
  created_at: string | null
  updated_at: string | null
  deleted_at: string | null
}

export interface MessagePage {
  data: Message[]
  meta: { server_time: string; reads: { user_id: number; last_read_message_id: number | null }[] }
}

export interface MessagingUser {
  id: number
  full_name: string
  job_title: string | null
  avatar_url: string | null
}

// ─── Sauvegardes ───────────────────────────────────────────────────────────────

export interface Backup {
  name: string
  kind: 'database' | 'files'
  size: number
  created_at: string
}

// ─── Avoirs, relances et échéancier ────────────────────────────────────────────

export interface CreditNote {
  id: number
  number: string
  amount: number
  reason: string
  issued_at: string | null
  creator?: UserRef | null
}

export interface InvoiceReminder {
  id: number
  level: number
  automatic: boolean
  sent_at: string | null
  sender?: UserRef | null
}

export interface ScheduleItem {
  kind: 'invoice' | 'deposit' | 'contract'
  /** Facture, devis (acompte) ou contrat à ouvrir. */
  id: number
  label: string
  client: string | null
  date: string | null
  amount: number
  overdue: boolean
}

export interface ContractVisit {
  id: number
  number: number
  planned_on: string | null
  task: { id: number; title: string; status: LabelledValue<TaskStatus> } | null
}

// --- Parc automobile ------------------------------------------------------------------------

export type VehicleKind = 'car' | 'utility' | 'truck' | 'scooter' | 'motorcycle' | 'other'
export type VehicleFuel = 'petrol' | 'diesel' | 'hybrid' | 'electric' | 'other'
export type VehicleStatus = 'active' | 'repair' | 'out_of_service' | 'sold'
export type VehiclePaperType = 'insurance' | 'registration' | 'cmc' | 'inspection' | 'tax' | 'license' | 'other'
export type MaintenanceType = 'oil_change' | 'service' | 'tyres' | 'brakes' | 'battery' | 'repair' | 'other'
/** État d'un papier : `soon` = expire dans les 30 jours. */
export type PaperState = 'ok' | 'soon' | 'expired'
/** État d'un entretien prévu : `soon` = dans les 15 jours ou 500 km. */
export type ServiceState = 'ok' | 'soon' | 'late'

export interface VehicleCharacteristic {
  label: string
  value: string | null
}

export interface VehiclePaper {
  id: number
  type: LabelledValue<VehiclePaperType>
  label: string | null
  /** Intitulé affiché : `label`, sinon le type. */
  title: string
  number: string | null
  provider: string | null
  issued_on: string | null
  expires_on: string | null
  state: PaperState | null
  /** Le plus récent de son type (les plus anciens sont l'historique). */
  current: boolean
  notes: string | null
  documents_count: number | null
  /** Avec `costs.view` seulement. */
  cost?: number | null
}

export interface VehicleMileage {
  id: number
  read_on: string
  km: number
  note: string | null
  creator: UserRef | null
}

export interface VehicleMaintenance {
  id: number
  type: LabelledValue<MaintenanceType>
  done_on: string
  km: number | null
  description: string | null
  garage: string | null
  next_on: string | null
  next_km: number | null
  /** Dépense créée pour cet entretien. */
  expense_id: number | null
  cost?: number | null
}

export interface VehicleUpcoming {
  type: MaintenanceType
  label: string
  next_on: string | null
  next_km: number | null
  state: ServiceState
  maintenance_id: number | null
}

export interface VehicleAlert {
  kind: 'paper' | 'maintenance'
  state: PaperState | ServiceState
  label: string
  date: string | null
}

export interface VehicleCosts {
  papers: number
  maintenance: number
  expenses: number
  total: number
  this_year: number
}

export interface Vehicle {
  id: number
  kind: LabelledValue<VehicleKind>
  name: string
  brand: string | null
  model: string | null
  plate: string | null
  vin: string | null
  year: number | null
  color: string | null
  fuel: LabelledValue<VehicleFuel> | null
  fiscal_power: number | null
  seats: number | null
  status: LabelledValue<VehicleStatus>
  driver_id: number | null
  driver?: UserRef | null
  acquired_on: string | null
  /** Avec `costs.view` seulement. */
  purchase_price?: number | null
  /** Photo principale du véhicule. */
  photo_url: string | null
  mileage: number
  service_interval_km: number | null
  service_interval_months: number | null
  characteristics: VehicleCharacteristic[]
  notes: string | null
  alerts?: VehicleAlert[]
  papers?: VehiclePaper[]
  mileages?: VehicleMileage[]
  maintenances?: VehicleMaintenance[]
  upcoming?: VehicleUpcoming[]
  costs?: VehicleCosts
  /** `add_photos` : qui gère le parc, ou le conducteur attitré. */
  can: { update: boolean; delete: boolean; record_mileage: boolean; add_photos: boolean }
  created_at: string | null
  updated_at: string | null
}

export interface VehicleFilters {
  kind?: VehicleKind
  status?: VehicleStatus
  driver_id?: number
  /** Seulement les véhicules avec un papier ou un entretien à surveiller. */
  alerts?: boolean
  search?: string
}

export interface VehiclePayload {
  kind?: VehicleKind
  name?: string
  brand?: string | null
  model?: string | null
  plate?: string | null
  vin?: string | null
  year?: number | null
  color?: string | null
  fuel?: VehicleFuel | null
  fiscal_power?: number | null
  seats?: number | null
  status?: VehicleStatus
  driver_id?: number | null
  acquired_on?: string | null
  purchase_price?: number | null
  /** À la création seulement : premier relevé du compteur. */
  mileage?: number
  service_interval_km?: number | null
  service_interval_months?: number | null
  characteristics?: VehicleCharacteristic[]
  notes?: string | null
}

export interface VehiclePaperPayload {
  type?: VehiclePaperType
  label?: string | null
  number?: string | null
  provider?: string | null
  issued_on?: string | null
  expires_on?: string | null
  cost?: number | null
  notes?: string | null
}

export interface VehicleMileagePayload {
  km: number
  read_on?: string
  note?: string | null
  client_uuid?: string
}

export interface VehicleMaintenancePayload {
  type?: MaintenanceType
  done_on?: string
  km?: number | null
  description?: string | null
  garage?: string | null
  cost?: number | null
  next_on?: string | null
  next_km?: number | null
  /** Enregistre aussi le coût en dépense (validée) rattachée au véhicule. */
  create_expense?: boolean
}

export interface VehicleOptions {
  kinds: LabelledValue<VehicleKind>[]
  fuels: LabelledValue<VehicleFuel>[]
  statuses: LabelledValue<VehicleStatus>[]
  paper_types: LabelledValue<VehiclePaperType>[]
  maintenance_types: LabelledValue<MaintenanceType>[]
}

// ---------------------------------------------------------------------------
// Outillage : outils liés aux articles, prêts et retours
// ---------------------------------------------------------------------------

export type ToolCondition = 'good' | 'worn' | 'repair' | 'broken' | 'lost' | 'retired'
export type ToolStatus = 'available' | 'lent' | 'late' | 'unavailable'
/** `soon` : à rendre demain ou aujourd'hui. */
export type ToolLoanState = 'ongoing' | 'soon' | 'late' | 'returned'

export const TOOL_CONDITION_LABELS: Record<ToolCondition, string> = {
  good: 'Bon état',
  worn: 'Usé',
  repair: 'En réparation',
  broken: 'Hors service',
  lost: 'Perdu',
  retired: 'Réformé',
}

export const TOOL_STATUS_LABELS: Record<ToolStatus, string> = {
  available: 'Disponible',
  lent: 'Prêté',
  late: 'Prêté — en retard',
  unavailable: 'Indisponible',
}

export interface ToolLoan {
  id: number
  client_uuid: string | null
  tool_id: number
  /** Dans la liste des prêts seulement. */
  tool: { id: number; name: string; code: string | null; title: string } | null
  borrower_id: number | null
  borrower: UserRef | null
  /** Emprunteur extérieur (sans compte Dash4). */
  borrower_name: string | null
  borrower_phone: string | null
  /** Nom affiché : utilisateur ou nom libre. */
  borrower_label: string
  project: { id: number; name: string } | null
  lent_at: string | null
  due_on: string | null
  returned_at: string | null
  return_condition: LabelledValue<ToolCondition> | null
  notes: string | null
  return_notes: string | null
  state: ToolLoanState
  last_reminded_on: string | null
  lender: UserRef | null
  returned_by: UserRef | null
}

export interface Tool {
  id: number
  name: string
  /** Numéro d'inventaire. */
  code: string | null
  /** « Perceuse (OUT-012) ». */
  title: string
  serial_number: string | null
  /** Photo de l'outil. */
  photo_url: string | null
  /** Photo à afficher : celle de l'outil, sinon celle de son article. */
  image_url: string | null
  article_id: number | null
  article?: { id: number; designation: string; reference: string | null; brand: string | null } | null
  condition: LabelledValue<ToolCondition>
  status: LabelledValue<ToolStatus>
  storage_location_id: number | null
  storage_location?: { id: number; name: string; path?: string } | null
  acquired_on: string | null
  /** Avec `costs.view` seulement. */
  purchase_value?: number | null
  notes: string | null
  current_loan?: ToolLoan | null
  loans?: ToolLoan[]
  can: { update: boolean; delete: boolean; lend: boolean }
  created_at: string | null
  updated_at: string | null
}

export interface ToolFilters {
  /** `lent` comprend les prêts en retard. */
  status?: ToolStatus
  article_id?: number
  borrower_id?: number
  /** Outils que j'ai en prêt. */
  mine?: boolean
  search?: string
}

export interface ToolPayload {
  article_id?: number | null
  name?: string | null
  code?: string | null
  serial_number?: string | null
  condition?: ToolCondition
  storage_location_id?: number | null
  acquired_on?: string | null
  purchase_value?: number | null
  notes?: string | null
}

export interface ToolOptions {
  conditions: Array<{ value: ToolCondition; label: string }>
  statuses: Array<{ value: ToolStatus; label: string }>
  /** Utilisateurs à qui prêter (vide sans `tools.lend`). */
  borrowers: UserRef[]
}

export interface ToolLendPayload {
  client_uuid?: string
  borrower_id?: number | null
  borrower_name?: string | null
  borrower_phone?: string | null
  project_id?: number | null
  lent_at?: string | null
  due_on?: string | null
  notes?: string | null
}

export interface ToolReturnPayload {
  returned_at?: string | null
  condition?: ToolCondition | null
  return_notes?: string | null
}

export interface ToolLoanFilters {
  open?: boolean
  late?: boolean
  borrower_id?: number
  tool_id?: number
}

/** Fiches auxquelles on lie un outil pratique. */
export type PracticalToolLinkType = 'articles' | 'brands' | 'providers'

/** Lien d'un outil pratique avec une marque, un fournisseur ou un article. */
export interface PracticalToolLink {
  id: number
  type: PracticalToolLinkType
  target: { id: number; name: string; reference: string | null }
}

/** Outil pratique tel que l'API le renvoie (le calcul est dans PRACTICAL_TOOLS). */
export interface PracticalToolInfo {
  slug: string
  name: string
  links: PracticalToolLink[]
}

/** Outil lié à une fiche (marque, fournisseur, article). */
export interface RecordPracticalTool {
  id: number
  tool: string
  name: string
}

/** Section copiée par la duplication : devis de destination et section créée. */
export interface QuoteSectionCopy {
  quote_id: number
  number: string
  title: string
  section_id: number
}

/** Technicien affecté à un projet : il en voit la partie chantier seulement. */
export interface ProjectTechnician {
  id: number
  full_name: string
  job_title: string | null
}

/** Chantier que l'utilisateur peut ouvrir (« Mes chantiers ») : aucune autre donnée du projet. */
export interface SiteProject {
  id: number
  name: string
  client: string | null
  address: string | null
  status: Labelled<ProjectStatus>
  plans_count: number
  /** Le technicien y est affecté (sinon il y a une tâche, ou c'est un gestionnaire). */
  assigned: boolean
  updated_at: string | null
}

// ---------------------------------------------------------------------------
// Stagiaires (`interns.*`)
// ---------------------------------------------------------------------------

export type InternStatus = 'upcoming' | 'current' | 'done'

export interface Intern {
  id: number
  firstname: string
  lastname: string
  full_name: string
  /** Année du stage (par défaut celle du début). */
  year: number
  start_date: string
  end_date: string
  /** « 3 mois », « 2 mois et 10 jours »… bornes comprises. */
  duration: string
  status: Labelled<InternStatus>
  /** Compte Dash4 du stagiaire, s'il en a un : ses tâches et journaux entrent dans le rapport. */
  user_id: number | null
  user?: UserRef | null
  /** Établissement et département (fiche d'évaluation de l'ESP). */
  school: string | null
  department: string | null
  /** Thème du stage. */
  topic: string | null
  company_tutor: string | null
  academic_supervisor: string | null
  notes: string | null
  evaluation: InternEvaluation | null
  activities_count?: number
  created_at: string | null
  updated_at: string | null
}

/**
 * Fiche d'évaluation (modèle ESP). `grid` : choix 0 à 3 par critère, clé « partie-critère »
 * (ex. `presentation-superiors`), voir `InternEvaluationSection`.
 */
export interface InternEvaluation {
  has_report: boolean | null
  general: string | null
  strengths: string | null
  weaknesses: string | null
  problems: string | null
  /** Note du stage sur 20. */
  grade: number | null
  /** Date de l'évaluation (AAAA-MM-JJ). */
  date: string | null
  grid: Record<string, number>
}

export interface InternEvaluationSection {
  key: string
  label: string
  criteria: { key: string; label: string; options: [string, string, string, string] }[]
}

export interface InternPayload {
  firstname?: string
  lastname?: string
  year?: number | null
  start_date?: string
  end_date?: string
  user_id?: number | null
  notes?: string | null
  school?: string | null
  department?: string | null
  topic?: string | null
  company_tutor?: string | null
  academic_supervisor?: string | null
  evaluation?: InternEvaluation | null
}

export interface InternFilters {
  search?: string
  year?: number
  status?: InternStatus
}

/** Activité notée par le tuteur. */
export interface InternActivity {
  id: number
  intern_id: number
  date: string
  title: string
  description: string | null
  project: { id: number; name: string } | null
  creator?: UserRef | null
  created_at: string | null
}

export interface InternActivityPayload {
  date?: string
  title?: string
  description?: string | null
  project_id?: number | null
}

/** Activités sur la période du stage : notées, journaux où il intervient, tâches de son compte, projets. */
export interface InternActivities {
  manual: InternActivity[]
  tasks: Array<{ id: number; title: string; status: Labelled<string>; date: string | null; project: { id: number; name: string } | null }>
  journals: Array<{ id: number; title: string; type: Labelled<string>; date: string | null; project: { id: number; name: string } | null }>
  projects: Array<{ id: number; name: string }>
}

/** Nœud de la carte d'une visite de chantier. `parent_id` nul : branche partant du centre (le titre de la visite). */
export interface SiteSurveyNode {
  id: string
  parent_id: string | null
  label: string
  notes: string | null
  /** Article du catalogue : le nœud devient une ligne du devis. */
  article_id: number | null
  /** Renvoyé par l'API (désignation, référence, unité ; jamais de prix). */
  article?: { id: number; designation: string; reference: string | null; unit: string | null } | null
  /** Quantité : le nœud devient une ligne du devis (1 par défaut avec un article). */
  quantity: number | null
  unit: string | null
  color: string | null
  position: number
}

export interface SiteSurveyProspect {
  name: string | null
  contact_name: string | null
  phone: string | null
  email: string | null
}

/** Visite de chantier : carte des besoins du client, d'où l'on génère un devis. */
export interface SiteSurvey {
  id: number
  uuid: string
  title: string
  client_id: number | null
  client?: { id: number; name: string } | null
  project_id: number | null
  project?: { id: number; name: string } | null
  /** Client pas encore enregistré : sa fiche est créée avec le devis. */
  prospect: SiteSurveyProspect
  address: string | null
  visited_at: string | null
  notes: string | null
  nodes: SiteSurveyNode[]
  /** Augmente à chaque enregistrement. */
  revision: number
  quote_id: number | null
  quote?: { id: number; number: string } | null
  created_by: number | null
  creator?: UserRef | null
  created_at: string | null
  updated_at: string | null
  deleted_at: string | null
}

/** Carte entière envoyée à `PUT site-surveys/{uuid}` (création ou remplacement). */
export interface SiteSurveyPayload {
  title: string
  client_id?: number | null
  project_id?: number | null
  prospect?: Partial<SiteSurveyProspect> | null
  address?: string | null
  visited_at?: string | null
  notes?: string | null
  nodes: Omit<SiteSurveyNode, 'article'>[]
}

export interface SiteSurveyFilters extends SyncFilters {
  search?: string
  client_id?: number
}

/** Lieu à rappeler quand on passe à proximité (`GET nearby-places`). */
export interface NearbyPlaceItem {
  kind: 'task' | 'purchase' | 'article'
  id: number
  title: string
  detail: string
}

export interface NearbyPlace {
  /** `project-12`, `provider-3`. */
  key: string
  type: 'project' | 'provider'
  id: number
  name: string
  address: string | null
  /** Nulle : lieu sans position (l'application propose de l'enregistrer). */
  latitude: number | null
  longitude: number | null
  count: number
  items: NearbyPlaceItem[]
}

/** Élément d'une baie : position = unité la plus basse occupée (1 en bas). */
export interface RackItem {
  id: number
  client_uuid: string | null
  type: RackItemType
  label: string | null
  position_u: number
  height_u: number
  face: RackFace
  color: string | null
  notes: string | null
  equipment_id: number | null
}

export type RackFace = 'front' | 'rear'

export type RackItemType =
  | 'patch_panel' | 'cable_manager' | 'switch' | 'router' | 'firewall' | 'load_balancer' | 'server' | 'nvr' | 'nas'
  | 'storage' | 'tape' | 'kvm' | 'monitor' | 'shelf' | 'ups' | 'pdu' | 'blank' | 'other'

/** Baie (rack) d'un chantier. */
export interface Rack {
  id: number
  name: string
  height_u: number
  depth_mm: number | null
  level_id: number | null
  room_id: number | null
  description: string | null
  position: number
  items: RackItem[]
  updated_at: string | null
}

export interface RackPayload {
  name?: string
  height_u?: number
  depth_mm?: number | null
  level_id?: number | null
  room_id?: number | null
  description?: string | null
}

export interface RackItemPayload {
  client_uuid?: string | null
  type?: RackItemType
  label?: string | null
  position_u?: number
  height_u?: number
  face?: RackFace
  color?: string | null
  notes?: string | null
  equipment_id?: number | null
}

// ─── Lectures groupées (copie hors ligne du mobile) ────────────────────────────

/** Types de fiches dont les commentaires se lisent en une fois (`GET comments/all`). */
export type BulkCommentType = 'projects' | 'tasks' | 'journals' | 'purchases' | 'client-requests'
/** Commentaire et sa fiche. */
export type BulkComment = Comment & { record_id: number }
/** Contact lié et sa fiche. */
export type BulkRecordContact = RecordContact & { record_id: number }

// ————— Espace client —————

/** Fiches que l'équipe peut montrer dans l'espace client. */
export type ClientVisibleType = 'projects' | 'journals' | 'documents' | 'reception-reports' | 'invoices'

/** Accès d'une personne à l'espace client (côté équipe). */
export interface ClientPortalAccount {
  id: number
  name: string
  email: string
  contact_id: number | null
  is_active: boolean
  /** A choisi son mot de passe. */
  activated: boolean
  invited_at: string | null
  last_login_at: string | null
}

/** Réponse à une invitation : le lien n'est donné qu'une fois. */
export interface ClientPortalInvitation extends ClientPortalAccount {
  invite_url: string
  email_sent: boolean
}

export interface ClientPortalSettings {
  url: string
  accounts: ClientPortalAccount[]
  visible: { quotes: number; projects: number; invoices: number }
}

export interface PortalMessage {
  id: number
  from_client: boolean
  author: string
  body: string
  created_at: string | null
}

export interface PortalAccount {
  name: string
  email: string
  client: { name: string }
  company: { name: string; phone: string | null; email: string | null }
  currency: Currency
}

export interface PortalProjectRow {
  id: number
  name: string
  status: Labelled<ProjectStatus>
  start_date: string | null
  end_date: string | null
  /** Null : aucun avancement saisi. */
  progress: number | null
}

export interface PortalQuoteRow {
  id: number
  number: string
  title: string
  status: Labelled<QuoteStatus>
  issued_at: string | null
  valid_until: string | null
  total: number
  /** `visible` : la page du projet est ouverte au client. */
  project: { id: number; name: string; visible?: boolean } | null
  /** Réponses pas encore lues (accueil). */
  unread?: number
}

export interface PortalInvoiceRow {
  id: number
  number: string
  title: string
  status: Labelled<InvoiceStatus>
  issued_at: string | null
  due_at: string | null
  total: number
  remaining_amount: number
}

export interface PortalOverview {
  projects: PortalProjectRow[]
  quotes: PortalQuoteRow[]
  invoices: PortalInvoiceRow[]
}

export interface PortalSystem {
  id: number
  name: string
  building: string | null
  progress: number
  /** Rangés par niveau ; sans caractéristiques ni numéro de série ; absent avec une API plus ancienne. */
  equipment?: PortalEquipment[]
}

export interface PortalEquipment {
  id: number
  name: string
  model: string | null
  location: string | null
  /** `level`, `room` et `article` : absents avec une API plus ancienne. */
  level?: { name: string; building: string | null } | null
  room?: string | null
  article?: { id: number; name: string } | null
  quantity: number
  status: Labelled<EquipmentStatus>
  /** Équipement secondaire du précédent (disque d'un enregistreur…). */
  secondary: boolean
}

export interface PortalProject extends PortalProjectRow {
  address: string | null
  systems: PortalSystem[]
  interventions: { from: string | null; to: string | null }[]
  quotes: PortalQuoteRow[]
  invoices: PortalInvoiceRow[]
  reports: { id: number; title: string; type: string; date: string | null }[]
  reception_reports: { id: number; title: string; status: string; date: string | null }[]
  documents: { id: number; name: string; size: number; date: string | null }[]
}

export interface PortalQuoteSection {
  id: number
  title: string
  lines: { id: number; designation: string; reference: string | null; unit: string | null; quantity: number; unit_price: number; line_total: number }[]
}

export interface PortalQuote extends PortalQuoteRow {
  subtotal: number
  discount_amount: number
  tax: { label: string; amount: number }
  sections: PortalQuoteSection[]
  /** Devis groupé : contenu de chaque devis regroupé ; absent avec une API plus ancienne. */
  grouped_quotes?: { id: number; number: string; title: string; subtotal: number; discount_amount: number; sections: PortalQuoteSection[] }[]
  messages: PortalMessage[]
}

/** Fichiers téléchargeables dans l'espace client. */
export type PortalFile = 'quotes' | 'invoices' | 'reports' | 'reception-reports' | 'documents'
