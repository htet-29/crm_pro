# PRODUCTION_READINESS.md — CRM Pro

> **Scope:** Frontend-only fixes and improvements. No backend changes. Mock API adjustments tracked separately in `data/db.json`.
> **Priority Tiers:** 🔴 Critical (will break in production) · 🟡 High (poor UX / security gap) · 🟢 Nice-to-have (polish & scale)

---

## 🔴 Critical — Will Break or Embarrass in Production

### C-1 · CSS Typo: `bg-whitte` in Home route
- **File:** `app/routes/home/index.tsx` — line 87
- **Problem:** `className="bg-whitte divide-y divide-gray-100 rounded-xl shadow-sm"` — the class `bg-whitte` is misspelled and silently ignored by Tailwind. The activity list container has no background, causing visual artifacts against the `gray-50` page background.
- **Fix:** Change `bg-whitte` → `bg-white`.

---

### C-2 · No Pending / Loading UI Anywhere (`useNavigation`)
- **Files:** All route components — `home/index.tsx`, `contacts/index.tsx`
- **Problem:** There is zero usage of `useNavigation()` across the entire app. On a real backend with network latency, every page transition will appear frozen with no feedback to the user. Forms (once added) will submit silently.
- **Fix:** At minimum, add a top-of-page progress indicator in `HomeLayout` (`routes/layouts/home.tsx`) using `useNavigation`:
  ```tsx
  const navigation = useNavigation();
  // Show a thin progress bar when navigation.state === 'loading'
  ```
  Also add skeleton placeholders for metric cards and contact list items.

---

### C-3 · Stub Pages Are Completely Empty (`/tasks`, `/reports`, `/settings`)
- **Files:** `routes/tasks/index.tsx`, `routes/reports/index.tsx`, `routes/settings/index.tsx`
- **Problem:** All three return bare `<div>Tasks Page</div>` etc. A real user navigating to these will see a blank white page with no context, navigation, or back affordance.
- **Fix:** Each stub page needs at minimum:
  - A page header matching the design system (`text-2xl font-bold text-gray-900`)
  - An "under construction" / "coming soon" empty state with an icon
  - No broken layout — the `<BottomNavigation>` must still be visible (it currently is, via `HomeLayout`)

---

### C-4 · `activities` Missing `id` Field — TypeScript / Runtime Mismatch
- **Files:** `data/db.json`, `app/types.ts`
- **Problem:** `ActivitiesResponse` type declares `id: string`, but every activity object in `db.json` has no `id`. The `RecentActivity` component uses `key={index}` (array index) as a workaround — which is an anti-pattern for mutable lists. At runtime, `activity.id` is `undefined`.
- **Fix:**
  1. Add `id` UUID to each activity in `db.json` ✅ *(done in updated db.json)*
  2. Change `key={index}` in `home/index.tsx` to `key={activity.id}`

---

### C-5 · `VITE_API_URL` Env Var Exposed to Browser Bundle
- **File:** `.env`, every loader file
- **Problem:** `import.meta.env.VITE_API_URL` is prefixed with `VITE_`, meaning Vite **bakes this value into the client-side JS bundle**. For an SSR app where data-fetching belongs server-side, the API base URL (and any future API keys) should never reach the browser.
- **Fix:** Use a non-`VITE_` prefixed variable for server-side loaders:
  ```
  # .env
  API_URL=http://localhost:8000          # server-side only (no VITE_ prefix)
  VITE_PUBLIC_API_URL=http://localhost:8000  # only if client fetch is ever needed
  ```
  Read via `process.env.API_URL` in loaders instead of `import.meta.env.VITE_API_URL`.

---

### C-6 · No Route-Level Error Boundaries
- **File:** `app/root.tsx` (and individual route files)
- **Problem:** The only `ErrorBoundary` is at the root level. If the `/contacts` loader throws (e.g., API is down), it blows up the **entire** app, including the navigation bar. Users cannot navigate to another section.
- **Fix:** Add a route-level `export function ErrorBoundary()` to each loader-driven route (`home/index.tsx`, `contacts/index.tsx`) that renders a graceful "Failed to load" message within the page body only, keeping `BottomNavigation` alive.

