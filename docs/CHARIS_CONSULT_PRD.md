# Charis Consult (DotCharis Global Consult)
# Product Requirements Document (PRD)

| Field | Value |
|--------|--------|
| **Product** | Charis Consult multi-service digital platform |
| **Company** | DotCharis Global Consult |
| **Document type** | Product Requirements Document |
| **Version** | 2.0 |
| **Status** | Living document — aligned to current codebase |
| **Date** | 28 September 2026 |
| **Primary stack** | Next.js 15 (App Router), TypeScript, Supabase (Auth + PostgreSQL + RLS), Vercel |
| **Canonical implementation** | `src/app`, `src/lib`, `supabase/migrations` |

---

## 1. Executive summary

Charis Consult is a premium Nigerian hospitality-led digital platform that unifies four service lines under one brand:

1. **Real Estate** — browse, inquire about, and (for verified agents) list properties for Buy / Rent / Short-let.
2. **Construction** — inquiry-to-handover project tracking for build clients, with a public marketing narrative.
3. **Travel & Mobility** — case-managed applications for education, work abroad, leisure, relocation, visa/embassy support, and health/medical travel.
4. **Interior Design** — client-submitted design requests with property briefs, project stages, and direct updates from the admin team.

The platform serves four actor types: **anonymous visitors**, **clients**, **agents**, and **admins**. Authentication is Supabase Auth (SSR cookies). Authorization is defense-in-depth: middleware route gates, layout/action role checks, and Postgres RLS.

**Business model (current):** no client checkout gateway. Agent listing rights unlock after admin verification **and** a manual **₦5,000** onboarding fee (bank transfer + WhatsApp receipt + admin confirmation). Client travel, construction, and interior-design fees are handled offline; the product tracks service requests and progress.

---

## 2. Vision, goals, and success metrics

### 2.1 Vision

Be the trusted digital front door for DotCharis: bright, premium, mobile-first experiences that convert visitors into tracked clients and verified listing agents—without requiring code changes for day-to-day operations.

### 2.2 Product goals

| ID | Goal | How the product supports it |
|----|------|-----------------------------|
| G1 | Convert visitors into service clients | Public landings → register with service intent → service dashboard |
| G2 | Grow quality property inventory | Agent onboarding, moderation, featured listings |
| G3 | Make ops runnable by non-engineers | Admin portals for listings, agents, travel, construction, interior design, inquiries, stories |
| G4 | Transparent case progress | Stage histories + notifications + document review states |
| G5 | Trust & compliance | Role isolation, document review, verification before listing unlock |
| G6 | Brand differentiation | Light/airy design; GSAP scroll narratives on Travel & Construction |

### 2.3 Success metrics (suggested)

| Metric | Definition | Target (initial) |
|--------|------------|------------------|
| Client activation | % of registered clients who open a travel app or save an RE preference within 7 days | Baseline → +20% QoQ |
| Agent funnel | Register → verified → paid → first listing | Measure drop-off at each step |
| Time-to-first-stage-update | Hours from travel app create to first admin stage/note | < 48 business hours |
| Listing moderation SLA | Hours from `pending` to decision | < 24 business hours |
| Inquiry response | Contact form → actioned | < 1 business day |
| Mobile engagement | % sessions on <768px completing key CTAs | Parity with desktop conversion |

---

## 3. Personas and roles

### 3.1 Roles (system of record: `profiles.role`)

| Role | Who | Primary surfaces |
|------|-----|------------------|
| **client** | Service seekers (travel, property interest, construction, interior design) | `/dashboard`, `/travel/dashboard`, `/real-estate/dashboard`, `/real-estate/construction/dashboard`, `/interior-design/dashboard` |
| **agent** | Property listers after KYC + fee | `/agent/*` |
| **admin** | Internal ops / owners | `/admin/*` (login at `/admin/login`) |

Profile / agent status values: `pending` | `verified` | `rejected` | `suspended`.

### 3.2 Personas

**P1 — Prospective traveler (Ada)**  
Wants study/work/leisure abroad. Needs clear service choice, document checklist, and visible progress. Anxiety about scams → needs branded trust cues and stage transparency.

**P2 — Property seeker (Tunde)**  
Browses Buy/Rent/Short-let across cities; saves favorites, compares, optionally saves searches. May inquire without deep account usage.

