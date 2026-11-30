# App template

Runable copies this Bun and Turborepo project into each new sandbox.

The root package commands are the external contract:

- `bun run dev` starts the web app.
- `bun run dev:desktop` and `bun run dev:mobile` start platform clients.
- `bun run build` builds every package.
- `bun run start` starts or restarts the production server.
- `bun run stop` stops the production server.
- `bun run lint` and `bun run typecheck` validate the project.
- The `db:generate`, `db:migrate`, and `db:push` commands manage the database.

Deployment tools depend on these command names. Their implementations may change, but the names must remain stable.

The web package owns the API, database, and shared web interface. The mobile package is an Expo client. The desktop package is an Electron shell around the web app. Services use the fixed ports defined in `__ports.cjs`, and the web health endpoint is `/api/health`.

Secrets belong in the root `.env` file. Browser values must use the `VITE_` prefix. Commands prefixed with `internal:` are for template maintenance.

## Wear the Rule: spuštění obchodu

- Katalog a ceny v CZK: `packages/web/src/shared/catalog.ts`; referenční fotografie, varianty a tabulky rozměrů: `packages/web/src/shared/variants.ts`. Data NOFLTRS jsou statická ukázka, nikoli propojení skladu ani dodavatele. Hlavní kampaň je původní ilustrace vytvořená pro náhled. Před prodejem nahraďte cizí produktové snímky vlastními nebo licencovanými a potvrďte sortiment, zásoby, velikosti, ceny a vyřízení objednávek.
- Veřejné stránky uvádějí kontakt provozovatele JTSP s.r.o.; před spuštěním ještě potvrďte dopravce, obvyklý termín doručení a místo příjmu vratek a doplňte obchodní podmínky a informace o zpracování osobních údajů. Firemní sídlo není potvrzená adresa pro vratky.
- Stripe Checkout shromažďuje kontakt a českou doručovací adresu; zákaznická data jsou dostupná v účtu Stripe. Databáze ukládá číslo a obsah objednávky, celkovou cenu a potvrzený stav platby; ID relace `stripe_session` propojí objednávku se Stripe. Není zde správa skladu, automatická expedice ani vlastní administrace objednávek.
- U Stripe vytvořte webhook na `https://<domena>/api/webhooks/stripe` pro `checkout.session.completed` a `checkout.session.async_payment_succeeded`; odpovídající podpis nastavte jako `STRIPE_WEBHOOK_SECRET`. `WEBSITE_URL` musí být veřejný HTTPS původ obchodu. Ověřte celý tok v testovacím režimu včetně webhooku a až pak použijte živý `STRIPE_SECRET_KEY`, živý podpis ve formátu `whsec_…` a `SHOP_LIVE_ENABLED=true`. `SHOP_FULFILLMENT_CONFIRMED=true` nastavte až po potvrzení provozní připravenosti podle bodů výše. Bez obou přepínačů a odpovídajících Stripe údajů se živé platby nevytvářejí.
