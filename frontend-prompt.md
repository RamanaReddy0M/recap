# recap — Frontend Prompt (React + TypeScript)

## Project Overview

Build **recap**, a React frontend for an internal consulting org tool that lets team members connect their Fathom account, review their recorded meetings, select which to import into the org's shared database, and browse all imported meetings with full transcripts and summaries. The backend is a Go API (recapd); all endpoints are documented below with request/response shapes and error handling.

This is a **daily-use internal tool** for consultants. It must feel fast, polished, and invisible — the kind of app where people say "this is really nice" without being able to explain why. Think Linear, Raycast, Notion — tools built by people who've been doing this for decades.

---

## Tech Stack

- **Framework:** React 18+ with TypeScript
- **Build tool:** Vite
- **Routing:** React Router v6
- **State management:** Zustand (lightweight, sufficient for this app)
- **HTTP client:** Axios
- **Styling:** Tailwind CSS v4
- **UI components:** shadcn/ui (built on Radix primitives)
- **Icons:** Lucide React
- **Notifications/toasts:** Sonner
- **Animations:** Framer Motion (for page transitions, staggered reveals, micro-interactions)
- **Date formatting:** date-fns
- **Markdown rendering:** react-markdown (for summary content)

---

## Design System & Aesthetic Direction

### Philosophy: "Quiet Confidence"

This is **NOT** a flashy marketing site. It's a **precision tool** for smart people who use it every day. The aesthetic is:

- **Dark-first** — A refined dark theme as default (with optional light mode). Think Linear's dark mode, Raycast, or Warp terminal. Dark backgrounds reduce eye strain for daily-use tools.
- **Typographically sophisticated** — Use **Geist** (by Vercel) for both display and body. It's a modern geometric sans-serif that's clean, technical, and highly legible at all sizes. If Geist is unavailable, fall back to **Satoshi** or **General Sans** from Fontshare. Never Inter, never system fonts, never Arial.
- **Minimal chrome, maximum content** — Borders are rare. Surfaces are differentiated by subtle background shade shifts (e.g., `bg-zinc-950` → `bg-zinc-900` → `bg-zinc-800`). No heavy card borders. No drop shadows on cards.
- **Restrained color** — 95% of the UI is neutral (zinc scale). Color appears only where it carries meaning: a blue accent for primary actions, green for success/imported, amber for in-progress, red for errors. One accent color, used sparingly. Think ink on paper, not a candy store.
- **Generous whitespace** — Let content breathe. Padding and margins should feel almost too much, then dial back 10%. Dense tables are fine — but give rows vertical breathing room.

### Color Tokens (CSS Variables)

```css
:root {
  /* ── Dark theme (default) ── */
  --bg-base: #09090b;           /* zinc-950 — app background */
  --bg-surface: #18181b;        /* zinc-900 — cards, panels */
  --bg-surface-raised: #27272a; /* zinc-800 — hover states, elevated surfaces */
  --bg-surface-overlay: #3f3f46;/* zinc-700 — tooltips, dropdowns */

  --text-primary: #fafafa;      /* zinc-50 */
  --text-secondary: #a1a1aa;    /* zinc-400 */
  --text-tertiary: #71717a;     /* zinc-500 */
  --text-disabled: #52525b;     /* zinc-600 */

  --border-subtle: #27272a;     /* zinc-800 — only when absolutely needed */
  --border-default: #3f3f46;    /* zinc-700 */

  --accent: #3b82f6;            /* blue-500 — primary actions */
  --accent-hover: #2563eb;      /* blue-600 */
  --accent-muted: #1e3a5f;      /* blue tinted dark — subtle highlights */

  --success: #22c55e;           /* green-500 */
  --warning: #f59e0b;           /* amber-500 */
  --error: #ef4444;             /* red-500 */
  --info: #3b82f6;              /* blue-500 */

  /* ── Spacing rhythm ── */
  --space-page-x: 2rem;         /* page horizontal padding */
  --space-page-y: 1.5rem;       /* page vertical padding */
  --space-section: 2.5rem;      /* between major sections */
  --space-card-padding: 1.25rem;
}
```