**P3 — Construction client (Chioma)**  
Wants a build managed with milestones; follows project stages and notes from the team.

**P4 — Interior design client (Amara)**
Needs design help for a property they own or manage; submits a property brief and follows consultations, proposals, and design updates from the team.

**P5 — Listing agent (Emeka)**
Completes identity/location/details, waits for verification, pays ₦5,000, then creates moderated listings.

**P6 — Ops admin (Ngozi)**
Verifies agents, confirms payments, moderates listings, advances travel/construction/interior-design stages, reviews docs, manages inquiries and success stories.

**P7 — Anonymous visitor**
Consumes marketing pages, success stories, property listings; may submit contact inquiry.

---

## 4. Scope

### 4.1 In scope (current product)

- Marketing site (home, about, contact, privacy, terms, blog teaser, success stories)
- Real estate landing, property list/detail, client RE tools (favorites, compare, saved searches)
- Construction landing (scroll narrative) + client project dashboard + admin project management
- Interior design client dashboard for property briefs, request progress, and admin/client messages
- Travel landing (scroll narrative) + client travel dashboard (applications, docs, updates, profile, help)
- Auth: register/login, email verify, password recovery (incl. agent OTP path)
- Agent onboarding state machine + under-review + payment gate + listings CRUD
- Admin: overview, listings, agents, travel applications, construction projects, interior design requests, inquiries, reported issues, success stories
- In-app notifications; case messaging threads; agent support tickets
- Manual agent onboarding payment confirmation (no live Paystack)

### 4.2 Out of scope / deferred

| Item | Notes |
|------|--------|
| Client online payments / Paystack | Explicitly removed; manual reconciliation only |
| Visa eligibility quiz | Mentioned in architecture intent; not implemented |
| Full CMS blog | Blog page is static teasers |
| Map-based property search | Contact map historically placeholder |
| Native mobile apps | Responsive web only |
| Multi-tenant white-label | Single brand |
| Automated escrow / commission payouts | Offline business process |

### 4.3 Experimental (not production requirements)

- `/real-estate/construction/preview/direction-*`
- `/real-estate/construction/dashboard/direction-*`  
Treat as design experiments; do not gate launches on them.

---

## 5. Information architecture & sitemap

### 5.1 URL conventions

Canonical public paths (rewrites in `next.config.ts`):

- `/travel` ↔ `/travels`
- `/properties` ↔ `/real-estate/properties`

### 5.2 Public / marketing

| Path | Purpose |
|------|---------|
| `/` | Brand home + service overview |
| `/about` | Company story / trust |
| `/contact` | Inquiry form → `inquiries` |
| `/blog` | Teaser content (future CMS) |
| `/privacy`, `/terms` | Legal |
| `/success-stories`, `/success-stories/[slug]` | Social proof CMS |
| `/real-estate` | RE cinematic landing |
| `/properties`, `/properties/[propertyId]` | Inventory browse + detail |
| `/real-estate/construction` | Construction marketing + GSAP narrative |
| `/travel` | Travel marketing + GSAP narrative |

### 5.3 Auth

| Path | Purpose |
|------|---------|
| `/login`, `/register` | Client/agent; query: `?role=client\|agent&service=…` |
| `/admin/login` | Admin-only intent |
| `/forgot-password`, `/reset-password`, `/reset-password/verify` | Recovery |
| `/auth/callback` | Email magic link / OAuth-style callback with `?next=` |

### 5.4 Client portals

| Path | Purpose |
|------|---------|
| `/dashboard` | Service picker / resolver (travel \| real_estate \| construction \| interior_design) |
| `/travel/dashboard` | Travel hub |
| `/travel/dashboard/applications` | Applications list/create |
| `/travel/dashboard/updates` | Stage / timeline updates |
| `/travel/dashboard/profile` | Profile |
| `/travel/dashboard/help` | Help |
| `/real-estate/dashboard` | Favorites / compare / saved searches |
| `/real-estate/construction/dashboard` | Construction projects view |
| `/interior-design/dashboard` | Interior design requests and client updates |
| `/interior-design/dashboard/requests/[requestId]` | Property brief, stage history, and client conversation |

### 5.5 Agent portal

