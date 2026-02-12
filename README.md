# recap

React frontend for the recap internal consulting org tool: connect Fathom, review recordings, import into the org knowledge base, and browse meetings with transcripts and summaries.

## Stack

- React 18 + TypeScript, Vite
- React Router v6, Zustand, Axios
- Tailwind CSS, shadcn-style components (Radix), Lucide, Sonner, Framer Motion, date-fns, react-markdown

## Setup

### Local Development

```bash
make install
make env
# Edit .env.development: set VITE_API_BASE_URL (e.g. http://localhost:8080/api/v1)
make dev
```

Or with npm: `npm install`, `cp env.example .env.development`, `npm run dev`.

The app will be available at: **http://localhost:5173**

### Docker

#### Build and Run

```bash
# Build Docker image
make docker-build

# Run container
make docker-run
```

Or use docker-compose:

```bash
# Set API URL (optional, defaults to http://localhost:8080/api/v1)
export VITE_API_BASE_URL=http://your-api-url/api/v1

# Start container
make docker-up

# View logs
make docker-logs

# Stop container
make docker-down
```

**Access the application at: http://localhost:3000**

The Docker setup uses a multi-stage build with Nginx to serve the production build.

## Makefile

### Development
- `make install` — install dependencies
- `make env` — copy env.example to .env.development
- `make dev` — run dev server (http://localhost:5173)
- `make build` — production build
- `make lint` — run ESLint
- `make preview` — preview production build
- `make clean` — remove node_modules and dist

### Docker
- `make docker-build` — build Docker image
- `make docker-run` — run Docker container (http://localhost:3000)
- `make docker-up` — start with docker-compose (http://localhost:3000)
- `make docker-down` — stop docker-compose
- `make docker-logs` — view docker-compose logs

## Build

```bash
make build
```

## API layer

All HTTP calls live under `src/api/`:

- **`client.ts`** — Axios instance, base URL, request/response interceptors (auth header, error toasts, token expiry).
- **`constants.ts`** — Base URL and endpoint path strings (single place for URLs).
- **`endpoints/`** — One file per domain: `fathom.ts`, `imports.ts`, `meetings.ts`. Each exports plain async functions that use the shared client.
- **`index.ts`** — Re-exports client and all endpoint functions. Import from `@/api` (e.g. `import { listRecordings, getMeeting } from '@/api'`).

## Environment

- **VITE_API_BASE_URL** — API base URL including path (e.g. `http://localhost:8080/api/v1`).

## Routes

- `/` — Connect Fathom (API key)
- `/recordings` — Review and select recordings to import
- `/import/:jobId` — Import progress
- `/meetings` — Meeting library (search, grid)
- `/meetings/:id` — Meeting detail (summary, transcript, participants)
