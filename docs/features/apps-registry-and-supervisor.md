# App Registry, Kill-Switch & Process Supervisor (Dual-Lens Spec)

Covers `/apps`, `GET/POST/PATCH /api/v1/apps/*`, and `/api/v1/supervisor/*` in `devlab-portal`.

> **Back to Index:** [Features Catalog](./README.md) · [Architecture](../architecture.md)

---

## 1. Application Registry & Kill-Switch (`/apps`)

### User Perspective (Product & UX)

- **Route:** `/apps` (inside `(dashboard)`)
- **Target Personas:** `USER` (launches authorized apps), `DEVELOPER` / `OPERATOR` (inspects endpoints and local runtime status), `ADMIN` / `SUPER_ADMIN` (registers apps, edits settings, toggles maintenance kill-switch).
- **User Journey:**
  1. **Fleet Overview:** `AppMetrics` displays summary counts (total registered apps, active vs. maintenance, SSO-enabled apps).
  2. **App Cards Grid:** `AppGrid` renders an `AppCard` for each registered application (`fin-ai`, `ai-studio`, `devlab-portal`, etc.) with its icon, live status badge, port/URL, and quick **Launch** action.
  3. **App Settings Drawer:** Clicking **Settings** opens `AppSettingsDrawer`, allowing admins to update display name, base URL, allowed OAuth redirect URIs, and descriptions.
  4. **Emergency Kill-Switch:** Toggling an app's status opens `KillSwitchModal` to confirm placing the app into `MAINTENANCE` (or restoring `ACTIVE`). Downstream apps polling `GET /api/v1/platform/apps/:appId/status` immediately show their maintenance screen.
  5. **Portal → AI Studio Sync:** Registering or updating an app in Portal synchronizes the app slug/metadata with `devlab-ai-studio` so AI gateway profiles and telemetry align automatically.
- **UI States:**
  - **Loading:** Skeleton cards while `getApps` fetches.
  - **Empty:** Prompt to register the first application if the tenant registry is empty.
  - **Confirmation:** `KillSwitchModal` requires explicit confirmation before flipping `ACTIVE` ↔ `MAINTENANCE`.

### Technical Perspective (End-to-End Trace)

- **Frontend Modules (`apps/web/src/features/apps/`):**
  - Page: `apps/web/src/app/(dashboard)/apps/page.tsx`
  - Components: `AppsView` (`components/apps-view.tsx`), `AppMetrics` (`components/app-metrics.tsx`), `AppGrid` (`components/app-grid.tsx`), `AppCard` (`components/app-card.tsx`), `AppSettingsDrawer` (`components/app-settings-drawer.tsx`), `KillSwitchModal` (`components/kill-switch-modal.tsx`)
  - API Clients: `getApps` (`api/get-apps.ts`), `createApp` (`api/create-app.ts`), `updateAppSettings` (`api/update-app-settings.ts`), `toggleKillSwitch` (`api/toggle-kill-switch.ts`)
- **Backend Endpoints (`apps/api/src/modules/apps/apps.controller.ts`):**
  - `GET /api/v1/apps` (`@UseGuards(AuthGuard)`) — Lists all `RegisteredApp` records visible to the caller's tenant/access.
  - `GET /api/v1/apps/:id` (`@UseGuards(AuthGuard)`) — Returns full app configuration, redirect URIs, and client metadata.
  - `POST /api/v1/apps` (`@UseGuards(AuthGuard)`) — Registers a new application, emits audit log, and triggers downstream sync.
  - `PATCH /api/v1/apps/:id` (`@UseGuards(AuthGuard)`) — Updates `RegisteredApp` settings and redirect allowlists.
  - `PATCH /api/v1/apps/:id/status` (`@UseGuards(AuthGuard)`) — Atomically toggles app status (`ACTIVE` / `MAINTENANCE`) and updates Redis cache/broadcasts status.

```mermaid
sequenceDiagram
  autonumber
  participant Admin as Admin (/apps)
  participant Modal as KillSwitchModal
  participant API as AppsController
  participant DB as PostgreSQL (RegisteredApp)
  participant Edge as Downstream App (FinAI / Studio)

  Admin->>Modal: Toggle Kill-Switch -> Confirm MAINTENANCE
  Modal->>API: PATCH /api/v1/apps/:id/status { status: "MAINTENANCE" }
  API->>DB: Update RegisteredApp.status + write AuditLog
  API-->>Modal: 200 OK
  Edge->>API: GET /api/v1/platform/apps/:appId/status
  API-->>Edge: { status: "MAINTENANCE" }
  Edge-->>Admin: Renders Maintenance Screen for end users
```

---

## 2. Local Process Supervisor (`ProcessSupervisorDrawer`)

### User Perspective (Product & UX)

- **Trigger:** Clicking **Supervisor** on an `AppCard` in `/apps` (designed for local developer workstations).
- **User Journey:**
  1. Opens `ProcessSupervisorDrawer` showing live process status, bound ports, dependency health, and runtime mode (`dev` vs `prod` build).
  2. Developer can **Start**, **Stop**, **Restart**, or **Build** the app, tail real-time stdout/stderr logs, validate workspace paths, or launch the project directly in an IDE (`ProcessIdeLauncher`).
  3. Dependency selector (`AppDependencySelector` + `ProcessDependenciesCard`) lets developers inspect and manage dependent services before starting.

### Technical Perspective (End-to-End Trace)

- **Frontend Modules (`apps/web/src/features/apps/`):**
  - Components: `ProcessSupervisorDrawer`, `ProcessModeToggle`, `ProcessTelemetryCard`, `ProcessDependenciesCard`, `AppDependencySelector`, `ProcessIdeLauncher`
  - API Clients: `api/supervisor.ts`, `api/supervisor-client.ts`, `api/supervisor-actions.ts`
- **Backend Endpoints (`apps/api/src/modules/supervisor/supervisor.controller.ts`):**
  - `GET /api/v1/supervisor/status` & `GET /api/v1/supervisor/status/:id` — Reports running PIDs, uptime, and state.
  - `GET /api/v1/supervisor/dependencies/:id` — Inspects upstream/downstream service dependencies.
  - `GET /api/v1/supervisor/ports` — Reports active local port bindings (`:3000`, `:4000`, `:3001`, `:4001`, `:3002`, `:4002`, `:8002`).
  - `GET /api/v1/supervisor/logs/:id` — Streams/fetches recent process logs.
  - `POST /api/v1/supervisor/register` & `DELETE /api/v1/supervisor/:id` — Registers/unregisters local workspace paths.
  - `POST /api/v1/supervisor/validate-path` — Validates filesystem path safety before registration.
  - `POST /api/v1/supervisor/start/:id`, `POST /api/v1/supervisor/stop/:id`, `POST /api/v1/supervisor/restart/:id`, `POST /api/v1/supervisor/build/:id` — Lifecycle commands.
  - `POST /api/v1/supervisor/open-ide/:id` — Opens the registered workspace directory in the configured IDE.