| Path | Purpose |
|------|---------|
| `/agent` | Agent home (listings gated by payment) |
| `/agent/onboarding` → verify-email → identity → location → details | KYC funnel |
| `/agent/under-review` | Post-submit waiting state |
| `/agent/listings`, `/new`, `/search`, `/[id]`, `/[id]/edit` | Inventory |
| `/agent/help`, `/agent/settings`, FAQs, password reset | Support & account |

### 5.6 Admin portal

| Path | Purpose |
|------|---------|
| `/admin` | Ops overview |
| `/admin/listings`, `/new`, `/[id]` | Property CRUD + moderation |
| `/admin/agents`, `/[id]` | Verify agents + confirm onboarding payment |
| `/admin/travel-applications`, `/[id]` | Case management + docs + stages |
| `/admin/construction-projects` | Create/update project stages |
| `/admin/interior-design` | Review requests and manage client updates |
| `/admin/interior-design/[requestId]` | Property brief, messages, and stage history |
| `/admin/inquiries` | Contact inbox |
| `/admin/reported-issues`, `/[id]` | Issue triage |
| `/admin/success-stories`, `/new`, `/[id]` | CMS |

### 5.7 Middleware-protected prefixes

`/dashboard`, `/admin`, `/agent`, `/travel|/travels/dashboard`, `/real-estate/dashboard`, `/real-estate/construction/dashboard`, `/interior-design/dashboard`.

---

## 6. User flows (detailed)

### 6.1 Visitor → contact inquiry

```
Visitor → /contact → submit form
  → Server Action (service role as required) inserts inquiries (status=new)
  → Admin sees /admin/inquiries → marks actioned/archived
```

**Acceptance:** Valid submissions persist; spam/invalid rejected; admin can change status; no PII leaked to anon clients.

### 6.2 Client registration → service dashboard

```
Visitor → /register?role=client&service=travel|real_estate|construction|interior_design
  → Collect: name, email, password, phone, gender (+ service-specific metadata)
  → Supabase signUp → email verification
  → /auth/callback → /dashboard
  → client_services row entitles selected service(s)
  → /dashboard resolves:
       - single service → redirect to that dashboard
       - multiple → picker
       - last-service cookie may prefer last used portal
```

**Rules:**

- Only `client` role may enter client dashboards.
- `requireClientDashboardAccess(service)` checks `client_services`.
- Admins/agents attempting client dashboards are redirected to their portals.

### 6.3 Travel application lifecycle

```
Client (travel entitled)
  → /travel/dashboard/applications → createTravelApplication
       (service_type, destination, notes)
  → current_stage = first stage for service type
  → Upload documents (application_documents)
       statuses: not_submitted | under_review | accepted | rejected | resubmit_required
  → Admin /admin/travel-applications/[id]
       - updateTravelStage (+ optional note_to_client → stage_history + notification)
       - reviewApplicationDocument
       - case messages (client vs internal visibility)
  → Client sees updates timeline + notifications
  → Optional: requestTravelApplicationDeletion → admin approve/reject
```

#### Travel service types (product choices)

| UI label | Stored `service_type` | Notes |
|----------|----------------------|--------|
| Education Abroad | `education` | Admission → funding → visa |
| Work Abroad | `immigration` | Job apps → visa |
| Leisure Travel | `tourism` | Itinerary → visa |
| Permanent Relocation | `relocation` | Eligibility → planning |
| Visa & Embassy Support | `visa` | Focused embassy path |
| Health & Medical Travel | UI “Health”; stored as `visa` | Medical docs checklist |

Legacy `flights` type remains in stage maps for old rows; not a primary signup option.

#### Stage ladders (canonical)

**Education:** Application Started → Documents Received → Profile Review → School Application in Progress → Scholarship/Funding Review → Offer Received → Visa Preparation → Visa Submitted → Visa Decision → Completed  

**Work:** Application Started → Documents Received → Profile Review → Job Application in Progress → Offer Received → Visa Preparation → Visa Submitted → Visa Decision → Completed  

**Leisure:** Application Started → Documents Received → Itinerary Planning → Itinerary Confirmed → Visa Preparation → Visa Submitted → Visa Decision → Completed  

**Visa (legacy ladder):** Application Received → Document Review → Documents Verified → Visa Submission Prepared → Submitted to Embassy/Consulate → Decision Pending → Approved  