---

## 🟡 High Priority — Significant UX or Code Quality Gaps

### H-1 · No `action` Functions — All Write Operations Are Dead
- **File:** `app/routes/contacts/index.tsx`
- **Problem:** The "Add Contact" FAB (`<Plus>` button) has `onClick={() => {}}` — a no-op. There is **no `action` function anywhere** in the codebase. No contact can be created, edited, or deleted through the UI.
- **Fix (in priority order):**
  1. Implement a slide-up modal or new route `/contacts/new` with a `<Form>` component
  2. Export an `action` function that POSTs to `${API_URL}/contacts`
  3. After submission, redirect to `/contacts` to trigger a data revalidation

---

### H-2 · No `/contacts/:id` Detail Route
- **File:** `app/routes.ts`
- **Problem:** Clicking on a contact card does nothing — `Contact.tsx` is a plain `<div>` with no link, no navigation. The dynamic segment `/contacts/:id` is not registered in `routes.ts` and the loader for it does not exist.
- **Fix:**
  1. Register `route('contacts/:id', 'routes/contacts/detail.tsx')` in `routes.ts`
  2. Wrap the contact card in a `<Link to={contact.id}>` in `Contact.tsx`
  3. Create `routes/contacts/detail.tsx` with a loader that calls `GET /contacts/:id`

---

### H-3 · Client-Side Search Will Not Scale
- **File:** `app/routes/contacts/index.tsx`
- **Problem:** The full contacts array is loaded into memory and filtered in-browser with `Array.filter()`. For large CRM datasets (thousands of contacts), this is both slow and wastes bandwidth.
- **Fix (incremental):**
  - **Short-term (mock):** Use json-server's built-in `?name_like=query` or `?q=query` params in the loader, triggered by a URL search param (e.g., `?q=sarah`). Use `useSubmit` to fire a GET navigation on input debounce.
  - **Production:** Server-side search, replace `useState` filter with a URL-driven `request.url` param.

---

### H-4 · Activity Timestamps Are Static Strings — Not Real Dates
- **File:** `data/db.json` (activities), `app/components/RecentActivities.tsx`
- **Problem:** `time: "2 hours ago"` is a hardcoded string that never updates. On a real backend this will be an ISO 8601 timestamp.
- **Fix:**
  1. `db.json` now stores `created_at` ISO timestamps ✅ *(done in updated db.json)*
  2. Install `date-fns` and add a `formatDistanceToNow` utility
  3. Replace `{activity.time}` in `RecentActivities.tsx` with the computed relative string

---

### H-5 · Activities Are Denormalized — Contact Is a Free-Text String
- **File:** `data/db.json`, `app/types.ts`
- **Problem:** `activities[n].contact` is `"Sarah Johnson"` — a plain name string with no `contact_id` foreign key. If a contact's name changes, activities become stale. The UI cannot link an activity to a contact detail page.
- **Fix:**
  1. `db.json` now includes `contact_id` UUIDs on each activity ✅ *(done in updated db.json)*
  2. Update `ActivitiesResponse` type to include `contact_id: string`
  3. In the Home route, the activity card can now link to `/contacts/:contact_id`

---

### H-6 · No Form Validation (No Zod)
- **Problem:** When `action` functions are added, there is no request body validation. json-server will accept any shape, masking missing-field bugs that will surface only when the real backend rejects them.
- **Fix:** Install `zod` and define schemas per entity:
  ```ts
  // lib/schemas.ts
  const ContactSchema = z.object({
    name: z.string().min(1),
    email: z.string().email(),
    phone: z.string().optional(),
    company: z.string().min(1),
    status: z.enum(['lead', 'qualified', 'customer']),
  });
  ```
  Validate in `action` before `fetch()` and return field errors via `data({ errors }, { status: 400 })`.

---

