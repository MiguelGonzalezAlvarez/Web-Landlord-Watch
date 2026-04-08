# Landlord Watch

A web application to visualize and track areas purchased by investment funds in Spain and Portugal. The platform enables users to monitor real estate market trends, report suspicious investment activity, and receive alerts about high-risk zones.

## Features

- **Interactive Map**: Visualize property ownership patterns across Spain and Portugal using MapLibre GL JS
- **Fund Activity Tracking**: Identify areas with high concentration of investment fund ownership
- **Market Analytics**: View statistics on average rents, purchase volumes, and pricing trends
- **User Reports**: Community-driven reporting of suspicious investment activity
- **Alert System**: Receive notifications when properties in your watchlist are affected
- **Multi-language**: Available in Spanish and Portuguese

## Tech Stack

| Category | Technology |
|----------|------------|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Database | PostgreSQL with Prisma ORM |
| Authentication | NextAuth.js v5 |
| Maps | MapLibre GL JS |
| Testing | Playwright |
| Charts | Recharts |
| Validation | Zod |

## Prerequisites

- Node.js 20+
- PostgreSQL 14+
- npm or pnpm

## Installation

1. Clone the repository:
```bash
git clone https://github.com/your-org/landlord-watch.git
cd landlord-watch
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

4. Configure your `.env` file with your database URL and secrets:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/landlord_watch"
AUTH_SECRET="your-secret-here-generate-with-openssl-rand-base64-32"
AUTH_URL="http://localhost:3000"
ALLOWED_ORIGINS="http://localhost:3000"
```

5. Generate Prisma client and set up the database:
```bash
npx prisma generate
npx prisma db push
```

6. Start the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run test` | Run Playwright tests |
| `npm run test:ui` | Run Playwright with UI |
| `npm run db:generate` | Generate Prisma client |
| `npm run db:push` | Push schema changes |
| `npm run db:studio` | Open Prisma Studio |
| `npm run db:migrate` | Run database migrations |

## Project Structure

```
landlord-watch/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── api/               # API routes
│   │   ├── auth/              # Authentication pages
│   │   ├── admin/             # Admin dashboard
│   │   └── page.tsx           # Home page
│   ├── components/             # React components
│   │   ├── map/               # Map-related components
│   │   ├── notifications/     # Notification system
│   │   └── ui/                # UI components (shadcn/ui)
│   ├── hooks/                  # Custom React hooks
│   ├── lib/                    # Utilities and helpers
│   │   ├── prisma.ts          # Prisma client
│   │   ├── api-auth.ts        # Auth utilities
│   │   └── validations.ts     # Zod schemas
│   ├── auth/                   # NextAuth configuration
│   └── middleware.ts           # Security middleware
├── prisma/
│   └── schema.prisma          # Database schema
├── tests/                      # Playwright tests
│   ├── fixtures/              # Test utilities
│   └── pages/                 # Page Object Models
└── public/                     # Static assets
```

## API Routes

| Endpoint | Method | Description | Auth |
|----------|--------|-------------|------|
| `/api/properties` | GET | List properties | Required |
| `/api/reports` | GET, POST, PATCH | Manage reports | Required |
| `/api/analysis/funds` | GET | Fund analysis data | Required |
| `/api/catastro/import` | POST | Import cadastral data | Admin |
| `/api/validate/properties` | POST | Validate properties | Required |

## Data Model

### Core Entities

- **Property**: Real estate records with ownership information
- **Zone**: Geographic areas (municipalities, provinces)
- **Report**: User-submitted reports of suspicious activity
- **User**: Application users with roles (user, admin)
- **RentalHistory**: Historical rental price data

### Ownership Types

- `PRIVATE`: Individual ownership
- `FUND`: Investment fund ownership
- `UNKNOWN`: Undetermined ownership

### Countries

- `ES`: Spain
- `PT`: Portugal

## Authentication

The application uses NextAuth.js v5 with credentials provider:

- Users register with email and password
- Passwords are hashed with bcrypt
- Sessions are JWT-based
- Roles: `user` (default) and `admin`

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `DATABASE_URL` | PostgreSQL connection string | Yes |
| `AUTH_SECRET` | NextAuth secret for JWT signing | Yes |
| `AUTH_URL` | Application URL | Yes |
| `ALLOWED_ORIGINS` | CORS allowed origins (comma-separated) | Yes |
| `NEXT_PUBLIC_MAP_TILES_URL` | Map tile service URL | No |
| `REDIS_URL` | Redis connection for caching | No |

## Testing

Run tests with Playwright:

```bash
# Install browsers
npx playwright install

# Run all tests
npm test

# Run with UI
npm run test:ui

# Run headed
npm run test:headed
```

Tests are located in `tests/` with:
- `fixtures/` - Test utilities and helpers
- `pages/` - Page Object Models
- `*.spec.ts` - Test specifications

## Security

- API routes are protected with authentication
- CORS is configurable via environment
- Security headers are applied in middleware
- Input validation using Zod schemas
- Password hashing with bcrypt

## Contributing

1. Create a feature branch
2. Make your changes
3. Run tests and linting
4. Submit a pull request

## License

Private project - All rights reserved