### Typography Scale

```css
/* Display — page titles */
.text-display { font-size: 1.875rem; font-weight: 600; letter-spacing: -0.025em; line-height: 1.2; }

/* Heading — section headers */
.text-heading { font-size: 1.25rem; font-weight: 600; letter-spacing: -0.02em; line-height: 1.3; }

/* Subheading — card titles, labels */
.text-subheading { font-size: 0.9375rem; font-weight: 500; letter-spacing: -0.01em; line-height: 1.4; }

/* Body — default text */
.text-body { font-size: 0.875rem; font-weight: 400; letter-spacing: 0; line-height: 1.6; }

/* Caption — timestamps, metadata */
.text-caption { font-size: 0.75rem; font-weight: 400; letter-spacing: 0.01em; line-height: 1.5; color: var(--text-tertiary); }

/* Mono — IDs, technical values */
.text-mono { font-family: 'Geist Mono', 'JetBrains Mono', monospace; font-size: 0.8125rem; }
```

### Animation Principles

Use Framer Motion with these constraints:

```tsx
// Standard page entrance — staggered fade-up
const pageVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1, y: 0,
    transition: { duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }
  }
};

// Staggered children (list items, cards)
const staggerContainer = {
  visible: { transition: { staggerChildren: 0.04 } }
};

// Micro-interaction — button press
const tapScale = { whileTap: { scale: 0.98 } };
```

Rules:
- Page transitions: fade + translate Y (8px), 400ms, custom ease
- List items: stagger 40ms apart on mount
- Hover states: 150ms transitions on background/border color
- No bouncing. No elastic. No spring physics on UI elements. This is a tool, not a toy.
- Loading skeletons: use `animate-pulse` with zinc-800 → zinc-700 shimmer
- Toast notifications: slide in from top-right, auto-dismiss 4s

### Component Style Patterns

**Buttons:**
- Primary: `bg-accent text-white hover:bg-accent-hover` — used sparingly (1 per view max)
- Secondary: `bg-transparent border border-border-subtle text-text-secondary hover:bg-surface-raised hover:text-text-primary` — most common button
- Ghost: `bg-transparent text-text-secondary hover:text-text-primary hover:bg-surface-raised` — for icon buttons, inline actions
- All buttons: `rounded-lg px-4 py-2 text-sm font-medium transition-colors duration-150`
- **No pill shapes** (rounded-full on buttons). Rounded-lg only.

**Cards / Surfaces:**
- No border by default. Differentiate with background shade: `bg-surface` on `bg-base`
- On hover: shift to `bg-surface-raised`, no border appears
- If a border is absolutely necessary: `border border-border-subtle` (1px, very subtle)
- Corner radius: `rounded-xl` for cards, `rounded-lg` for inputs/buttons, `rounded-md` for small elements

**Tables:**
- No outer border. No cell borders.
- Header row: `text-caption text-text-tertiary uppercase tracking-wider` — very quiet
- Row separator: `border-b border-border-subtle` — 1px bottom only
- Row hover: `hover:bg-surface-raised transition-colors duration-100`
- Selected row: `bg-accent-muted` (very subtle blue tint)

**Inputs:**
- `bg-surface border border-border-subtle rounded-lg px-3 py-2 text-sm`
- Focus: `ring-1 ring-accent border-accent` — single-pixel ring, no thick outlines
- Placeholder: `text-text-disabled`

**Badges / Status pills:**
- Small, rounded-md, no border, muted backgrounds:
  - Imported: `bg-emerald-500/10 text-emerald-400`
  - Processing: `bg-amber-500/10 text-amber-400`
  - Failed: `bg-red-500/10 text-red-400`
  - Pending: `bg-zinc-500/10 text-zinc-400`

