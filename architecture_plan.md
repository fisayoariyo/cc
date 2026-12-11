Charis Consult: Architecture & Management Plan (Synchronized)

This document is synchronized with the existing src/ directory structure and the 001_initial_schema.sql migration.

1. Technical Baseline

Root Directory: src/

Database: Supabase (Schema 001 implemented)

Auth: Supabase SSR with Middleware role-gating.

Roles: admin, agent, client.

2. Directory Structure (Actual)

src/app/(site): Public pages (Real Estate, Travels, Construction) and service dashboards.

src/app/(auth): Login/Register flows.

src/app/(admin)/admin: Full business management (Properties, Agents, Travel Apps, Construction, Interior Design).

src/app/dashboard: Client portal.

src/app/agent: Agent portal (Inventory & Bio).

src/lib/supabase: Server, Client, and Middleware helpers.

3. Database Schema Reference

The system utilizes the following tables from 001_initial_schema.sql:

profiles: Core user data & roles.

agent_profiles: Verification status & onboarding details.

properties: Real estate inventory.

travel_applications: Visa & mobility tracking.

application_stage_history: Timeline tracking for travel clients.

interior_design_requests: Client property briefs and tracked design requests.

interior_design_stage_history: Admin-managed design request timeline.

4. Admin Management Goals (UI-Based)

To ensure the owner can manage everything without code:

Admin Properties: /admin/properties - List/Create/Edit all listings.

Admin Travel: /admin/travel - Manage visas and update stage history.

Admin Interior Design: /admin/interior-design - Review property briefs, update request stages, and message clients.

Admin Agents: /admin/agents - Verify and approve new sign-ups.

5. Implementation Rules

Always use await createClient() from src/lib/supabase/server.ts for data fetching.

Use Server Actions for all form submissions to maintain security.

Follow the "Brighter/Lighter" design (bg-slate-50, rounded-xl) across all portals.