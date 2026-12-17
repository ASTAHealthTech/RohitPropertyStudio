# Embassy Millennium site (embassy.100yards.in)

A separate one-page site for Embassy Millennium, run by its own Cloudflare Worker (`embassy-millennium`).
Plain HTML, CSS and JS in `public/`: no build step.

- Enquiries are sent from the visitor's browser to `https://100yards.in/api/lead`, so they reach the
  Sysbi CRM, the lead desk, the budget filter and the Google conversion exactly like 100yards.in leads.
  That API allows this one origin (`PARTNER_ORIGINS` in `app/api/lead/route.ts` of the main site).
- Pictures in `public/img` are AI-made artistic impressions (Kling), labelled as such on the page.
- Facts and prices are from Embassy's pre-launch price sheet and launch note (Dec 2026). No RERA number yet.

## Deploy (PowerShell)

    cd "E:\Rohit Real Estate\embassy-millennium-site"
    npx wrangler deploy --config wrangler.jsonc

The first deploy also connects embassy.100yards.in. Give it 2 to 5 minutes for the certificate.
