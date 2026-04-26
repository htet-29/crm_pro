# DEVELOPMENT_CONTEXT.md — CRM Pro

> **Generated:** 2026-04-26 | **Stack:** React Router v7 · Tailwind CSS v4 · json-server 1.0 beta · TypeScript · Vite 8 · SSR enabled

This document is the living contract between the UI layer and the mock backend. A future session **must** read this before adding new routes, components, or API calls.

---

## 1. Routing Architecture

### Strategy: Config-Based Routing (React Router v7 `routes.ts`)

The project uses React Router v7's **explicit config** style via `app/routes.ts` — **not** file-based convention routing. Every route must be registered here manually.

```ts
// app/routes.ts
import { type RouteConfig, index, layout, route } from '@react-router/dev/routes';

export default [
  layout('./routes/layouts/home.tsx', [   // ← single shared layout wrapper
    index('routes/home/index.tsx'),         // /
    route('contacts', 'routes/contacts/index.tsx'),  // /contacts
    route('tasks',    'routes/tasks/index.tsx'),     // /tasks
    route('reports',  'routes/reports/index.tsx'),   // /reports
    route('settings', 'routes/settings/index.tsx'),  // /settings
  ]),
] satisfies RouteConfig;
```

**Key points:**
- All five top-level pages share a single `HomeLayout` which injects `<BottomNavigation>` and sets `min-h-screen bg-gray-50 pb-20`.
- There are **no nested dynamic segments** yet (e.g., `/contacts/:id` does not exist).
- `react-router.config.ts` has `ssr: true` — loaders run **server-side**. The `VITE_API_URL` env var must therefore be reachable from the Node.js server process, not just the browser.

### Loader Pattern

Loaders use `fetch` directly against the json-server base URL from `import.meta.env.VITE_API_URL` (set to `http://localhost:8000` in `.env`).

| Route | Loader Endpoints Called | Returns |
|---|---|---|
| `/` (Home) | `GET /metrics`, `GET /activities` | `{ metrics, activities, greeting }` |
| `/contacts` | `GET /contacts` | `{ contacts }` |
| `/tasks` | _(no loader — stub page)_ | — |
| `/reports` | _(no loader — stub page)_ | — |
| `/settings` | _(no loader — stub page)_ | — |

**Home loader detail** (`app/routes/home/index.tsx`):
```ts
export const loader = async ({ request }: Route.LoaderArgs) => {
  const [metricsRes, activitiesRes] = await Promise.all([
    fetch(`${import.meta.env.VITE_API_URL}/metrics`),
    fetch(`${import.meta.env.VITE_API_URL}/activities`),
  ]);
  if (!metricsRes.ok || !activitiesRes.ok) throw new Error('failed to fetch metrics or activities');
  // ...
};
```

- Uses `Promise.all` for parallel fetching — important: if either request fails the whole loader throws.
- Computes a `greeting` string (Good morning/afternoon/evening) based on server-side `new Date()`.
- The `request` object is received but the `url` is destructured and **not currently used** — it's available for future query-param filtering.

**Contacts loader detail** (`app/routes/contacts/index.tsx`):
```ts
export const loader = async (): Promise<{ contacts: ContactsResponse[] }> => {
  const res = await fetch(`${import.meta.env.VITE_API_URL}/contacts`);
  if (!res.ok) throw new Error('failed to fetch contacts');
  return { contacts: await res.json() };
};
```

### Actions
**No `action` functions exist anywhere in the codebase yet.** The "Add Contact" `<Plus>` button in `/contacts` has an empty `onClick={() => {}}` handler — it is a placeholder only.

---

## 2. Mock API Schema (`data/db.json`)

json-server is started with: `pnpm json-server data/db.json --port 8000`

### Collections

#### `contacts` — _primary CRM entity_
```json
{
  "id": "1",               // string (auto-incremented by json-server)
  "name": "Sarah Johnson",
  "company": "TechCorp",
  "status": "customer",   // union: "lead" | "qualified" | "customer"
  "avatar": "SJ",         // 2-char initials string, rendered as text avatar
  "email": "sarah@techcorp.com",
  "phone": "+1 555-0123"
}
```
8 seed records. `id` values are `"1"` through `"8"` (strings).