**Relocation (legacy ladder):** Application Received → Eligibility Assessment → Documents & Profile Complete → Application in Progress → Approved - Travel Planning → Completed  

### 6.4 Real estate client tools

```
Client (real_estate entitled) or authenticated seeker flows
  → Browse /properties (+ filters)
  → Property detail /properties/[id]
  → toggleFavoriteProperty / toggleCompareProperty / saveRealEstateSearch
  → /real-estate/dashboard aggregates saved tools
```

**Acceptance:** Favorites/compare/saved searches are per-user; public can browse active listings without auth; mutations require auth + role checks.

### 6.5 Construction client flow

```
Client (construction entitled)
  → Admin creates construction_projects linked to client
  → Admin advances stages + notes → construction_stage_history + notifications
  → Client views /real-estate/construction/dashboard
```

#### Construction stages

Inquiry Received → Consultation Scheduled → Quotation Sent → Agreement Signed → Construction in Progress → Milestone Update → Nearing Completion → Handover Complete  

Clients do **not** self-create projects in the current product model (admin-driven).

### 6.5.1 Interior design request flow

```
Client with interior_design entitlement
  → /interior-design/dashboard → submit manual property brief
  → interior_design_requests + initial request_received history entry
  → Admin reviews /admin/interior-design/[requestId]
  → Admin updates stages and sends client-visible messages
  → Client follows progress and replies from the request detail page
```

Clients enter property details directly; requests do not require a matching public listing. The request captures the property name, address/location, type, rooms, project scope, style preferences, budget, timeline, and optional notes.

#### Interior design stages

Request received → Consultation scheduled → Design brief confirmed → Proposal sent → Awaiting approval → Design in progress → Completed
An admin may also put a request on hold.

### 6.6 Agent onboarding → listing unlock

```
/register?role=agent
  → Email verify (/agent/onboarding/verify-email)
  → Identity: NIN + photo (/agent/onboarding/identity)
  → Location: state / LGA (/agent/onboarding/location)
  → Details: address + next of kin (/agent/onboarding/details)
  → submitAgentOnboarding → onboarding_step=submitted
  → /agent/under-review
  → Admin setAgentVerification(verified|rejected)
  → If verified & unpaid: payment gate UI
       Bank: Dotcharis Global Consult / 1026143335 / UBA
       Amount: ₦5,000
       Receipt: WhatsApp 0907 641 7113
  → Admin confirmAgentOnboardingPayment
       → profiles.onboarding_paid=true
       → agent_onboarding_payments row (provider admin, status success)
       → unlock notification
  → agentCanManageListings = role agent + verified + onboarding_paid
  → Create/edit listings → status draft/pending → admin moderation
```

**Middleware behavior:** Incomplete onboarding forced into onboarding routes; submitted agents see under-review; verified agents cannot remain on onboarding; unpaid verified agents can reach `/agent` but cannot manage listings until paid.

### 6.7 Listing moderation

```
Agent or Admin creates property
  → Statuses: draft | pending | edits_requested | active | rejected | sold | archived
  → Admin approve → active (optionally featured)
  → Request edits / reject with admin_notes
  → Public catalog shows active (and business rules for sold/archived)
```

Categories: **Buy** | **Rent** | **Short-let**.

### 6.8 Admin authentication

```
/admin/login (intent=admin)
  → Only profiles.role=admin succeed
  → Client/agent logins must not grant /admin
  → Admins must not use client/agent login as primary entry
```

Bootstrap: elevate a user manually in SQL (`update profiles set role='admin'`) — no public self-serve admin signup.

### 6.9 Password recovery

- Standard email reset for clients/admins.
- Agent path supports OTP verify at `/reset-password/verify?role=agent` and settings mirror flows.

---

## 7. Functional requirements by module

### 7.1 Marketing & brand

| ID | Requirement | Priority |
|----|-------------|----------|
| M1 | Home presents brand as hero-level signal and routes to RE / Travel / Construction | P0 |
| M2 | About / Contact / Privacy / Terms available | P0 |
| M3 | Success stories list + detail; admin CMS publish/feature | P0 |
| M4 | Blog may be teaser until CMS; must not break IA | P2 |
| M5 | Design: light cream surfaces, terracotta CTA, forest secondary — see §11 | P0 |
| M6 | Travel & Construction landings support premium scroll narratives (GSAP) with reduced-motion fallbacks | P1 |

