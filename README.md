# Cockpit Dashboard

Administration Dashboard für [grounds.gg](https://grounds.gg).

## Übersicht

Cockpit ist ein modernes Web-Dashboard zur Administration von grounds.gg, gebaut mit Next.js 16, TypeScript und Tailwind CSS.

## Tech Stack

- **Framework**: Next.js 16.0.1
- **Language**: TypeScript 5.9.3
- **Styling**: Tailwind CSS 4.1.16
- **UI Components**: shadcn/ui (mit class-variance-authority, clsx, tailwind-merge)
- **Icons**: lucide-react
- **Package Manager**: pnpm 10.20.0

## Voraussetzungen

- Node.js 24.10.0 oder höher
- pnpm 10.20.0

## Installation

```bash
# Dependencies installieren
pnpm install
```

## Entwicklung

```bash
# Development Server starten
pnpm dev
```

Die Anwendung ist dann unter [http://localhost:3000](http://localhost:3000) erreichbar.

## Verfügbare Scripts

- `pnpm dev` - Startet den Development Server
- `pnpm build` - Erstellt eine Production Build
- `pnpm start` - Startet den Production Server
- `pnpm lint` - Führt ESLint aus
- `pnpm type-check` - Führt TypeScript Type Checking aus
- `pnpm format` - Formatiert Code mit Prettier
- `pnpm format:check` - Prüft Code-Formatierung ohne Änderungen

## Code Quality

Das Projekt verwendet mehrere Tools zur Sicherstellung der Code-Qualität:

- **ESLint** - Linting mit Next.js Config
- **Prettier** - Code Formatierung
- **TypeScript** - Type Safety
- **Husky** - Git Hooks
- **lint-staged** - Pre-commit Checks
- **Commitlint** - Commit Message Validation

## CI/CD

Die CI Pipeline führt automatisch folgende Checks aus:

- Linting (ESLint)
- Format Check (Prettier)
- Type Check (TypeScript)

## Docker

Das Projekt kann mit Docker gebaut und ausgeführt werden:

```bash
# Build
docker build -t cockpit .

# Run
docker run -p 3000:3000 cockpit
```

Das Dockerfile verwendet Multi-stage Builds für optimierte Image-Größe und Production-ready Deployment.

## Konfiguration

### Umgebungsvariablen

#### Authentication (BetterAuth)

- `BETTER_AUTH_URL` - Base URL für Better Auth (optional, falls anders als NEXT_PUBLIC_BETTER_AUTH_URL)
- `NEXT_PUBLIC_BETTER_AUTH_URL` - Public Base URL für Better Auth
- `BETTER_AUTH_SECRET` - Secret für Better Auth Session Encryption
- `DATABASE_URL` - PostgreSQL Connection String

#### Email/Password Authentication

- Keine zusätzlichen Variablen erforderlich (standardmäßig aktiviert)

#### Google OAuth

- `GOOGLE_CLIENT_ID` - Google OAuth Client ID
- `GOOGLE_CLIENT_SECRET` - Google OAuth Client Secret

#### OIDC Authentication

Die OIDC-Authentifizierung wird über die Generic OAuth Plugin von BetterAuth bereitgestellt. Folgende Umgebungsvariablen sind erforderlich:

**Erforderlich:**

- `OIDC_PROVIDER_ID` - Eindeutige Provider-ID für den OIDC-Provider (z.B. "trusted-oidc")
- `NEXT_PUBLIC_OIDC_PROVIDER_ID` - Gleiche Provider-ID, muss auch als Public Variable gesetzt sein (für Client-Side)
- `OIDC_CLIENT_ID` - OAuth Client ID vom OIDC-Provider
- `OIDC_CLIENT_SECRET` - OAuth Client Secret vom OIDC-Provider
- `OIDC_DISCOVERY_URL` - OIDC Discovery Endpoint URL (z.B. "https://auth.example.com/.well-known/openid-configuration")

**Optional:**

- `OIDC_SCOPES` - Komma-separierte Liste von Scopes (Standard: "openid,profile,email")
- `OIDC_ROLES_CLAIM` - Claim-Pfad im Token, der die Rollen enthält (Standard: "roles")
  - Unterstützt verschachtelte Pfade mit Punktnotation (z.B. "realm_access.roles")
- `OIDC_ROLE_MAPPING` - JSON-Objekt zum Mapping von OIDC-Rollen zu Cockpit-Rollen
  - Beispiel: `{"Admin":"admin","User":"user","PowerUser":"admin"}`

**Rollen-Mapping:**

- Die Rollen werden aus dem OIDC-Token extrahiert und auf Cockpit-Rollen gemappt
- Unterstützte Cockpit-Rollen: "admin" und "user"
- Wenn keine gültige Rolle gefunden wird, wird standardmäßig "user" verwendet
- Wenn mehrere Rollen vorhanden sind, wird "admin" priorisiert, falls vorhanden

## Projektstruktur

```
cockpit/
├── app/              # Next.js App Router
├── lib/              # Utilities und Helpers
├── public/           # Statische Assets
├── .github/          # GitHub Workflows
├── .husky/           # Git Hooks
└── components.json   # shadcn/ui Konfiguration
```

## License

Private Projekt - grounds.gg
