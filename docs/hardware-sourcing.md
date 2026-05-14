# Hardware Sourcing Integration Notes

## Recommended API Path

Start with South African supplier searches for the double-click hardware options workflow. The user does not need to own Milesight devices; the immediate product goal is price discovery and buying guidance. Local supplier links make the prototype feel practical before live API contracts exist.

Add direct distributor APIs after the product proves demand:

- RS South Africa: useful for local industrial components and later eProcurement/PunchOut style integration.
- Communica: useful for sensors, IoT modules, prototyping hardware, tools, and local maker/education stock checks.
- Mantech: useful for electronics, sensors, relays, industrial parts, test equipment, and installation consumables.
- PiShop: useful for Raspberry Pi, ESP32, edge-compute, maker kits, and prototype materials.
- Nexar/Octopart: useful as the first broad multi-distributor API once live stock/price comparison is required.
- Mouser Search API: useful for exact part lookup, product detail, availability, images, datasheets, and price breaks.
- DigiKey APIs: useful for product information, real-time price/availability, quoting, and later ordering workflows.
- Farnell/element14 Product Search API: useful as another direct catalog path, with JSON/REST product search and pricing data.
- Milesight Development Platform API: useful only when the app needs to manage Milesight devices, monitor status, invoke device services, and receive device events through webhooks. It is not the right first path for price lookup.

## UX Pattern

Double-clicking a placed configuration widget should open a hardware sourcing panel:

- Show planning estimates immediately so the user understands budget shape.
- Mark estimates clearly as not-live supplier pricing.
- Offer provider cards for RS South Africa, Communica, Mantech, PiShop, Nexar/Octopart, Mouser, DigiKey, and branded datasheet paths when relevant.
- When API keys are added, replace estimates with live part options, stock, price breaks, datasheets, lifecycle, and supplier URLs.

## Required Environment Variables Later

Suggested future variables:

```env
MILESIGHT_CLIENT_ID=
MILESIGHT_CLIENT_SECRET=
MILESIGHT_WEBHOOK_SECRET=
RS_EPROCUREMENT_CLIENT_ID=
RS_EPROCUREMENT_CLIENT_SECRET=
COMMUNICA_PARTNER_FEED_URL=
MANTECH_PARTNER_FEED_URL=
PISHOP_PARTNER_FEED_URL=
NEXAR_CLIENT_ID=
NEXAR_CLIENT_SECRET=
MOUSER_API_KEY=
DIGIKEY_CLIENT_ID=
DIGIKEY_CLIENT_SECRET=
ELEMENT14_API_KEY=
```

Keep these server-only. Do not prefix them with `NEXT_PUBLIC_`.
