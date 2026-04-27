# Burp-Friendly Attack Worksheet (CWE-639 / IDOR)

Use this worksheet to practice discovery, exploitation, and validation in Burp Suite Community/Pro.

## Scope Setup

- Target: `http://localhost:3000`
- In Burp browser/proxy, intercept traffic to this host only.
- Start in browser portal at `http://localhost:3000`.

## Accounts

All passwords: `Password123!`

- `alice@acme.local`
- `bob-manager@acme.local`
- `carol@globex.local`
- `dave-analyst@globex.local`
- `erin-admin@acme.local`

## Repeater Template

```http
GET /api/vuln/users/2/profile HTTP/1.1
Host: localhost:3000
Authorization: Bearer <TOKEN>
```

For PATCH requests, include:

```http
Content-Type: application/json

{"shippingAddress":"999 Evil Street"}
```

## Scenario A: IDOR Read (User Profile)

1. Login as Alice in the portal.
2. Capture a request to `/api/vuln/users/1/profile`.
3. Send to Repeater.
4. Change path `1 -> 2`.
5. Observe `200` with Bob's profile data.
6. Replay against `/api/secure/users/2/profile` and confirm `403`.

Evidence to record:
- Endpoint
- Mutated parameter
- Response status + sensitive fields returned

## Scenario B: IDOR Read (Invoice)

1. Capture Alice request to `/api/vuln/invoices/1001`.
2. In Repeater, change `1001 -> 2001`.
3. Observe cross-tenant invoice leak (`globex`).
4. Repeat on `/api/secure/invoices/2001` and confirm `403`.

## Scenario C: IDOR Write (Address Tampering)

1. Capture PATCH to `/api/vuln/users/1/shipping-address`.
2. Change path to `/api/vuln/users/2/shipping-address`.
3. Keep Alice token; send tampered body.
4. Observe unauthorized write success.
5. Repeat on `/api/secure/users/2/shipping-address` and confirm `403`.

## Scenario D: Multi-Tenant Breakout

1. Login as `dave-analyst@globex.local` and capture report request.
2. Call `/api/vuln/tenants/acme/reports/rpt-acme-1`.
3. Observe access to ACME report with Globex token.
4. Replay via `/api/secure/tenants/acme/reports/rpt-acme-1`; confirm `403`.

## Scenario E: UUID Is Not Authorization

1. Login as Alice.
2. Request known allowed doc:
   - `/api/vuln/documents/4a870e0c-0f4c-40ee-a12c-8f336f84d84f/download`
3. Swap UUID to:
   - `/api/vuln/documents/98f7722f-d8f7-462b-8b2b-bf484f8f2ffd/download`
4. Observe unauthorized document disclosure.
5. Replay on `/api/secure/...` and confirm `403`.

## Intruder Practice (Optional Intermediate)

- Attack type: Sniper
- Position: numeric ID in `/api/vuln/invoices/<id>`
- Payload set: `1001-2010`
- Grep-Match: `"tenantId":"globex"` or `"ownerUserId":`

Goal: show sequential ID enumeration risk.

## Reporting Template

- Title: `CWE-639 IDOR in <endpoint>`
- CWE: `CWE-639`
- Impact: `Unauthorized read/write of sensitive object`
- Attack vector: `Manipulate user-controlled key in URL`
- PoC request/response: include vulnerable + secure comparison
- Recommendation: enforce object-level authorization (owner + tenant + role)