**Empty states:**
- Center aligned, icon above text
- Icon: 48px, `text-text-disabled` (very faded)
- Heading: `text-subheading text-text-secondary`
- Body: `text-body text-text-tertiary`
- Optional CTA button below

**Skeletons (loading):**
- Match exact layout of final content
- Use `bg-surface-raised animate-pulse rounded-md`
- Skeleton for text: thin rectangles at varying widths (60%, 80%, 40%) to look natural
- Skeleton for avatars: circles
- Never show a blank page — always skeleton immediately

---

## Environment & Backend URL

- **Single env variable:** `VITE_API_BASE_URL` — base URL for all API calls (including `/api/v1`).
- **Examples:**
  - Local: `VITE_API_BASE_URL=http://localhost:8080/api/v1`
  - Staging: `VITE_API_BASE_URL=https://recapd-staging.example.com/api/v1`
  - Production: `VITE_API_BASE_URL=https://recapd.example.com/api/v1`
- Every request goes to `${import.meta.env.VITE_API_BASE_URL}/<path>`. Switching environments = changing this single value.

---

## API Error Handling

All error responses use the same JSON shape:

```json
{ "type": "http.external.fathom.auth_failed", "message": "fathom API key is invalid or expired" }
```

- `type` — machine-readable error type for conditional UI
- `message` — human-readable, safe to show in toasts

**Common codes:** `400` bad request, `401` unauthorized/expired, `404` not found, `409` conflict, `502` upstream down.

**Axios setup:**
- One instance with `baseURL: import.meta.env.VITE_API_BASE_URL`
- Request interceptor: attach `Authorization: Bearer <token>` (skip for `POST /fathom/authenticate`)
- Response interceptor: on error, read `response.data` as `ApiError { type, message }`, show toast with `message`, handle `type === 'auth.token_expired'` by clearing store + redirect to `/`

```ts
interface ApiError { type: string; message: string; }
```

---

## API Reference

Base: `VITE_API_BASE_URL` (e.g. `http://localhost:8080/api/v1`).
Auth header: `Authorization: Bearer <token>`

### 1. Connect Fathom (no auth)

`POST /fathom/authenticate`
```json
// Request
{ "fathomApiKey": "your-fathom-api-key" }

// 200 Success
{ "token": "eyJhbG...", "user": { "email": "alice@example.com", "name": "Alice" } }
```
Errors: `400`, `401`.

### 2. List Fathom Recordings (grouped)

`GET /fathom/recordings` — Auth required.

Query: `cursor`, `limit` (default 20), `createdAfter`, `createdBefore`, `calendarInviteesDomains`, `recordedBy`, `teams`, `calendarInviteesDomainsType`, `includeActionItems`, `includeCrmMatches`, `includeSummary`, `includeTranscript`.

```json
// 200 Success
{
  "groups": [
    {
      "title": "Q4 Planning",
      "recordings": [
        {
          "recordingId": 123456789,
          "title": "Q4 Planning",
          "meetingTitle": "Q4 Planning",
          "url": "https://fathom.video/...",
          "shareUrl": "https://fathom.video/share/...",
          "scheduledStart": "2026-01-15T14:00:00Z",
          "recordingStart": "2026-01-15T14:01:00Z",
          "recordingEnd": "2026-01-15T14:45:00Z",
          "recordedByEmail": "alice@example.com",
          "recordedByName": "Alice",
          "participantCount": 5,
          "participants": [{ "name": "Bob", "email": "bob@example.com", "isExternal": false }],
          "createdAt": "2026-01-15T15:00:00Z",
          "alreadyImported": false
        }
      ]
    }
  ],
  "nextCursor": "eyJwYWdlX251bSI6Mn0="
}
```

- Grouped by meeting title. `alreadyImported: true` → gray out, disable selection.
- Pagination: cursor-based. `nextCursor` empty = last page.
- `recordingId` is number; submit as string in import.

