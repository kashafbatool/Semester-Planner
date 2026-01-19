# UniPlan - Semester Planner

## Overview

UniPlan is a full-stack student semester planning application that helps students organize their academic life. The app provides course management, class scheduling, assignment tracking, task management, and grade analytics - all in a clean, modern interface.

Key features:
- Course management with color coding and instructor details
- Weekly schedule visualization with time-based calendar view
- Assignment tracking with due dates, priorities, and status
- Personal task management with completion tracking
- Dashboard with quick stats and upcoming items
- Grade tracking (placeholder for future analytics)

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight client-side routing)
- **State Management**: TanStack React Query for server state, local state for UI
- **Styling**: Tailwind CSS with custom CSS variables for theming
- **UI Components**: shadcn/ui component library (Radix primitives)
- **Build Tool**: Vite with React plugin
- **Path Aliases**: `@/` maps to `client/src/`, `@shared/` maps to `shared/`

### Backend Architecture
- **Runtime**: Node.js with Express
- **Language**: TypeScript (ESM modules)
- **API Pattern**: RESTful JSON API under `/api/*` prefix
- **Validation**: Zod schemas shared between client and server
- **Authentication**: Replit Auth with OpenID Connect, session-based with Passport.js

### Data Storage
- **Database**: PostgreSQL via `node-postgres` (pg)
- **ORM**: Drizzle ORM with Drizzle-Zod for schema validation
- **Session Store**: PostgreSQL via `connect-pg-simple`
- **Schema Location**: `shared/schema.ts` contains all table definitions

### Project Structure
```
├── client/src/           # React frontend
│   ├── components/       # Reusable UI components
│   ├── hooks/            # Custom React hooks (data fetching)
│   ├── pages/            # Route page components
│   └── lib/              # Utilities and query client
├── server/               # Express backend
│   ├── routes.ts         # API route handlers
│   ├── storage.ts        # Database operations layer
│   └── replit_integrations/auth/  # Replit Auth setup
├── shared/               # Shared code
│   ├── schema.ts         # Drizzle database schema
│   └── routes.ts         # API contract definitions
```

### Key Design Decisions

1. **Shared API Contract**: The `shared/routes.ts` file defines the API contract with Zod schemas, ensuring type safety between frontend and backend.

2. **Storage Layer Abstraction**: Database operations are encapsulated in `server/storage.ts` with an interface, allowing for potential alternative implementations.

3. **User Scoping**: All data is scoped to authenticated users via `userId` fields. Routes check `req.user.claims.sub` for authorization.

4. **Drizzle Push for Migrations**: Uses `drizzle-kit push` for schema synchronization rather than migration files.

## External Dependencies

### Database
- **PostgreSQL**: Primary data store, connection via `DATABASE_URL` environment variable

### Authentication
- **Replit Auth**: OpenID Connect provider at `https://replit.com/oidc`
- **Required Env Vars**: `SESSION_SECRET`, `REPL_ID`, `ISSUER_URL`

### Key NPM Packages
- `drizzle-orm` / `drizzle-kit`: Database ORM and tooling
- `@tanstack/react-query`: Async state management
- `express-session` / `passport`: Session and auth middleware
- `zod`: Runtime type validation
- `date-fns`: Date manipulation
- `lucide-react`: Icon library
- Radix UI primitives: Accessible component foundations