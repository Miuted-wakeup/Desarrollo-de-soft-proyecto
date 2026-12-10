# Mapromet

Read docs/contracts/auth-gateway.md and docs/entrega-esteban.md before behavior changes. Preserve accepted ADR-001 through ADR-004; label new implementation decisions separately.

Keep Auth, Customers, Catalog, Orders and Requests data ownership separate. Never use client-supplied identity headers. Never commit .env or credentials. New behavior needs focused maintained tests in tests/. Run npm run generate, npm run build, npm run typecheck and npm test. Persistence changes also need TEST_DATABASE_URL tests against PostgreSQL.

Do not claim health-only services implement business operations. Preserve Gustavo's Customers branch. Do not push or create remote changes unless authenticated as Esteban4-CRo for Esteban's work. Do not auto-merge or close Jira tasks solely because files exist.
