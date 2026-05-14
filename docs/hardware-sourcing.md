# Hardware Sourcing Integration Notes

## Recommended API Path

Start with Nexar/Octopart for the double-click hardware options workflow. It is the best first fit because one integration can compare component pricing, stock, lifecycle, technical data, and distributor options across the wider electronics supply chain.

Add direct distributor APIs after the product proves demand:

- Milesight Development Platform API: useful when the app needs to manage Milesight devices, monitor status, invoke device services, and receive device events through webhooks.
- Mouser Search API: useful for exact part lookup, product detail, availability, images, datasheets, and price breaks.
- DigiKey APIs: useful for product information, real-time price/availability, quoting, and later ordering workflows.
- Farnell/element14 Product Search API: useful as another direct catalog path, with JSON/REST product search and pricing data.
- RS: useful for South African and installer-friendly local procurement context. RS appears more eProcurement/PunchOut oriented than a simple public search API, so treat it as a later partner/local-sourcing integration.

## UX Pattern

Double-clicking a placed configuration widget should open a hardware sourcing panel:

- Show planning estimates immediately so the user understands budget shape.
- Mark estimates clearly as not-live supplier pricing.
- Offer provider cards for Nexar/Octopart, Mouser, DigiKey, and a local/regional sourcing check.
- When API keys are added, replace estimates with live part options, stock, price breaks, datasheets, lifecycle, and supplier URLs.

## Required Environment Variables Later

Suggested future variables:

```env
MILESIGHT_CLIENT_ID=
MILESIGHT_CLIENT_SECRET=
MILESIGHT_WEBHOOK_SECRET=
NEXAR_CLIENT_ID=
NEXAR_CLIENT_SECRET=
MOUSER_API_KEY=
DIGIKEY_CLIENT_ID=
DIGIKEY_CLIENT_SECRET=
ELEMENT14_API_KEY=
```

Keep these server-only. Do not prefix them with `NEXT_PUBLIC_`.