### 7.2 Auth & profiles

| ID | Requirement | Priority |
|----|-------------|----------|
| A1 | Register/login for client and agent with role in metadata + DB profile | P0 |
| A2 | Email verification before full agent onboarding completion | P0 |
| A3 | Separate admin login surface | P0 |
| A4 | Password recovery | P0 |
| A5 | Profile fields: name, phone, gender, role, status, onboarding fields for agents | P0 |
| A6 | Never trust client headers for auth; always `getUser()` + DB role | P0 |

### 7.3 Client dashboard hub

| ID | Requirement | Priority |
|----|-------------|----------|
| C1 | `/dashboard` picks or redirects by `client_services` | P0 |
| C2 | Client can add additional services over time (where implemented) | P1 |
| C3 | Last-used service cookie improves return navigation | P2 |

### 7.4 Travel

| ID | Requirement | Priority |
|----|-------------|----------|
| T1 | Create application with service type + destination + notes | P0 |
| T2 | Document upload + status workflow | P0 |
| T3 | Stage history visible to client with admin notes | P0 |
| T4 | Admin can advance stage and review docs | P0 |
| T5 | Notifications on meaningful updates | P0 |
| T6 | Deletion request + admin decision | P1 |
| T7 | Case messages with client/internal visibility | P1 |
| T8 | Secure document download API | P0 |
| T9 | Visa quiz (future) | P2 |

### 7.5 Real estate

| ID | Requirement | Priority |
|----|-------------|----------|
| R1 | Public list + filter + property detail | P0 |
| R2 | Favorites, compare, saved searches for entitled clients | P0 |
| R3 | Agent listing CRUD gated by verified+paid | P0 |
| R4 | Admin listing CRUD + moderation + featured flag | P0 |
| R5 | Property images via storage bucket | P0 |
| R6 | Inquiry/contact path for interested buyers | P1 |

### 7.6 Construction

| ID | Requirement | Priority |
|----|-------------|----------|
| B1 | Public construction landing with narrative chapters | P0 |
| B2 | Admin create project + stage updates | P0 |
| B3 | Client dashboard shows own projects + timeline | P0 |
| B4 | Notifications on stage changes | P0 |
| B5 | Preview/direction routes are non-blocking experiments | P3 |

### 7.7 Agent ops

| ID | Requirement | Priority |
|----|-------------|----------|
| G1 | Ordered onboarding: email → identity → location → details → submit | P0 |
| G2 | Under-review state until admin decision | P0 |
| G3 | Payment gate with bank details + WhatsApp receipt deep link | P0 |
| G4 | Admin confirm payment unlocks listings | P0 |
| G5 | Support tickets / help / FAQs | P1 |
| G6 | Agent settings password reset | P1 |

### 7.8 Admin ops

| ID | Requirement | Priority |
|----|-------------|----------|
| AD1 | Overview dashboard | P0 |
| AD2 | Agents verify/reject + payment confirm | P0 |
| AD3 | Listings moderate | P0 |
| AD4 | Travel applications manage | P0 |
| AD5 | Construction projects manage | P0 |
| AD6 | Inquiries triage | P0 |
| AD7 | Reported issues triage | P1 |
| AD8 | Success stories CMS | P1 |

---

## 8. Data model (logical)

### 8.1 Core tables

| Table | Purpose |
|-------|---------|
| `profiles` | User identity, role, status, agent onboarding columns, `onboarding_paid` |
| `agent_profiles` | Legacy/supplemental agent verification & fee fields |
| `client_services` | Entitlements: `travel` \| `real_estate` \| `construction` \| `interior_design` |
| `properties` | Listings inventory + moderation |
| `favorite_properties` | Client favorites |
| `compare_properties` | Client compare set |
| `saved_searches` | Client saved filters |
| `travel_applications` | Travel cases |
| `application_documents` | Case documents + review status |
| `application_stage_history` | Travel timeline |
| `construction_projects` | Build jobs |
| `construction_stage_history` | Construction timeline |
| `interior_design_requests` | Client property briefs and design cases |
| `interior_design_stage_history` | Interior design request timeline |
| `notifications` | In-app alerts |
| `inquiries` | Contact form inbox |
| `agent_onboarding_payments` | Fee ledger |
| `agent_support_tickets` | Agent help desk |
| `success_stories` | Marketing CMS |
| `case_messages` | Threads on inquiry / travel / construction / interior design |

