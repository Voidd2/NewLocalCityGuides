# Environment and integration matrix

See [backend setup](backend-guide.md) and `wrangler.jsonc` for current bindings. Keep all secrets in encrypted hosting settings.

## Active now

| Variable | Visibility | Required | Purpose | Environments |
|---|---|---:|---|---|
| `CWS_AUTH_DB` | D1 binding | yes | accounts and sessions | local and production |
| `CWS_PROGRESS_SYNC` | server | optional | set to `enabled` after installing guide-progress.sql and walk-preferences.sql | enabled automatically in local development |
| `CWS_MEDIA` | private R2 binding | with media | member recordings and subtitles | local and production |
| `NEXT_PUBLIC_SITE_URL` | public | production | Canonical origin without trailing slash; drives metadata, canonicals and sitemap URLs | preview, production |
| `RESEND_API_KEY` | secret | password recovery | Sends recovery links. Recovery stays closed without it. See [setup](backend-guide.md) | production |
| `CWS_MAIL_FROM` | server config | password recovery | Sender on a verified domain | production |
| `GOOGLE_SITE_VERIFICATION` | public HTML token | at launch | Google Search Console verification token | production |
| `REVIEW_WEBHOOK_URL` | secret | when reviews open | Private moderation destination for genuine review submissions | preview, production |
| `REVIEW_WEBHOOK_TOKEN` | secret | when reviews open | Bearer token used to authenticate the moderation webhook | preview, production |
| `CWS_NEWSLETTER_ENABLED` | server config | when newsletter opens | Set to `1` for direct signup after setup | production |
| `CWS_NEWSLETTER_ORIGIN` | server config | when newsletter opens | Exact HTTPS origin, without trailing slash | production |
| `CWS_NEWSLETTER_SECRET` | secret | newsletter | Stable random key, at least 32 characters, also required for opt-outs | production |
| `CWS_NEWSLETTER_MAINTENANCE_SECRET` | secret | optional | Separate random key of at least 32 characters for the HTTP cleanup endpoint and provider retries | production |
| `CWS_NEWSLETTER_DB` | D1 binding | optional | Dedicated store, otherwise separate tables on `CWS_AUTH_DB` | production |
| `CWS_NEWSLETTER_DAILY_LIMIT` | server config | optional | Positive integer for accepted new addresses per UTC day. Empty means unlimited | local, production |
| `CWS_NEWSLETTER_SYNC` | server config | optional | Empty for D1 only. Set to `mailerlite-single` only after [provider checks](NEWSLETTER.md) | production |
| `MAILERLITE_API_KEY`, `MAILERLITE_WEBHOOK_SECRET` | secrets | MailerLite only | Dedicated account API access and signed opt-outs | production |
| `MAILERLITE_GROUP_ID_NL`, `MAILERLITE_GROUP_ID_EN`, `MAILERLITE_GROUP_ID_DE` | server config | MailerLite only | One fresh group per language for the CityWalkStories newsletter | production |

`LEGAL_BUSINESS_NAME`, `LEGAL_BUSINESS_ADDRESS`, `LEGAL_REGISTRATION_NUMBER` and `PRIVACY_CONTACT_EMAIL` are reserved in `.env.example` for the launch/legal integration. The current pages still contain explicit launch placeholders, so setting these variables alone does not complete the legal launch gate.

## Next phase — names reserved, not implemented

Choose providers before creating these values. Do not add inactive secrets merely to fill the table.

| Capability | Suggested server-only variables | Required implementation before use |
|---|---|---|
| Stripe | `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, public publishable key if needed | product mapping, webhook verification, refunds and iDEAL/card checkout |
| Mollie | `MOLLIE_API_KEY`, webhook verification configuration | same payment and entitlement flow; use instead of Stripe unless both are deliberately supported |
| Transactional email | reuse `RESEND_API_KEY` and `CWS_MAIL_FROM` | purchase and welcome templates |
| Analytics | provider-specific site ID or endpoint | privacy review and consent gating before any non-essential tracking loads |

## Environment rules

- Local development uses `.env.local`; never commit it.
- Preview uses test or sandbox credentials.
- Production uses the definitive domain and live provider credentials.
- Public variables may be bundled into browser code. Never prefix a secret with `NEXT_PUBLIC_`.
- Rotate a secret immediately if it appears in a commit, log, screenshot or client bundle.
- After changing the production origin, run the SEO crawl and recheck redirects, canonicals, hreflang, sitemap and robots rules.

## Launch configuration order

1. Set the final domain and `NEXT_PUBLIC_SITE_URL`.
2. Add legal business details and review the privacy/terms pages.
3. Configure database and authentication.
4. Configure one payment provider and verified webhooks.
5. Connect entitlements to private route and media delivery.
6. Upload private media to R2 and verify access, seeking and caption tracks.
7. Configure transactional email, reviews and newsletter.
8. Add analytics only after its privacy and consent requirements are understood.
9. Run the complete release gate in `docs/PRE-MEDIA-QA.md` and `docs/SEO-LAUNCH-CHECKLIST.md`.