### 3. Submit Import

`POST /import` — Auth required.
```json
// Request
{ "recordingIds": ["123456789", "987654321"] }
// 202 Success
{ "jobId": "674a1b2c3d4e5f6789abcde" }
```
Errors: `400`, `401`, `409` (already running).

### 4. Get Import Job Status

`GET /import/:jobId` — Auth required.
```json
// 200 Success
{
  "id": "674a1b2c3d4e5f6789abcde",
  "userEmail": "alice@example.com",
  "orgId": "default-org",
  "fathomRecordingIds": ["123456789", "987654321"],
  "status": "completed",
  "total": 2,
  "processed": 2,
  "failed": 0,
  "errors": [],
  "createdAt": "2026-01-15T16:00:00Z",
  "completedAt": "2026-01-15T16:00:15Z"
}
```
Status: `pending` | `running` | `completed` | `failed`. Errors: `401`, `404`.

### 5. List Import Jobs

`GET /import/jobs?page=1&size=20` — Auth required.
```json
{ "items": [], "total": 0, "page": 1, "size": 20 }
```

### 6. List Meetings

`GET /meetings?page=1&size=20&search=` — Auth required.
```json
{ "items": [], "total": 0, "page": 1, "size": 20 }
```

### 7. Get Meeting Detail

`GET /meetings/:id` — Auth required.
```json
{
  "id": "674a1b2c3d4e5f6789abcde",
  "fathomMeetingId": "123456789",
  "title": "Q4 Planning",
  "meetingPlatform": "google_meet",
  "meetingUrl": "https://fathom.video/...",
  "scheduledStart": "2026-01-15T14:00:00Z",
  "actualStart": "2026-01-15T14:01:00Z",
  "actualEnd": "2026-01-15T14:45:00Z",
  "durationSeconds": 2700,
  "participants": [{ "name": "Alice", "email": "alice@example.com", "role": "" }],
  "transcript": {
    "sourceUserEmail": "alice@example.com",
    "recordingStartedAt": "2026-01-15T14:01:00Z",
    "content": "Full transcript text..."
  },
  "summary": {
    "sourceUserEmail": "alice@example.com",
    "content": "## Summary\n...",
    "keyPoints": ["Point 1", "Point 2"],
    "actionItems": ["Follow up with Bob"]
  },
  "importedBy": [
    {
      "email": "alice@example.com",
      "fathomRecordingId": "123456789",
      "recordingStartedAt": "2026-01-15T14:01:00Z",
      "transcriptLength": 12000,
      "importedAt": "2026-01-15T16:00:00Z"
    }
  ],
  "orgId": "default-org",
  "status": "imported",
  "createdAt": "2026-01-15T16:00:00Z",
  "updatedAt": "2026-01-15T16:00:00Z"
}
```

---

## Pages & UX Design

### Layout Shell

Every page (except Connect) shares a layout:

```
┌──────────────────────────────────────────────────────┐
│  ◉ recap          [Search ⌘K]        Alice ▾  │
├──────────────────────────────────────────────────────┤
│                                                      │
│  [Page content]                                      │
│                                                      │
└──────────────────────────────────────────────────────┘
```

- **Top bar:** Fixed, `bg-base`, 56px height, bottom border `border-border-subtle`
- **Logo:** "recap" in Geist, 18px, font-weight 700, letter-spacing -0.03em. Just text, no icon. The word itself is the brand.
- **Command palette trigger:** `⌘K` opens a search overlay (nice-to-have, v2 feature)
- **User pill:** avatar circle (initials) + name, dropdown with "Disconnect"
- **Content area:** max-width 1200px, centered, horizontal padding `var(--space-page-x)`

### Navigation

Use **inline tabs** within pages, not a sidebar. This is a focused tool with 3 main views — a sidebar is overkill.

