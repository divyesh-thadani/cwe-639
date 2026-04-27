const request = require("supertest");
const app = require("../src/index");

async function login(email) {
  const response = await request(app)
    .post("/auth/login")
    .send({ email, password: "Password123!" });

  expect(response.statusCode).toBe(200);
  expect(response.body.token).toBeTruthy();

  return response.body.token;
}

describe("BAC Regression Suite (CWE-639)", () => {
  test("vulnerable profile endpoint leaks another user's profile", async () => {
    const token = await login("alice@acme.local");

    const response = await request(app)
      .get("/api/vuln/users/2/profile")
      .set("Authorization", `Bearer ${token}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.data.email).toBe("bob-manager@acme.local");
  });

  test("secure profile endpoint blocks another user's profile", async () => {
    const token = await login("alice@acme.local");

    const response = await request(app)
      .get("/api/secure/users/2/profile")
      .set("Authorization", `Bearer ${token}`);

    expect(response.statusCode).toBe(403);
  });

  test("vulnerable invoice endpoint leaks cross-tenant invoice", async () => {
    const token = await login("alice@acme.local");

    const response = await request(app)
      .get("/api/vuln/invoices/2001")
      .set("Authorization", `Bearer ${token}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.data.tenantId).toBe("globex");
  });

  test("secure invoice endpoint blocks cross-tenant invoice", async () => {
    const token = await login("alice@acme.local");

    const response = await request(app)
      .get("/api/secure/invoices/2001")
      .set("Authorization", `Bearer ${token}`);

    expect(response.statusCode).toBe(403);
  });

  test("vulnerable report endpoint allows cross-tenant report breakout", async () => {
    const token = await login("dave-analyst@globex.local");

    const response = await request(app)
      .get("/api/vuln/tenants/acme/reports/rpt-acme-1")
      .set("Authorization", `Bearer ${token}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.data.tenantId).toBe("acme");
  });

  test("secure report endpoint denies cross-tenant report breakout", async () => {
    const token = await login("dave-analyst@globex.local");

    const response = await request(app)
      .get("/api/secure/tenants/acme/reports/rpt-acme-1")
      .set("Authorization", `Bearer ${token}`);

    expect(response.statusCode).toBe(403);
    expect(response.body.error).toMatch(/Cross-tenant access denied|Forbidden/);
  });

  test("vulnerable UUID document endpoint leaks another tenant document", async () => {
    const token = await login("alice@acme.local");

    const response = await request(app)
      .get("/api/vuln/documents/98f7722f-d8f7-462b-8b2b-bf484f8f2ffd/download")
      .set("Authorization", `Bearer ${token}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.data.tenantId).toBe("globex");
  });

  test("secure UUID document endpoint denies another tenant document", async () => {
    const token = await login("alice@acme.local");

    const response = await request(app)
      .get("/api/secure/documents/98f7722f-d8f7-462b-8b2b-bf484f8f2ffd/download")
      .set("Authorization", `Bearer ${token}`);

    expect(response.statusCode).toBe(403);
  });
});
