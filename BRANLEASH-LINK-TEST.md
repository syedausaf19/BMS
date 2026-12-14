# BMS v6 — Branleash Link
- One account: same Supabase login + same business in SCMS, SCCMS, GADMS, BMS, CMS.
- Every page: floating Branleash Hub switcher. hub.html: app cards, data-flow map, send handoff, inbox, approve/done, editable app links.
- SQL once: branleash-link-v1.sql (branleash_handoffs, RLS own-business, anon revoked).
- Honest: sign in once per app first time (browser security, no token in URL). BMS/CMS links live after their Vercel deploy; correct address in Hub if different.
- Upload flat to GitHub repo `bms` -> Commit -> Vercel deploy -> say done for backend verify (sw.js v6).
