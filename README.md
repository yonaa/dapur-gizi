# Dapur Raya

Clickable operations dashboard for a large catering company, in English and Indonesian. **Kalandra Boga** runs 22 kitchens that cook for offices, factories, project sites, clinics and hospitals.

**Data demo: the company, areas, kitchens, partners, clients, suppliers, people and every number are fictional. The map is a generated fictional island, not a real place.**

- Introduction: https://yonaa.github.io/dapur-raya/
- Demo: https://yonaa.github.io/dapur-raya/demo/

## Pages

| Tab | What it shows |
| --- | --- |
| Ringkasan | 8 headline figures, zoomable map (Leaflet) with 22 kitchens by status; pick an area to see its clients and today's delivery routes, what needs attention, portions per working day, kitchen table |
| Insiden | Reports from clients, filter by status or severity, handle and close with a note, report a new one |
| Pengiriman | Today's trips against the 11:30 limit, arrival temperature (60 °C rule), portions received, handover sign-off |
| Produksi & QC | Production and taste test per kitchen; per kitchen: timeline, 5 keys to food safety, staff attendance |
| Menu & Gizi | Two-week rotating menu, energy and protein per client segment against target, allergies |
| Pasokan | Purchase orders with approve/reject, market price against contract price, suppliers |
| Klien | Clients with search and segment filter |
| Keuangan | Cost per portion against the Rp 28.000 limit, gross margin, spend against budget, transfers to kitchens |
| Verifikasi | Weekly reports to verify or return with a note |

Every kitchen and client name opens its detail. The breadcrumb (area, kitchen) and the map narrow every tab.

## Roles

Switch role from the top-right menu. Each role sees its own scope and can only do its own actions:

- Operations director: everything
- Area manager, area finance controller: one area; both verify documents
- Kitchen partner: its own kitchens; approves purchase orders
- Head of kitchen, nutritionist, accountant, head cook: one kitchen

Changes are kept in the browser and every change can be undone.

## Languages

EN / ID buttons in the top bar and on the introduction page. The choice is kept in `tb-lang`, shared with the other demos; the start language is Indonesian. The app and its data are written in Indonesian; `src/en.js` translates text as it appears on the page.

## Build and test

```sh
./build.sh        # writes the introduction (index.html) and the demo (demo/index.html)
node smoke.js     # jsdom checks (needs jsdom; set JSDOM_PATH)
PLAYWRIGHT=/folder/with/playwright node bahasa.mjs   # opens everything in English in Chrome, fails on untranslated text
```

## Spacing

Comfort or Compact, in the same menu as the theme. Compact is the default with a mouse on a wide window; touch screens start on Comfort and phones always use it. Test: `node smoke-density.js`.