Top bar has subtle nav links (left side, after logo):
```
recap    Recordings    Meetings
```
Active state: `text-text-primary font-medium`, inactive: `text-text-tertiary hover:text-text-secondary`. Underline indicator: 2px, accent color, bottom of tab, animated with `layoutId` in Framer Motion.

---

### Page 1: Connect Fathom (`/`)

**Design:** Full-screen centered. Dark background. Single card. Nothing else.

```
┌────────────────────────────────────────┐
│                                        │
│          ◉ recap                       │
│                                        │
│     Connect your Fathom account        │
│                                        │
│  Your API key is used only for this    │
│  session and is never stored.          │
│                                        │
│  ┌──────────────────────────────────┐  │
│  │ ●●●●●●●●●●●●●●●●●●       👁    │  │
│  └──────────────────────────────────┘  │
│                                        │
│  ┌──────────────────────────────────┐  │
│  │           Connect →              │  │
│  └──────────────────────────────────┘  │
│                                        │
│  Where do I find my API key? ↗         │
│                                        │
└────────────────────────────────────────┘
```

- Card: `bg-surface`, `rounded-2xl`, max-width 420px, padding 40px
- Logo: centered, `text-display`, margin-bottom 32px
- Heading: `text-heading`, centered
- Subtext: `text-body text-text-tertiary`, centered, max-width 300px
- Input: password type, show/hide toggle icon inside (eye/eye-off), full-width
- Button: primary, full-width, `h-11`, shows spinner on loading
- Help link: `text-caption`, `text-accent`, below button
- Error: inline below input, `text-sm text-error`, appears with fade-in animation
- On success: card does a subtle scale-down + fade-out, then redirect

**Keyboard:** Enter key submits. Auto-focus input on mount.

---

### Page 2: Review Recordings (`/recordings`)

**Design:** The workhorse page. Dense but readable table with smart grouping.

```
┌──────────────────────────────────────────────────────────────┐
│  recap    Recordings    Meetings              Alice ▾        │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│  Import recordings                                           │
│  Select meetings to import into your org's knowledge base.   │
│                                                              │
│  ┌──────────┐ ┌──────────┐ ┌────────────┐                   │
│  │ All dates │ │ All teams│ │ Search...  │                   │
│                                                              │
│  ── Q4 Planning (2 recordings) ─────────────────────         │
│  ☑  Q4 Planning        Jan 15  45m  5 👤  Alice       New   │
│  ☑  Q4 Planning        Jan 15  44m  5 👤  Bob         New   │
│                                                              │
│  ── Sprint Retro (1 recording) ─────────────────────         │
│  ☐  Sprint Retro       Jan 13  30m  8 👤  Carol       New   │
│                                                              │
│  ── 1:1 with dentist (1 recording) ────────────────          │
│  ▨  1:1 with dentist   Jan 14  15m  2 👤  Alice    Imported │
│                                                              │
│  ┌────── Load more ──────┐                                   │
│                                                              │
├──────────────────────────────────────────────────────────────┤
│  ░░░░░░░░░░░░░░░░░░░  Import 2 recordings  →  ░░░░░░░░░░░░ │
└──────────────────────────────────────────────────────────────┘
```

**Group headers:**
- `text-caption text-text-tertiary uppercase tracking-wider`
- Group title + recording count
- Thin separator line

**Recording rows:**
- Checkbox (custom styled: `bg-surface-raised border-border-default rounded-[4px]`, checked: `bg-accent`)
- Title: `text-subheading text-text-primary`, truncate if long
- Date: `text-caption`, relative (e.g., "Jan 15" or "Yesterday")
- Duration: `text-caption`, formatted (e.g., "45m")
- Participant count: small icon + number
- Recorded by: `text-caption text-text-secondary`
- Status badge: "New" (default), "Imported" (green badge, row opacity 50%, checkbox disabled)

