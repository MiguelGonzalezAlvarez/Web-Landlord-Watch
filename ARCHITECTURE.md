# Architecture Documentation

## Overview

Landlord Watch is a Next.js 16 web application that visualizes real estate investment fund activity in Spain and Portugal. The application follows the Next.js App Router architecture with server-side rendering, API routes, and middleware for authentication.

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Client (Browser)                          │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐  │
│  │   React     │  │  MapLibre   │  │  Recharts (Analytics)   │  │
│  │  Components │  │  GL JS      │  │                         │  │
│  └─────────────┘  └─────────────┘  └─────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Next.js Application Server                    │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐  │
│  │   Pages      │  │  API Routes │  │      Middleware         │  │
│  │  (App Router)│  │  (REST)     │  │  (Auth + CORS + Headers)│  │
│  └─────────────┘  └─────────────┘  └─────────────────────────┘  │
│  ┌─────────────────────────────────────────────────────────────┐  │
│  │                   NextAuth.js v5                           │  │
│  │              (Session + Credentials)                        │  │
│  └─────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                    External Services                             │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐  │
│  │ PostgreSQL  │  │  Map Tiles  │  │   Catastro API         │  │
│  │  (Prisma)   │  │  (CartoDB)  │  │   (Cadastral Data)     │  │
│  └─────────────┘  └─────────────┘  └─────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

## Directory Structure

```
src/
├── app/                    # Next.js App Router
│   ├── page.tsx           # Home page with map
│   ├── layout.tsx         # Root layout
│   ├── globals.css        # Global styles
│   ├── api/               # API routes
│   │   ├── auth/         # NextAuth endpoints
│   │   ├── properties/   # Property CRUD
│   │   ├── reports/      # Report management
│   │   ├── analysis/     # Analytics endpoints
│   │   ├── catastro/     # Cadastral data import
│   │   └── validate/     # Property validation
│   ├── auth/              # Auth pages (login/register)
│   ├── admin/             # Admin dashboard
│   ├── profile/           # User profile
│   └── favorites/         # Saved zones
├── components/             # React components
│   ├── map/              # Map components
│   │   └── property-map.tsx
│   ├── notifications/     # Toast notifications
│   └── ui/               # shadcn/ui components
├── hooks/                 # Custom React hooks
│   ├── useProperties.ts
│   ├── useNotificationPreferences.ts
│   └── useViewportProperties.ts
├── lib/                   # Utilities
│   ├── prisma.ts         # Database client
│   ├── api-auth.ts       # Auth helpers
│   └── validations.ts    # Zod schemas
├── auth/                  # NextAuth config
│   └── auth.ts
└── middleware.ts          # Security middleware
```

## Authentication Flow

```
┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐
│  Client  │────▶│ Middleware│────▶│ API Route│────▶│ Prisma   │
│          │     │  (Cookie) │     │ (Auth)   │     │  (User)  │
└──────────┘     └──────────┘     └──────────┘     └──────────┘
     │                                     │
     │         ┌──────────┐                │
     │◀────────│   JWT    │◀───────────────┘
     │         │  Session  │
     │         └──────────┘
```

1. User submits credentials to `/api/auth/callback/credentials`
2. NextAuth validates and creates JWT session
3. Session cookie set with `authjs.session-token`
4. Middleware checks cookie on protected routes
5. API routes use `requireAuth()` or `requireAdmin()` helpers

## API Design

### RESTful Endpoints

| Resource | Methods | Description |
|----------|---------|-------------|
| `/api/properties` | GET | List properties with filters |
| `/api/reports` | GET, POST, PATCH | Manage user reports |
| `/api/analysis/funds` | GET | Fund activity analytics |
| `/api/catastro/import` | POST | Import cadastral data (admin) |
| `/api/validate/properties` | POST | Validate/deduplicate properties |
| `/api/auth/[...nextauth]` | * | NextAuth handlers |

### Request/Response Pattern

```typescript
// Success response
{ success: true, data: T }

// Error response
{ error: string, message: string, details?: unknown }
```

## Data Model

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│    User     │────▶│   Report    │     │   Property  │
│─────────────│     │─────────────│     │─────────────│
│ id          │     │ id          │     │ id          │
│ email       │     │ userId (FK) │     │ address     │
│ role        │     │ address     │     │ coordinates │
│ savedZones  │     │ status      │     │ ownership   │
└─────────────┘     └─────────────┘     │ fundName    │
                                         └─────────────┘
                                               │
                                               ▼
                                         ┌─────────────┐
                                         │    Zone     │
                                         │─────────────│
                                         │ id          │
                                         │ geoJson     │
                                         │ properties  │
                                         └─────────────┘
```

## Security Layers

### 1. Middleware (Edge)
- Cookie-based session validation
- Protected route redirection
- CORS origin validation
- Security headers

### 2. API Routes
- `requireAuth()` - Validates session
- `requireAdmin()` - Validates admin role
- Input validation with Zod
- Rate limiting (configurable)

### 3. Database
- Prisma ORM with parameterized queries
- Connection pooling
- Environment-based secrets

## State Management

```
┌─────────────────────────────────────────────────────────────┐
│                    React Component Tree                       │
├─────────────────────────────────────────────────────────────┤
│  useSession()              │  useState/useEffect           │
│  (NextAuth context)        │  (Local component state)     │
├─────────────────────────────┼───────────────────────────────┤
│  User session              │  Form inputs                  │
│  Authentication status      │  Loading states               │
│  User role                 │  UI toggles                   │
├─────────────────────────────┴───────────────────────────────┤
│                    Custom Hooks                              │
├─────────────────────────────────────────────────────────────┤
│  useProperties()     │  useNotificationPreferences()        │
│  useViewportProperties()                                    │
└─────────────────────────────────────────────────────────────┘
```

## External Integrations

### Map Tiles (CartoDB)
- URL: `https://{a-c}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png`
- Free tier, no API key required
- Configurable via `NEXT_PUBLIC_MAP_TILES_URL`

### Cadastral Data (Catastro)
- Spanish land registry API
- Used for importing property data
- Endpoint: `https://www.sedecatastro.gob.es/`

### INE (Instituto Nacional de Estadística)
- Spanish statistical agency
- Used for demographic data
- Endpoint: `https://servicios.ine.es/ws/`

## Performance Considerations

1. **Server Components**: Default in App Router for reduced JS bundle
2. **Streaming**: Suspense boundaries for progressive loading
3. **Static Generation**: Home page pre-rendered where possible
4. **Map Optimization**: Tile-based loading, viewport queries
5. **Connection Pooling**: Pg pool with max 5 connections

## Environment Configuration

```env
# Database
DATABASE_URL=postgresql://...

# Auth
AUTH_SECRET=...
AUTH_URL=http://localhost:3000

# Security
ALLOWED_ORIGINS=http://localhost:3000

# External Services
NEXT_PUBLIC_MAP_TILES_URL=https://...
```

## Testing Strategy

1. **Unit Tests**: Zod schemas, utility functions
2. **Integration Tests**: API routes with test database
3. **E2E Tests**: Playwright for critical user flows
4. **Visual Tests**: Map rendering, responsive layouts

## Deployment

### Vercel (Recommended)
- Automatic preview deployments
- Environment variables in dashboard
- Edge middleware support

### Docker
```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
CMD ["npm", "start"]
```

## Monitoring

- Build checks: ESLint, TypeScript, Tests
- CI/CD: GitHub Actions
- Reports: Playwright HTML reports
