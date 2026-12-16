# Website security updates, December 16, 2026

Use Node 24.24.0 (see .nvmrc) and npm 11. The updated Firebase SDK requires Node 24; .npmrc rejects incompatible engines. No system-wide Node or live server runtime is changed by these source updates.

## Verification

Install with `npm ci --ignore-scripts`, then run `npm run test:security`, `npm run audit:security`, and `npm run build`. The package lock pins integrity-checked official npm registry packages. Do not restore old startup scripts or editor auto-run tasks.

All five branch variants passed a production build and six targeted tests for malicious HTML/Markdown, safe report formatting, required-field validation, uploads and dates. The two distinct dependency trees had zero known npm audit findings on the review date. Future advisories can change this result.

The Dev variant's local sign-in, sign-up and password-recovery pages were checked in a browser. Empty sign-in submission displayed the expected required-field errors. No real account, purchase, password-reset request or saved content was modified. Authenticated rooms, posting, Google sign-in, push notifications, subscriptions and production API compatibility require a separate end-to-end check with company-owned public configuration before deployment.

The obsolete Quill editor is replaced with the existing Tiptap editor. HTML displays use DOMPurify, and raw HTML in Markdown is sanitized. Google and Stripe initialization no longer crashes pages when optional public configuration is absent. Development and preview servers bind to loopback.

ESLint was moved to its maintained configuration format. Its full-source scan has 24 existing errors in legacy/template code; comparison against the pre-update source found no new errors. The full lint command is not represented as passing. Existing large-bundle and mixed static/dynamic-import warnings remain.

Deployment stays blocked: repository Actions is disabled, former deployment secrets are removed, and existing deployment workflows remain manual security holds. This update is not approval to deploy the website. Legacy branches may still contain old public service configuration; migrate that configuration and verify authentication before release. No credential secrets or saved user data are included or altered here.

Use npm and package-lock.json as the single dependency source of truth. The stale Yarn lockfile was removed, and rebuild shortcuts use npm ci with lifecycle scripts disabled.
