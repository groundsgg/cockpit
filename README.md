# Cockpit Dashboard

Administration Dashboard für [grounds.gg](https://grounds.gg).

## Übersicht

Cockpit ist ein modernes Web-Dashboard zur Administration von grounds.gg, gebaut mit Next.js 16, TypeScript und Tailwind CSS.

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