**Sticky bottom bar:**
- Only appears when ≥1 recording selected (slide up animation)
- `bg-surface border-t border-border-subtle`
- Left: "X recordings selected" + "Deselect all" ghost button
- Right: Primary button "Import X recordings →"
- `backdrop-blur-lg` for frosted glass effect behind

**Select all per group:** Clicking group header checkbox selects/deselects all non-imported recordings in that group.

**Pagination:** "Load more" button (not page numbers). On click, fetch next cursor, append to list.

**Empty state:** If no recordings: centered icon (Video icon, faded), "No recordings found", "Your Fathom recordings will appear here."

---

### Page 3: Import Progress (`/import/:jobId`)

**Design:** Minimal. Focused on status. Calm.

```
┌──────────────────────────────────────────────────────┐
│                                                      │
│              Importing recordings                    │
│                                                      │
│  ┌──────────────────────────────────────────────┐    │
│  │ ████████████████████░░░░░░░░░░  3 / 5        │    │
│  └──────────────────────────────────────────────┘    │
│                                                      │
│  ✅ Q4 Planning (Alice)                Imported      │
│  ✅ Q4 Planning (Bob)                  Merged        │
│  🔄 Sprint Retro                       Processing... │
│  ⏳ Design Review                      Pending       │
│  ⏳ Standup                            Pending       │
│                                                      │
│              View meeting library →                  │
│                                                      │
└──────────────────────────────────────────────────────┘
```

- **Progress bar:** Custom, not native. Thin (4px), rounded-full, `bg-surface-raised` track, `bg-accent` fill with CSS transition on width.
- **Status text:** "3 of 5 recordings processed" in `text-body text-text-secondary`
- **Recording list:** Each row shows title, recorded-by, and status
  - Pending: `text-text-disabled`, hourglass icon
  - Processing: `text-text-secondary`, spinner icon (animated rotate)
  - Imported: `text-success`, check icon
  - Merged: `text-accent`, merge icon (git-merge from Lucide)
  - Failed: `text-error`, x-circle icon, hover shows error message in tooltip
- **Completion:** Progress bar turns green. "View meeting library →" button fades in.
- **Poll:** Every 2s. Stop on `completed` or `failed`.

---

### Page 4: Meeting Library (`/meetings`)

**Design:** Card grid. Scannable. Search-first.

```
┌──────────────────────────────────────────────────────────────┐
│  recap    Recordings    Meetings              Alice ▾        │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│  Meetings                                                    │
│                                                              │
│  ┌──────────────────────────────────────────────────┐        │
│  │ 🔍 Search meetings...                            │        │
│  └──────────────────────────────────────────────────┘        │
│                                                              │
│  ┌─────────────────┐  ┌─────────────────┐  ┌──────────────┐ │
│  │ Q4 Planning     │  │ Sprint Retro    │  │ Design Review│ │
│  │                 │  │                 │  │              │ │
│  │ Jan 15 · 45m    │  │ Jan 13 · 30m    │  │ Jan 12 · 1h │ │
│  │ 👤 Alice +4     │  │ 👤 Carol +7     │  │ 👤 Dave +3  │ │
│  │                 │  │                 │  │              │ │
│  │ Discussed Q4    │  │ Team reflected  │  │ Reviewed new │ │
│  │ targets and...  │  │ on sprint...    │  │ dashboard... │ │
│  └─────────────────┘  └─────────────────┘  └──────────────┘ │
│                                                              │
│  ┌─────────────────┐  ┌─────────────────┐                   │
│  │ Standup         │  │ Client Sync     │                   │
│  │ ...             │  │ ...             │                   │
│  └─────────────────┘  └─────────────────┘                   │
│                                                              │
│                    1  2  3  →                                │
└──────────────────────────────────────────────────────────────┘
```

**Search:**
- Full-width input at top, search icon inside
- Debounced (300ms) — update URL query param `search=`, re-fetch
- Empty results: "No meetings match your search"