#### `activities` — _recent interaction feed_
```json
{
  "type": "call",             // "call" | "email" | "meeting" | "lead"
  "contact": "Sarah Johnson", // display name only (NOT a foreign key reference)
  "company": "TechCorp",
  "action": "Called",         // human-readable past-tense description
  "time": "2 hours ago",      // relative string, NOT a timestamp
  "icon_name": "Phone"        // key into ActivitiesIcons map in app/icons.ts
}
```
5 seed records. **Note:** `activities` has **no `id` field** in the current seed data, even though the `ActivitiesResponse` TypeScript type declares `id: string`. This is a known mismatch — json-server will not complain, but TypeScript will consider `id` potentially undefined at runtime.

> ⚠️ **Contract Mismatch:** `ActivitiesResponse` type declares `id: string`, but `db.json` activity objects have no `id` field. Add `"id"` to each activity record if mutation endpoints are needed.

#### `metrics` — _dashboard KPI object (singleton)_
```json
{
  "leads": 24,
  "open_deals": 145000,
  "tasks_due_today": 7
}
```
This is a **json-server singleton** object, not an array. Accessed via `GET /metrics` — returns the object directly (not wrapped in an array). json-server handles this correctly because the key maps to an object, not an array.

### Expected Endpoints (Current Contract)

| Method | Endpoint | Used By | Notes |
|---|---|---|---|
| `GET` | `/metrics` | Home loader | Singleton object, no ID |
| `GET` | `/activities` | Home loader | Array of 5 items |
| `GET` | `/contacts` | Contacts loader | Array of 8 items |
| `GET` | `/contacts/:id` | _(not yet used)_ | Available, not wired |
| `POST` | `/contacts` | _(not wired — FAB button stub)_ | json-server will auto-assign integer id |
| `PUT` | `/contacts/:id` | _(not implemented)_ | — |
| `DELETE` | `/contacts/:id` | _(not implemented)_ | — |

---

## 3. State Management Logic

### No Global State Library
The app uses **zero external state management** (no Redux, Zustand, Jotai, etc.). All data flows through React Router's loader/action data model.

### Component-Level State
The only `useState` in the codebase is in `ContactsPage` for the client-side search filter:
```ts
const [searchQuery, setSearchQuery] = useState('');
const filterContacts = contacts.filter(
  (contact) =>
    contact.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    contact.company.toLowerCase().includes(searchQuery.toLowerCase()),
);
```
Filtering is **entirely client-side** — the full contact list is loaded once and filtered in memory. This will become a concern for large datasets.

### Pending / Transition States
- **There is no `useNavigation` hook usage anywhere.** Pending UI (loading spinners, skeleton screens, disabled buttons) has not been implemented.
- json-server is near-instant on localhost, so the absence of pending states is not visible to the developer during daily work.
- **No artificial delays** (e.g., `await new Promise(res => setTimeout(res, 1000))`) have been added anywhere.

> ⚠️ **Risk:** When swapped to a real backend with network latency, forms and navigations will feel unresponsive without pending UI. Implement `const navigation = useNavigation()` checks before launch.

### Error Handling
- Loader errors throw a generic `new Error(message)` — caught by the `ErrorBoundary` defined in `app/root.tsx`.
- The error boundary differentiates between `RouteErrorResponse` (404/5xx) and unexpected `Error` instances, showing a stack trace in dev mode only.

---

## 4. Authentication Stub

### Current State: No Auth
There is **no authentication system of any kind** in this project:

- No login/logout routes
- No session/cookie handling
- No auth context or provider
- No protected route wrappers
- No JWT or token storage

The `/contacts` data is fetched directly without any `Authorization` header.

### "Contacts" Context
Despite the instruction referencing a "Contacts context," the contacts data is delivered purely via **React Router loader data** — it is **not** stored in a React Context. The `ContactsPage` receives contacts via `loaderData` prop and passes individual records down to `<Contact>` as props.

There is **no `useContext` call anywhere** in the codebase.

### Pre-Auth Checklist for Real Backend Integration

When a real auth backend is added:

