# Milesight Setup Guide

## What We Added

The configuration builder now includes Milesight-focused widgets:

- WS303 mini leak detection sensor
- EM500-UDL ultrasonic distance/level sensor
- AM103 indoor air quality sensor
- VS121 workplace occupancy sensor
- CT10x smart current transformer
- UG65 indoor LoRaWAN gateway
- UG67 outdoor LoRaWAN gateway
- UC300 IoT controller
- UC51x LoRaWAN solenoid-valve controller

Double-clicking a placed Milesight widget opens the hardware sourcing panel with South African supplier searches first, plus a Milesight official datasheet/product-fit option. The user does not need to own Milesight devices for the current product experience; Milesight is one possible branded stack, not a requirement.

## Manual Product Setup

1. Choose the use case first: leak monitoring, tank level, indoor air quality, occupancy, energy/circuit monitoring, or irrigation/valve control.
2. Add at least one Milesight sensor widget to the configuration canvas.
3. Add a Milesight gateway widget if the chosen sensors use LoRaWAN.
4. Add the dashboard/cloud widget that will receive telemetry.
5. Double-click each Milesight widget and open the South African supplier searches for pricing context, then use the Milesight product link for datasheets and fit checks.
6. Confirm local frequency-region requirements before buying LoRaWAN hardware.
7. Confirm gateway coverage and backhaul: Ethernet/PoE, Wi-Fi, LTE, or outdoor antenna planning.
8. Only add controller or valve automation after monitoring, alerts, and manual override have been validated.

## Milesight Development Platform API Setup

Milesight's Development Platform API is for device management and telemetry workflow integration rather than distributor price lookup.

1. Create or sign in to a Milesight Development Platform account.
2. Create a Group. Milesight documents that each Group automatically generates an Application with authentication information.
3. Enable the Application and copy its authentication credentials.
4. Use the credentials to request an access token.
5. Use the access token from server-side code only.
6. Add devices to the Milesight Development Platform and associate them with the Application.
7. Configure webhooks if the app should receive event notifications when devices report data.
8. Store future credentials in Vercel as server-only environment variables.

Suggested future environment variables:

```env
MILESIGHT_CLIENT_ID=
MILESIGHT_CLIENT_SECRET=
MILESIGHT_WEBHOOK_SECRET=
```

Do not expose these as `NEXT_PUBLIC_` variables.

## Integration Recommendation

Use Milesight for deployable IoT kits and device operations. Use RS South Africa, Communica, Mantech, PiShop, Nexar/Octopart, Mouser, DigiKey, and Farnell/element14 for hardware pricing and availability comparison. Milesight's API is best for managing devices and events after the device is chosen; supplier/distributor paths are better for live price/stock.