### H-7 · No Per-Route SEO Meta Tags
- **File:** `app/root.tsx` only
- **Problem:** Only the root has `export function meta()` returning `{ title: 'CRM Pro' }`. Every page — `/contacts`, `/tasks`, etc. — shares the same browser tab title. This is inadequate for a real app (bookmarks, accessibility, analytics).
- **Fix:** Add `export function meta()` to each route file:
  ```ts
  // contacts/index.tsx
  export function meta() {
    return [{ title: 'Contacts — CRM Pro' }];
  }
  ```

---

### H-8 · `request` Object Destructured But Never Used in Home Loader
- **File:** `app/routes/home/index.tsx` — line 26
- **Problem:** `loader = async ({ request }: Route.LoaderArgs)` — `request` is received but `url` is declared inside and never used. This is dead code that hints at an unfinished feature (likely search/filter params on the dashboard).
- **Fix:** Either remove `request` from the destructure until it's needed, or implement the `url` query-param usage that was intended:
  ```ts
  // Remove unused destructure
  export const loader = async (): Promise<...> => { ... }
  ```

---

### H-9 · `constants.ts` Is Empty
- **File:** `app/constants.ts`
- **Problem:** The file exists but is completely empty (0 bytes). Magic strings like `'lead'`, `'qualified'`, `'customer'` and the API URL path segments are scattered inline across components.
- **Fix:** Populate `constants.ts` with shared values:
  ```ts
  export const CONTACT_STATUSES = ['lead', 'qualified', 'customer'] as const;
  export const STATUS_LABELS = { lead: 'Lead', qualified: 'Qualified', customer: 'Customer' };
  export const STATUS_COLORS = {
    lead: 'bg-blue-100 text-blue-900',
    qualified: 'bg-teal-100 text-teal-900',
    customer: 'bg-green-100 text-green-900',
  };
  ```

---

### H-10 · No Central `apiFetch` Utility — Raw `fetch` Scattered in Loaders
- **Files:** `app/routes/home/index.tsx`, `app/routes/contacts/index.tsx`
- **Problem:** Raw `fetch()` calls are copy-pasted across loaders with no shared error handling, no header injection point, and no timeout. When auth headers or base URL logic changes, every loader must be updated individually.
- **Fix:** Create `app/lib/api.ts`:
  ```ts
  export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
    const base = process.env.API_URL ?? import.meta.env.VITE_API_URL;
    const res = await fetch(`${base}${path}`, {
      ...init,
      headers: { 'Content-Type': 'application/json', ...init?.headers },
    });
    if (!res.ok) throw new Response(res.statusText, { status: res.status });
    return res.json() as Promise<T>;
  }
  ```
  Replace all loader `fetch` calls with this utility.

---

## 🟢 Nice-to-Have — Polish & Future-Proofing

### N-1 · No Design Tokens in `@theme` — Colors Are Magic Strings
- **File:** `app/app.css`
- **Problem:** The brand color `blue-900` is repeated 30+ times across components as a literal Tailwind class. There is no centralized design token in the `@theme` block.
- **Fix:** Define brand colors in `app.css`:
  ```css
  @theme {
    --color-brand: oklch(27% 0.1 250);      /* blue-900 equivalent */
    --color-brand-light: oklch(93% 0.05 250); /* blue-100 */
  }
  ```
  This makes rebranding a single-file change.

---

### N-2 · No Accessibility (`aria-*`) on Interactive Elements
- **Problem:** The FAB button has no `aria-label`. `NavLink` items have no `aria-current` (though React Router adds it automatically). Icon-only interactive elements have no screen reader text.
- **Fix:** Add `aria-label="Add new contact"` to the FAB. Audit all interactive elements with `Tab` key navigation.

---

### N-3 · No `<Link>` on Contact Cards — Keyboard / Screen Reader Unfriendly
- **File:** `app/routes/contacts/Contact.tsx`
- **Problem:** The contact card is a `<div>` with `cursor-pointer`. Keyboard users cannot focus or activate it. Screen readers do not announce it as interactive.
- **Fix:** Wrap in `<Link to={contact.id}>` (prerequisite: H-2 must be done first). This adds proper `href`, focus ring, and keyboard Enter support automatically.