**Meeting cards:**
- 3-column grid on desktop, 2 on tablet, 1 on mobile
- `bg-surface rounded-xl p-5 hover:bg-surface-raised transition-colors cursor-pointer`
- Title: `text-subheading`, 1 line, truncate
- Meta row: date · duration, `text-caption text-text-tertiary`
- Participants: first name + "+N" badge, `text-caption`
- Summary preview: 2 lines, `text-body text-text-secondary`, clamped with `line-clamp-2`
- On click: navigate to `/meetings/:id`
- On hover: entire card shifts up 1px (`transform: translateY(-1px)`) — very subtle lift

**Pagination:**
- Page numbers at bottom center
- Current page: `bg-accent text-white rounded-md`
- Other pages: `text-text-secondary hover:text-text-primary`

---

### Page 5: Meeting Detail (`/meetings/:id`)

**Design:** Long-form reading layout. Think a well-typeset document.

```
┌────────────────────────────────────────────────────────────┐
│  ← Back to meetings                                       │
│                                                            │
│  Q4 Planning                                               │
│  January 15, 2026 · 2:00 PM – 2:45 PM · 45 minutes       │
│                                                            │
│  ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐            │
│  │ Alice│ │ Bob  │ │Carol │ │ Dave │ │ Eve  │            │
│  └──────┘ └──────┘ └──────┘ └──────┘ └──────┘            │
│                                                            │
│  ── Summary ──────────────────────────────────────         │
│                                                            │
│  The team discussed Q4 revenue targets...                  │
│                                                            │
│  Key points                                                │
│  • Agreed on 15% growth target                             │
│  • Need to hire 2 more engineers                           │
│                                                            │
│  Action items                                              │
│  ☐ Alice: Draft Q4 roadmap by Friday                       │
│  ☐ Bob: Schedule customer interviews                       │
│                                                            │
│  ── Transcript ───────────────────────────────────         │
│                                                            │
│  [Full transcript text, well-formatted with                │
│   generous line-height and readable width]                 │
│                                                            │
│  ── Imported by ──────────────────────────────────         │
│  Alice (best transcript) · Bob · imported Jan 15           │
└────────────────────────────────────────────────────────────┘
```

**Layout:**
- Max-width: 720px (reading-optimized, like a blog post)
- Centered on page with generous padding

**Header:**
- Back link: ghost button, `← Back to meetings`, top-left
- Title: `text-display`
- Date/time: `text-body text-text-secondary`
- Participant chips: horizontal row, wrapping. Each chip: `bg-surface-raised rounded-full px-3 py-1 text-caption`. Show initials circle + name. Tooltip on hover shows email.

**Summary section:**
- Section label: `text-caption text-text-tertiary uppercase tracking-wider` with thin line
- Content: render `summary.content` as markdown with `react-markdown`
- Key points: rendered as a clean list, `text-body`
- Action items: rendered as checkbox list (read-only checkboxes)

**Transcript section:**
- Section label same style as summary
- Content: `text-body text-text-secondary`, `leading-relaxed` (1.75 line-height)
- `max-width: 65ch` for optimal reading width
- Optional: "Ctrl+F to search" hint in caption text

**Imported by footer:**
- `text-caption text-text-tertiary`
- Show who imported, who provided best transcript, timestamp

---

## Micro-interactions & Polish Details

These separate "good" from "great":