### 8.2 Key status enums (product language)

- **Profile/agent:** pending, verified, rejected, suspended  
- **Property:** draft, pending, edits_requested, active, rejected, sold, archived  
- **Document:** not_submitted, under_review, accepted, rejected, resubmit_required  
- **Inquiry:** new, actioned, archived  
- **Payment record:** initialized, success, failed (manual success via admin)  
- **Support ticket:** pending, resolved  

### 8.3 Storage

- Agent identity documents / photos (agent document storage migrations)
- Property images (`019_property_images_storage.sql`)
- Travel documents (download via authenticated API route)

---

## 9. Non-functional requirements

### 9.1 Security

| ID | Requirement |
|----|-------------|
| S1 | Fail closed if Supabase env missing on protected routes |
| S2 | Middleware + layout + server action role checks + RLS |
| S3 | Service role only in trusted server actions (e.g. public contact) |
| S4 | No secrets in client bundle |
| S5 | Document downloads authorized to owner/staff |
| S6 | Case internal messages never visible to clients |

### 9.2 Reliability & data handling

| ID | Requirement |
|----|-------------|
| N1 | All Supabase writes check `{ error }` |
| N2 | Prefer `.maybeSingle()` over `.single()` |
| N3 | Secondary writes (notifications) log failures; primary failures surface to user |
| N4 | `revalidatePath` / `revalidateTag` after mutations |

### 9.3 Performance

| ID | Requirement |
|----|-------------|
| P1 | Public reads may use anon client + cache tags where appropriate |
| P2 | Images optimized (Next Image / storage CDN) |
| P3 | Scroll narratives must not block core content; respect `prefers-reduced-motion` |

### 9.4 Accessibility & responsiveness

| ID | Requirement |
|----|-------------|
| X1 | Mobile-first; usable CTAs on <768px |
| X2 | Forms keyboard operable; meaningful labels |
| X3 | Color contrast sufficient on cream/terracotta palette |

### 9.5 Observability (recommended)

- Log server action failures with request context (no secrets)
- Admin-visible empty/error states for failed secondary writes
- Monitor auth callback error rates

---

## 10. Payments & commercial rules

| Rule | Detail |
|------|--------|
| Agent onboarding fee | **₦5,000** (`AGENT_ONBOARDING_FEE_NGN`) |
| Method | Bank transfer (or cash/other offline) |
| Bank | Dotcharis Global Consult · 1026143335 · UBA |
| Receipt channel | WhatsApp **0907 641 7113** (prefilled message with agent name) |
| Unlock condition | `role=agent` AND status verified AND `onboarding_paid=true` |
| Confirmation | Admin UI only; ledger row with provider `admin` |
| Client checkout | **Not in product** — travel/construction commercial terms offline |
| Paystack | Removed from app layer; schema defaults may still say `paystack` historically |

---

## 11. Design system (product UX requirements)

Align UI to the Charis bright hospitality system:

| Token | Value | Use |
|-------|-------|-----|
| Background | `#FEFAF4` | Main surface |
| Card / secondary | `#FFFDF9` | Panels |
| Primary accent | `#E88A5F` | CTAs |
| Secondary / trust | Forest green (project standard) | Trust accents |
| Text primary | `#1F2A24` | Headings/body |
| Text secondary | `#3F4A44` | Supporting |
| Borders | `#F0EDE6` | Dividers |

**Tone:** extremely light, airy, sunlit; premium Nigerian hospitality—never dark/heavy.  
**Motion:** Framer Motion for UI micro-interactions; GSAP ScrollTrigger for Travel/Construction narratives.  
**Components:** shadcn/ui + Tailwind; Server Components by default; Client Components only for interactivity.

---

## 12. Technical architecture (constraints for delivery)

```
Browser
  → middleware.ts (session refresh + role/onboarding gate)
  → Server Component (reads)
  → Server Action / Route Handler (validated mutations)
  → Supabase (RLS)
```