---

### N-4 · `key={index}` Anti-Pattern in Activity List
- **File:** `app/routes/home/index.tsx` — line 89
- **Problem:** `displayActivities.map((activity, index) => <RecentActivity key={index} ...>)` uses array index as key. If the list is ever sorted, filtered, or updated in place, React will produce incorrect reconciliation diffs.
- **Fix:** After C-4 is resolved and `activity.id` exists, change to `key={activity.id}`.

---

### N-5 · No Empty State UI for Contacts List
- **File:** `app/routes/contacts/index.tsx`
- **Problem:** If `filterContacts` is empty (no search match), the page renders nothing below the search bar — no message, no illustration.
- **Fix:**
  ```tsx
  {filterContacts.length === 0 && (
    <div className="flex flex-col items-center gap-2 py-16 text-gray-400">
      <Users className="h-12 w-12" />
      <p className="text-sm">No contacts match "{searchQuery}"</p>
    </div>
  )}
  ```

---

### N-6 · No `robots.txt` / `favicon` / PWA Manifest
- **File:** `public/` directory
- **Problem:** The `public/` folder likely has no `robots.txt`, a default or missing favicon, and no `manifest.json`. CRM apps are often added to mobile home screens.
- **Fix:** Add `public/robots.txt`, a branded favicon, and a `public/manifest.json` with `display: standalone` for PWA installability.

---

### N-7 · TypeScript is Probably Not in Strict Mode
- **File:** `tsconfig.json`
- **Problem:** The project's `tsconfig.json` may not have `"strict": true`. Without strict mode, null/undefined bugs (like `activity.id` being `undefined`) are not caught at compile time.
- **Fix:** Verify `tsconfig.json` has `"strict": true` under `compilerOptions`. Fix any resulting type errors before enabling.

---

## Summary Table

| ID | Category | Effort | Impact |
|---|---|---|---|
| C-1 | CSS typo `bg-whitte` | 1 min | Visual bug |
| C-2 | Pending UI / `useNavigation` | 2–4 hrs | UX critical on real network |
| C-3 | Stub pages (Tasks/Reports/Settings) | 2–3 hrs each | No content |
| C-4 | `activities.id` missing | 10 min | Type mismatch, bad `key` |
| C-5 | `VITE_API_URL` exposed to browser | 30 min | Security / SSR correctness |
| C-6 | No route-level `ErrorBoundary` | 1 hr | Catastrophic failure UX |
| H-1 | No actions / write operations | 4–8 hrs | Zero CRM functionality |
| H-2 | No `/contacts/:id` detail route | 3–5 hrs | No contact detail view |
| H-3 | Client-side search won't scale | 2–4 hrs | Performance |
| H-4 | Static timestamp strings | 1 hr | Stale data display |
| H-5 | Activities denormalized | 30 min | Data integrity |
| H-6 | No Zod validation | 2–3 hrs | Silent data corruption |
| H-7 | No per-route meta tags | 30 min | SEO / tab titles |
| H-8 | Unused `request` in loader | 5 min | Dead code |
| H-9 | `constants.ts` empty | 30 min | Magic strings everywhere |
| H-10 | No `apiFetch` utility | 1 hr | Maintenance burden |
| N-1 | No design tokens in `@theme` | 1 hr | Branding flexibility |
| N-2 | No `aria-*` attributes | 1–2 hrs | Accessibility |
| N-3 | Contact cards not keyboard-navigable | 30 min | Accessibility + depends on H-2 |
| N-4 | `key={index}` anti-pattern | 5 min | Reconciliation bugs |
| N-5 | No empty state in contacts | 30 min | Polish |
| N-6 | Missing `robots.txt` / PWA manifest | 1 hr | Discoverability |
| N-7 | TypeScript not in strict mode | 1 hr | Type safety |

---

> **Suggested first sprint:** Fix C-1, C-4, H-7, H-8, H-9, N-4, N-5 in one sitting (total ~2 hours) — all are low-risk and high signal-to-noise. Then tackle C-2, C-6, H-10 as a batch before adding any new features.