1. **Connect page input focus:** When page loads, input auto-focuses with a 200ms delay (feels intentional, not jarring)
2. **Checkbox interactions:** On check, a subtle scale animation (1.0 → 0.9 → 1.0, 150ms). Check icon draws in with SVG path animation.
3. **Toast notifications:** Slide in from top-right, 4s auto-dismiss, dark background (`bg-zinc-800`), thin left accent bar (colored by type)
4. **Navigation transitions:** When switching between Recordings ↔ Meetings tabs, content fades out (100ms) then fades in (200ms). No jarring jumps.
5. **Skeleton screens:** Every page shows content-shaped skeletons within 50ms. Never a blank white/dark screen.
6. **Progress bar animation:** Smooth CSS transition on width, not stepped. When complete, the bar briefly glows (box-shadow pulse).
7. **Selected count in bottom bar:** Number animates (count up/down) when selections change.
8. **Keyboard navigation:** Tab through recordings, Space to toggle checkbox, Enter to submit import.
9. **Tooltip delays:** 500ms delay before showing (avoids flicker on casual hover). Show immediately if another tooltip was just visible.
10. **Error states:** Input borders turn red with a subtle shake animation (translateX -4px → 4px → 0, 300ms).

---

## Project Structure

```
src/
├── main.tsx
├── App.tsx
├── api/
│   ├── client.ts              // Axios instance, interceptors, ApiError type
│   ├── fathom.ts
│   ├── imports.ts
│   └── meetings.ts
├── stores/
│   └── authStore.ts           // Zustand: token, user, connect/disconnect
├── pages/
│   ├── ConnectPage.tsx
│   ├── RecordingsPage.tsx
│   ├── ImportProgressPage.tsx
│   ├── MeetingsPage.tsx
│   └── MeetingDetailPage.tsx
├── components/
│   ├── layout/
│   │   ├── AppLayout.tsx      // Shell with topbar, nav, content area
│   │   ├── TopBar.tsx
│   │   └── ProtectedRoute.tsx
│   ├── recordings/
│   │   ├── RecordingGroup.tsx
│   │   ├── RecordingRow.tsx
│   │   └── SelectionBar.tsx   // Sticky bottom bar
│   ├── import/
│   │   ├── ProgressBar.tsx
│   │   └── ImportItemStatus.tsx
│   ├── meetings/
│   │   ├── MeetingCard.tsx
│   │   ├── MeetingGrid.tsx
│   │   ├── TranscriptViewer.tsx
│   │   ├── SummarySection.tsx
│   │   └── ParticipantChips.tsx
│   └── ui/                    // shadcn/ui components
├── hooks/
│   ├── usePolling.ts
│   ├── usePagination.ts
│   └── useDebounce.ts
├── types/
│   ├── api.ts
│   ├── fathom.ts
│   ├── meeting.ts
│   └── import.ts
├── lib/
│   ├── utils.ts               // cn() helper
│   └── format.ts              // date, duration formatters
└── styles/
    └── globals.css            // CSS variables, font imports, base styles
```

---

## Key Implementation Notes

1. **Backend URL:** Use only `VITE_API_BASE_URL`. Switching env = changing this value.
2. **No persistent credentials.** JWT in Zustand (in-memory). Refresh = re-authenticate.
3. **Recording IDs:** `recordingId` is number from API → send as `String()` in import request.
4. **List responses:** `items` is always an array (never null). Use `page`/`size`/`total` for meetings; `cursor`/`nextCursor` for recordings.
5. **Font loading:** Load Geist from CDN or self-host. Add `font-display: swap` to avoid FOIT. Include Geist Mono for code/technical values.
6. **Protected routes:** Wrap all routes except `/` in `ProtectedRoute`. Redirect to `/` if no token.
7. **Responsive breakpoints:** Desktop (≥1024px): 3-col grid, full table. Tablet (≥768px): 2-col grid, compact table. Mobile (<768px): 1-col, cards replace table rows.
8. **Focus management:** After import completes, auto-focus the "View meeting library" button. After connect, focus is on first interactive element on recordings page.

---

## Environment Variables

```env
VITE_API_BASE_URL=http://localhost:8080/api/v1
```

---

## Build & Run

```bash
npm create vite@latest recap -- --template react-ts
cd recap
npm install
npx shadcn-ui@latest init
npm install zustand axios lucide-react sonner framer-motion date-fns react-markdown
# Create .env.development with VITE_API_BASE_URL=http://localhost:8080/api/v1
npm run dev
```
