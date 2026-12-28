# Day 1 bootstrap

## Planned monorepo

```text
frontend/                 Next.js application
  app/                    Home, sandbox, agent, inventory, payroll routes
  components/             Shared interface components
  lib/                    API client and formatting
backend/
  requirements.txt
  app/                    Future FastAPI application and domain tools
data/
  schema.sql
  fixtures/               Future synthetic cafe data
docs/
  bootstrap.md
  design-prompts.md
tests/                    Future integration and domain tests
.env.example
.gitignore
```

The frontend and backend application directories are planned for the next build step. This pack contains the schema, dependency list, configuration template and design prompts.

## Database

Create a free Supabase or Neon project and run data/schema.sql in its SQL editor against a new database. PostgreSQL 13 or newer supplies gen_random_uuid(). The schema is intended for a fresh database. It has not been executed against a hosted database here.

For a manual backup, install PostgreSQL client tools and set DATABASE_URL to the connection string in your local environment, then run

```powershell
pg_dump --format=custom --file=kadaios-backup.dump "$env:DATABASE_URL"
```

Keep backups private. Deleting a shop cascades to its dependent rows, including audit history. Export test evidence before resetting. Production retention requirements need a separate decision.

## Provider setup

Copy .env.example to .env locally and fill only providers used for the current phase. Keep credentials out of source control. No paid activation is needed for this bootstrap.

* Supabase or Neon provides the PostgreSQL connection string in the project connection panel. Use the provider's displayed connection string.
* Google AI Studio provides a Gemini API key in its API keys page. Select a model actually listed for your project and confirm its current free quota.
* Sarvam AI provides a key in its dashboard. Check current credits and supported speech, OCR models and language speakers before choosing IDs.
* Groq Console provides an API key and available model IDs in its model catalog.
* Meta developers provides WhatsApp test credentials and phone number ID in the WhatsApp API setup screen. Test recipient verification and token lifetime depend on the app setup.
* Resend and Brevo provide API keys in their respective dashboards. Delivery may require domain verification.
* PostHog provides a project key and ingestion host in project settings.
* Leaflet is a frontend library. OpenStreetMap supplies map attribution and tiles subject to its usage policies. Nominatim does not require an API key. Configure a descriptive user agent with contact details.

Free quotas and credits can change. No provider credentials or billing accounts were created by this bootstrap. Keep all demo records synthetic. Verify current pricing and data handling terms before using real shop data.

## Checkpoint

After the database is initialized and keys are available locally, continue with synthetic cafe seed data, blank-shop forms and a CSV generator, followed by deterministic calculations and tests. Never paste API keys into chat.
