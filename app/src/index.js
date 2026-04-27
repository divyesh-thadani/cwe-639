const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const path = require("path");
const { requireAuth, login } = require("./auth");
const { users, invoices, reports, documents, publicProfile } = require("./data");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(morgan("dev"));
app.use(express.static(path.join(__dirname, "..", "public")));

app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "cwe-639-lab" });
});

app.post("/auth/login", (req, res) => {
  const { email, password } = req.body || {};
  const result = login(email, password);

  if (!result) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  return res.json({
    message: "Login successful",
    token: result.token,
    user: publicProfile(result.user)
  });
});

app.get("/lab/users", (_req, res) => {
  return res.json(
    users.map((u) => ({
      email: u.email,
      password: u.password,
      id: u.id,
      uuid: u.uuid,
      role: u.role,
      tenantId: u.tenantId
    }))
  );
});

app.get("/lab/hints", (_req, res) => {
  res.json({
    hints: [
      "Start by logging in as alice@acme.local",
      "Observe paths that include user-controlled identifiers: /users/:id, /invoices/:id",
      "Try changing only the identifier while keeping your own token",
      "UUID-based IDs are not a real authorization control"
    ]
  });
});

const vuln = express.Router();

vuln.use(requireAuth);

// Vulnerable #1: Direct object reference on user profile.
vuln.get("/users/:userId/profile", (req, res) => {
  const user = users.find((u) => u.id === Number(req.params.userId));
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }

  return res.json({
    route: "vulnerable",
    data: publicProfile(user)
  });
});

// Vulnerable #2: Invoice fetched by numeric key with no ownership check.
vuln.get("/invoices/:invoiceId", (req, res) => {
  const invoice = invoices.find((i) => i.id === Number(req.params.invoiceId));
  if (!invoice) {
    return res.status(404).json({ error: "Invoice not found" });
  }

  return res.json({ route: "vulnerable", data: invoice });
});

// Vulnerable #3: Multi-tenant breakout by trusting tenantId in URL.
vuln.get("/tenants/:tenantId/reports/:reportId", (req, res) => {
  if (!["analyst", "manager", "admin"].includes(req.user.role)) {
    return res.status(403).json({ error: "Insufficient role" });
  }

  const report = reports.find((r) => r.id === req.params.reportId);
  if (!report) {
    return res.status(404).json({ error: "Report not found" });
  }

  // Bug: checks only the path tenantId, not the report's true tenant nor token tenant.
  if (req.params.tenantId !== report.tenantId) {
    return res.status(404).json({ error: "Not found in tenant" });
  }

  return res.json({ route: "vulnerable", data: report });
});

// Vulnerable #4: Write access over user-controlled key.
vuln.patch("/users/:userId/shipping-address", (req, res) => {
  const user = users.find((u) => u.id === Number(req.params.userId));
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }

  user.shippingAddress = req.body?.shippingAddress || user.shippingAddress;

  return res.json({
    route: "vulnerable",
    message: "Address updated",
    data: publicProfile(user)
  });
});

// Vulnerable #5: UUID-based reference still missing authorization.
vuln.get("/documents/:documentId/download", (req, res) => {
  const document = documents.find((d) => d.id === req.params.documentId);
  if (!document) {
    return res.status(404).json({ error: "Document not found" });
  }

  return res.json({ route: "vulnerable", data: document });
});

app.use("/api/vuln", vuln);

const secure = express.Router();
secure.use(requireAuth);

secure.get("/users/:userId/profile", (req, res) => {
  const targetId = Number(req.params.userId);
  const target = users.find((u) => u.id === targetId);
  if (!target) {
    return res.status(404).json({ error: "User not found" });
  }

  const sameUser = req.user.sub === target.id;
  const isAdmin = req.user.role === "admin";
  if (!sameUser && !isAdmin) {
    return res.status(403).json({ error: "Forbidden" });
  }

  return res.json({ route: "secure", data: publicProfile(target) });
});

secure.get("/invoices/:invoiceId", (req, res) => {
  const invoice = invoices.find((i) => i.id === Number(req.params.invoiceId));
  if (!invoice) {
    return res.status(404).json({ error: "Invoice not found" });
  }

  const isOwner = invoice.ownerUserId === req.user.sub;
  const isAdmin = req.user.role === "admin";
  const sameTenantManager = req.user.role === "manager" && req.user.tenantId === invoice.tenantId;

  if (!isOwner && !isAdmin && !sameTenantManager) {
    return res.status(403).json({ error: "Forbidden" });
  }

  return res.json({ route: "secure", data: invoice });
});

secure.get("/tenants/:tenantId/reports/:reportId", (req, res) => {
  const report = reports.find((r) => r.id === req.params.reportId);
  if (!report) {
    return res.status(404).json({ error: "Report not found" });
  }

  if (!["analyst", "manager", "admin"].includes(req.user.role)) {
    return res.status(403).json({ error: "Insufficient role" });
  }

  // Strong object-level authorization: bind token tenant, path tenant, and object tenant.
  if (req.user.tenantId !== req.params.tenantId || report.tenantId !== req.user.tenantId) {
    return res.status(403).json({ error: "Cross-tenant access denied" });
  }

  return res.json({ route: "secure", data: report });
});

secure.patch("/users/:userId/shipping-address", (req, res) => {
  const targetId = Number(req.params.userId);
  const target = users.find((u) => u.id === targetId);
  if (!target) {
    return res.status(404).json({ error: "User not found" });
  }

  const sameUser = req.user.sub === target.id;
  if (!sameUser) {
    return res.status(403).json({ error: "Can update only your own address" });
  }

  target.shippingAddress = req.body?.shippingAddress || target.shippingAddress;

  return res.json({
    route: "secure",
    message: "Address updated",
    data: publicProfile(target)
  });
});

secure.get("/documents/:documentId/download", (req, res) => {
  const document = documents.find((d) => d.id === req.params.documentId);
  if (!document) {
    return res.status(404).json({ error: "Document not found" });
  }

  const isAdmin = req.user.role === "admin";
  const inAcl = document.aclUserIds.includes(req.user.sub);
  const sameTenant = req.user.tenantId === document.tenantId;

  if (!isAdmin && !(inAcl && sameTenant)) {
    return res.status(403).json({ error: "Forbidden" });
  }

  return res.json({ route: "secure", data: document });
});

app.use("/api/secure", secure);

if (require.main === module) {
  app.listen(PORT, () => {
    // eslint-disable-next-line no-console
    console.log(`CWE-639 lab running on http://localhost:${PORT}`);
  });
}

module.exports = app;