1. Create a `/login` route with a `Form` and `action` that POSTs credentials.
2. Store the JWT in an `httpOnly` cookie (server-side, via React Router's server-side loader/action).
3. Create a root-level loader that validates the session cookie and redirects to `/login` if invalid.
4. Add `Authorization: Bearer <token>` to all `fetch()` calls inside loaders, reading the token from the cookie via `request.headers.get('Cookie')`.
5. Consider wrapping the protected route tree in a dedicated layout route that enforces auth.

---

## 5. Component Standards

### Styling: Tailwind CSS v4 (Vite Plugin)

Tailwind is integrated via `@tailwindcss/vite` plugin — **not** PostCSS. The single entrypoint is:
```css
/* app/app.css */
@import 'tailwindcss';

@theme {
  --font-sans: 'Inter', ui-sans-serif, system-ui, sans-serif, ...;
}
```

**No custom design tokens** (colors, spacing, breakpoints) have been added to `@theme` yet beyond the font stack.

### Color Palette (Inferred from Source)

All color usage comes from Tailwind's default palette. The **de-facto brand palette** used across components:

| Role | Tailwind Token | Usage |
|---|---|---|
| Primary / Brand | `blue-900` | Nav active state, avatar bg, header bg, FAB bg, focus rings |
| Primary Light | `blue-100` / `blue-200` | Metric badge bg, header subtext |
| Success / Customer | `green-100 text-green-900` | Contact status badge |
| Qualified | `teal-100 text-teal-900` | Contact status badge |
| Lead | `blue-100 text-blue-900` | Contact status badge, metrics |
| Surface | `white` | Card bg, nav bg |
| Page Background | `gray-50` | Layout bg |
| Border | `gray-200` | Nav border, input border |
| Body Text | `gray-900` | Headings, names |
| Secondary Text | `gray-600` | Subtitles, descriptions |
| Muted Text | `gray-500` | Timestamps, fine print |

### Typography

- **Font:** Inter (loaded from Google Fonts, declared in `root.tsx` `links()`)
- **Heading scale:** `text-2xl font-bold` (page titles) → `text-lg font-bold` (section titles) → `font-medium` (card titles)
- **Body:** `text-sm` for metadata, `text-xs` for badges and timestamps

### Shared Layout Components

| Component | File | Purpose |
|---|---|---|
| `HomeLayout` | `routes/layouts/home.tsx` | Wraps all pages with `pb-20` padding and injects `<BottomNavigation>` |
| `BottomNavigation` | `components/BottomNavigation.tsx` | Fixed 5-tab nav bar; uses `<NavLink>` with `isActive` for icon fill |
| `SearchBar` | `components/SearchBar.tsx` | Reusable controlled text input with embedded search icon |
| `ActivityMetrics` | `components/ActivityMetrics.tsx` | Grid wrapper — renders `<MetricData>` for each KPI |
| `MetricData` | `components/MetricData.tsx` | Single KPI card: label + value + colored icon badge |
| `RecentActivity` | `components/RecentActivities.tsx` | Single activity row: icon circle + contact name + company + time |
| `Contact` | `routes/contacts/Contact.tsx` | Single contact card with avatar, name, company, status badge |

### UI Patterns / Conventions

- **Cards:** `rounded-xl bg-white p-4 shadow-sm hover:shadow-md transition-shadow`
- **Avatar:** `flex h-12 w-12 rounded-full bg-blue-900 text-white` (initials only, no real image)
- **Status Badge:** `rounded-full px-3 py-1 text-xs font-medium` + dynamic color class
- **Icon in circle:** `flex h-10 w-10 rounded-full bg-gray-100 items-center justify-center`
- **Sticky headers:** `sticky top-0 z-10 border-b border-gray-200 bg-white`
- **Page scroll:** `pb-20` on layout ensures content is never hidden under the fixed bottom nav

### Icon Library

`lucide-react` v1.3 is the exclusive icon library. A custom registry maps icon name strings (from the API) to components:

```ts
// app/icons.ts
export const ActivitiesIcons: Record<string, LucideIcon> = {
  Phone, Mail, CheckCircle, UserPlus,
};
export const FALLBACK_ICON = HelpCircle; // safe default for unknown icon_name values
```

> **Convention:** Any new `icon_name` value added to `db.json` **must** also be registered in `app/icons.ts`.

---

## 6. Backend Transition Checklist

The following are concrete json-server quirks that will break or need replacement when a real backend service is introduced.

### 6.1 ID Type: Strings vs. Integers vs. UUIDs

| Current (json-server) | Real Backend Expectation |
|---|---|
| `id` is a string `"1"` through `"8"` (manually seeded) | `id` will likely be a UUID (e.g., `"550e8400-e29b-41d4-a716-446655440000"`) |
| New records POSTed to json-server receive integer IDs auto-assigned | Real backend will assign UUIDs server-side |

**Action:** Update `ContactsResponse.id` type from `string` to `string` (UUID format) — the type is already `string` so TypeScript won't break, but UI display logic (e.g., `key={contact.id}` in lists) will continue to work correctly.

### 6.2 No Authorization Headers on `fetch()`

All loaders call `fetch(url)` with **zero headers**. A real backend will require:
```ts
fetch(url, {
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  },
});
```
**Action:** Create a central `apiFetch(url, options, request)` utility that reads the auth cookie from the incoming `Request` object and injects headers automatically. Replace raw `fetch` calls in all loaders with this utility.

### 6.3 Singleton Object Endpoint (`/metrics`)

json-server serves `"metrics": { ... }` (an object, not an array) as a valid `GET /metrics` endpoint. Most real REST/GraphQL APIs would:
- Return metrics as part of a `/dashboard` aggregate endpoint, or
- Use a different URL convention.

**Action:** Confirm the real API endpoint shape (`GET /dashboard`, `GET /metrics`, etc.) and update the loader `fetch` URL.

### 6.4 Static Relative Timestamps

Activity `time` fields are hardcoded relative strings like `"2 hours ago"`. json-server does not compute these dynamically.

**Action:** The real backend should return ISO 8601 timestamps (e.g., `"created_at": "2026-04-26T10:00:00Z"`). A client-side utility (e.g., `date-fns formatDistanceToNow`) must be added to convert timestamps to relative strings.

### 6.5 Activities Are Not Linked to Contacts by ID

The `activities` collection references contacts by **display name string** (`"contact": "Sarah Johnson"`) — not a foreign key.

**Action:** The real backend should link activities to a `contact_id` UUID. The UI will need to either:
- Fetch the contact name separately, or
- Expect the API to return joined/embedded contact data.

### 6.6 No CORS Configuration Needed (Currently)

SSR loaders run in Node.js and call `localhost:8000` server-to-server — CORS is not an issue. Once deploying to a real backend, the API server must allow the deployed frontend's origin, OR all data-fetching must remain server-side in loaders.

### 6.7 No Pagination

`GET /contacts` returns all 8 records in a single response. json-server supports `?_page=1&_per_page=10` but it is not used.

**Action:** Add `_page` / `_limit` query param support in loaders and corresponding UI pagination before the dataset grows. SearchBar client-side filtering will also need to be replaced with server-side `?q=` or `?name_like=` queries at scale.

### 6.8 No Request Validation / Schema Enforcement

json-server accepts any shape of POST/PUT body. The real backend will enforce:
- Required fields (`name`, `email`, etc.)
- Valid enum values for `status`
- Email format validation

**Action:** Add Zod (or similar) schema validation in `action` functions before submitting to the real API. Surface validation errors via React Router's `action` response and `useActionData()` hook.

### 6.9 `ssr: true` — Server Must Reach the API

Since `react-router.config.ts` has `ssr: true`, all loader `fetch` calls execute on the **Node.js server process**. In production, the server container must be able to reach the real API URL (not `localhost`).

**Action:** Replace the single `.env` variable `VITE_API_URL=http://localhost:8000` with separate:
- `VITE_PUBLIC_API_URL` — for any future client-side fetches
- `API_URL` (no `VITE_` prefix) — for server-side loader fetches in production

---

## Appendix: Running the Dev Environment

```bash
# Terminal 1: Start the mock API
pnpm json-server          # → http://localhost:8000

# Terminal 2: Start the app
pnpm dev                  # → http://localhost:5173 (or Vite's assigned port)
```

**Environment variable (`.env`):**
```
VITE_API_URL=http://localhost:8000
```

**Available mock API endpoints at startup:**
- `http://localhost:8000/metrics`
- `http://localhost:8000/activities`
- `http://localhost:8000/contacts`
- `http://localhost:8000/contacts/1` … `.../8`
