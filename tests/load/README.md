# Affinote local load tests

Run from the repo root with Node, Docker on Linux, and a built copy of the site (`npm run build`). The runner reads the generated landing HTML at `.next/server/app/index.html`. It uses PostgreSQL 16 Alpine and Grafana k6 1.3.0 containers. The first run may download these images. No provider keys are required.

```sh
npm run test:load -- smoke
npm run test:load -- reel
npm run test:load -- buyers
npm run test:load -- burst
npm run test:load -- recovery
npm run test:load -- sustained
```

| Profile | Journeys | Arrival window | k6 virtual users |
| --- | ---: | ---: | ---: |
| smoke | 10 buyers | 5 s | 5 |
| small | 100 guests | 10 s | 10 |
| medium | 1,000 guests | 15 s | 25 |
| reel | 10,000 guests | 60 s | 50 |
| buyers | 1,000 buyers | 60 s | 50 |
| baseline | 1,000 buyers | 10 min | 12 |
| sustained | 10,000 buyers | 10 min | 50 |
| burst | 100 buyers | One iteration per user at startup | 100 |
| recovery | 100 returning buyers | 10 s | 20 |

Each timed profile schedules arrivals throughout the window and allows the last journeys to finish. A virtual user runs multiple journeys over time. Only the burst profile starts a full group together.

## Boundaries

- An in-memory Redis substitute handles the public paid count, including expiry and the short refresh lock. Its timings exclude Upstash network latency and quotas.
- The runner starts an HTTP server on a random loopback port and supplies its port to k6. It creates a disposable PostgreSQL cluster, uses local fixture tables and the checked-in checkout SQL, and tears down its containers when finished. The test never reads the application database URL. Do not run this process as a web service.
- Tests exercise real app handlers, session creation after synthetic identity verification, Drizzle transactions, payment signatures, capture logic and media validation. Local HTTP and a 20-connection PostgreSQL pool replace Worker dispatch and Hyperdrive. The fixture intercepts provider fetches and simulates payment, photo storage, rate limiting and email. It uses a shared 122,242-byte WebP and a 126 × 81 thumbnail at distinct keys. It does not simulate browser upload bandwidth, real device performance, provider quotas or network conditions.
- Guests fetch the landing HTML, anonymous session, public count and an extra price lookup after a short delay. Buyer journeys also run login, two photo grants, checkout, payment verification or recovery, history and four recipient media reads. One in four saves and resumes a draft. One in ten checks idempotency, expired sessions, other-account access and prepayment privacy. One in ten relies on the webhook alone and another tenth uses manual status recovery. Some webhooks arrive first and repeat.
- Recovery adds old purchases, retried photo grants, dashboard and payment page data checks. Ten orders miss both callbacks. Two forced maintenance passes advance and process them in the disposable database. Other profiles either run maintenance every minute or once after the test when the window is a minute or shorter.
- The script stops on response or ownership mismatches. It checks completion, dropped iterations, HTTP error rate below 1%, request p95 under one second and exact database and photo totals. Expected denials count as successful checks. The journey timer includes simulated provider delays. The HTTP request timer excludes browser rendering. SQL counters include transaction control and test bookkeeping, so use them as estimates when planning quotas.
