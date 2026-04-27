# CWE-639 Home Lab: IDOR / Broken Access Control

This lab gives you beginner-to-intermediate practice for **CWE-639** (Authorization Bypass Through User-Controlled Key), commonly seen as IDOR / BOLA.

You get:
- Intentionally vulnerable endpoints (`/api/vuln/*`)
- Fixed endpoints (`/api/secure/*`)
- Seed users and sample data across two tenants
- A small browser portal to simulate real API use
- Burp attack worksheet for repeatable manual testing
- Automated BAC regression tests

## 1) Run The Lab

### Option A: Docker (recommended)

```bash
docker compose up --build
```

Then open:
- App + portal: [http://localhost:3000](http://localhost:3000)
- Health check: [http://localhost:3000/health](http://localhost:3000/health)
- Seed users: [http://localhost:3000/lab/users](http://localhost:3000/lab/users)

### Option B: Local Node

```bash
cd app
npm install
npm start
```

## 2) Learning Path

1. Start with **Beginner Track** in [`app/docs/WALKTHROUGH.md`](app/docs/WALKTHROUGH.md).
2. Move to **Intermediate Track** (multi-tenant and UUID examples).
3. Compare the same request against `/api/vuln/*` and `/api/secure/*`.
4. Use [`app/docs/BURP_ATTACK_WORKSHEET.md`](app/docs/BURP_ATTACK_WORKSHEET.md) for Burp-driven exercises.
5. Run `cd app && npm test` to verify BAC controls.
6. Read [`app/docs/REMEDIATION_CHECKLIST.md`](app/docs/REMEDIATION_CHECKLIST.md) and implement extra defenses.

## 3) Seed Accounts

All passwords: `Password123!`

- `alice@acme.local` (customer, tenant: acme)
- `bob-manager@acme.local` (manager, tenant: acme)
- `carol@globex.local` (customer, tenant: globex)
- `dave-analyst@globex.local` (analyst, tenant: globex)
- `erin-admin@acme.local` (admin, tenant: acme)

## 4) Vulnerability Scenarios In This Lab

1. Read another user's profile by changing `:userId`
2. Read another user's invoice by changing `:invoiceId`
3. Cross-tenant report access by manipulating path tenant identifiers
4. Write/modify another user's shipping address by changing `:userId`
5. UUID-based document access without object-level authorization

## 5) Real-World Mindset

When testing IDOR/BAC, always ask:
- Is authentication present, but authorization missing?
- Is access decision tied to user-controlled input only?
- Is tenancy enforced from token/session, or trusted from URL/body?
- Are write operations protected as strictly as read operations?

## 6) Safety + Legal

Use this lab only in your own environment or where you have explicit authorization.

## 7) Test Suite

```bash
cd app
npm test
```

The suite in `app/tests/bac.regression.test.js` intentionally checks that:
- vulnerable endpoints remain exploitable (for learning realism)
- secure endpoints reject the same unauthorized requests
