# BMS v23 — quality-check fix (2026-12-16)
Fix: lang.js added to 9 pages that had no 15-language support (hub + 8 redirect stubs: cart, channels, composer, crm, inbox, planner, services, social_inbox). sw.js cache bms-v23; all asset ?v= bumped bms22->bms23 (manifest/favicon/icons bmsv20/v20 -> bmsv23/v23).
Test: upload flat zip contents, open hub.html with Urdu selected — page text should translate like other pages; check sw.js shows bms-v23. No SQL. No accounting logic changed.
Baaki (not changed, owner decision): hub strings not in dict stay English until dictionary keys added; profit KPI = invoice total (incl. tax) - expenses - payroll, no COGS; "Cash in hand" label includes bank/card receipts.
