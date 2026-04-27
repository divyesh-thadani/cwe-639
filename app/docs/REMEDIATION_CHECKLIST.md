# Remediation Checklist for CWE-639 / IDOR

## Core Controls

- Enforce object-level authorization on every read/write endpoint.
- Never trust object IDs from URL/body for authorization decisions.
- Derive subject identity and tenant from server-validated token/session.
- Enforce ownership/ACL/tenant checks at the data access layer.

## Secure Design Patterns

- Use centralized policy checks (e.g., `canReadInvoice(user, invoice)`).
- Apply deny-by-default behavior.
- Return `403` for unauthorized access, avoid revealing sensitive metadata.
- Implement audit logs for denied and successful sensitive object access.

## Multi-Tenant Hardening

- Bind all queries with tenant scope from auth context.
- Validate consistency between token tenant, route tenant, and object tenant.
- Block privilege escalation paths where lower roles can request privileged objects.

## Write-Path Specific Controls

- Protect updates/deletes as strictly as reads.
- Validate that target object belongs to the authenticated principal.
- Add business-level authorization tests for mutating routes.

## Defense In Depth

- Rate-limit object lookups to reduce brute-force enumeration.
- Use monitoring rules for high-volume sequential ID access attempts.
- Use unpredictable IDs as friction only, not as authorization.

## Testing Strategy

- Add automated tests for cross-user and cross-tenant access attempts.
- Include tests for both numeric IDs and UUID identifiers.
- Add negative tests for every sensitive object endpoint.