**Rules for implementers:**

1. Server Components by default; `'use client'` only when needed.  
2. Never trust client input — validate in actions.  
3. `getViewerContext()` must use `auth.getUser()` + DB role.  
4. Colocate `actions.ts` with route segments.  
5. Mappers in `src/lib/mappers/`; shared logic in `src/lib/`.  
6. File naming: kebab-case paths; PascalCase React components.

**Environment**

Required: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`  
Server: `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_APP_URL` as needed  

---

## 13. Acceptance criteria (release checklist)

### Cross-cutting

- [ ] Role isolation proven: client cannot open `/admin` or manage others’ cases  
- [ ] Agent cannot list until verified **and** paid  
- [ ] Missing env fails closed on protected routes  
- [ ] All primary mutations show user-visible errors on failure  

### Travel

- [ ] Create application sets correct first stage per service type  
- [ ] Document review statuses reflect in client UI  
- [ ] Stage update creates history + client-visible note path + notification  

### Real estate

- [ ] Public sees only appropriate active listings  
- [ ] Favorites/compare/saved searches persist per user  
- [ ] Moderation path draft/pending → active works for agent-created listings  

### Construction

- [ ] Admin-created project appears on client dashboard  
- [ ] Stage ladder updates timeline correctly  

### Agent

- [ ] Onboarding step order enforced by middleware  
- [ ] Payment gate shows correct bank + WhatsApp  
- [ ] Admin confirm unlocks create/edit listing  

### Admin

- [ ] Agents, listings, travel, construction, inquiries operable without code deploys  

### UX

- [ ] Mobile dashboards usable  
- [ ] Reduced-motion does not break landings  

---

## 14. Risks, gaps, and roadmap

### 14.1 Known gaps vs intent

| Gap | Impact | Suggested priority |
|-----|--------|--------------------|
| Visa quiz missing | Weaker travel lead qualification | P2 |
| Blog not CMS-backed | Marketing velocity limited | P2 |
| Dual schema history (enums vs text; `agent_profiles` vs profile columns) | Migration fragility | P1 engineering |
| Paystack leftovers in schema defaults | Confusion for new engineers | P2 cleanup |
| Construction preview routes | Route clutter | P3 cleanup |
| Health stored as `visa` | Analytics ambiguity | P2 (add dedicated type or flag) |
| No client payment tracking | Ops still offline for client fees | By design until product decides |

### 14.2 Suggested roadmap

**Now (stabilize):** Document this PRD as source of truth; align stale `architecture_plan.md`; harden moderation + payment SLA tooling.  

**Next:** Visa quiz; richer travel analytics; blog CMS; property map/search polish; agent performance dashboards.  

**Later:** Optional payment gateway **if** product reintroduces online fees; agent commission automation; multi-language.

---

## 15. Open decisions (product)

1. Should Health Travel become its own `service_type` instead of mapping to `visa`?  
2. Should clients self-start construction projects, or remain admin-created only?  
3. Is ₦5,000 agent fee fixed nationally or regional?  
4. Should rejected agents re-apply in-product or via support only?  
5. When does blog graduate from teasers to full CMS?  
6. Will a visa quiz gate `/register?service=travel` or sit mid-funnel?

---

## 16. Glossary

| Term | Meaning |
|------|---------|
| Charis / DotCharis | Brand / legal trading name used in bank details |
| Client service | Entitlement row enabling a portal |
| Onboarding paid | Agent fee confirmed by admin |
| Stage | Ordered case milestone key |
| Moderation | Admin review before listing is public `active` |
| RLS | Row Level Security in Postgres |
| Case message | Threaded note on inquiry/travel/construction/interior design |
| GSAP narrative | Scroll-driven storytelling on Travel/Construction landings |

---

## 17. Document control

| Version | Date | Notes |
|---------|------|-------|
| 1.x | Prior | Historical `prd.pdf` / prototype docs |
| **2.0** | 28 Sep 2026 | Extensive PRD synchronized to live Next.js 15 + Supabase implementation |

**Related files:** `PROTOTYPE_SUMMARY.md` (legacy prototype — not authoritative), `architecture_plan.md` (partially stale paths), `.cursor/rules/06-engineering-standard.mdc` (engineering contract).

---

*End of PRD*
