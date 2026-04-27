const users = [
  {
    id: 1,
    uuid: "8dca9b53-6e63-4410-89b8-52326ce95f02",
    tenantId: "acme",
    role: "customer",
    email: "alice@acme.local",
    password: "Password123!",
    shippingAddress: "101 Pine St, Springfield",
    salaryBand: "L2"
  },
  {
    id: 2,
    uuid: "3f5d7f0d-48c6-4648-a73a-aa4b946b2557",
    tenantId: "acme",
    role: "manager",
    email: "bob-manager@acme.local",
    password: "Password123!",
    shippingAddress: "410 River Rd, Springfield",
    salaryBand: "L4"
  },
  {
    id: 3,
    uuid: "de96bc13-9656-4b13-8286-e4e3e6b66e4a",
    tenantId: "globex",
    role: "customer",
    email: "carol@globex.local",
    password: "Password123!",
    shippingAddress: "9 Harbor Ave, Shelbyville",
    salaryBand: "L2"
  },
  {
    id: 4,
    uuid: "df7f9052-3678-4e86-becf-8fca4626e2f8",
    tenantId: "globex",
    role: "analyst",
    email: "dave-analyst@globex.local",
    password: "Password123!",
    shippingAddress: "15 Market St, Shelbyville",
    salaryBand: "L3"
  },
  {
    id: 5,
    uuid: "7c5fc76f-bc4b-45d4-8422-f529f9f2d5cc",
    tenantId: "acme",
    role: "admin",
    email: "erin-admin@acme.local",
    password: "Password123!",
    shippingAddress: "1 Admin Plaza, Springfield",
    salaryBand: "L6"
  }
];

const invoices = [
  { id: 1001, tenantId: "acme", ownerUserId: 1, total: 199.45, status: "unpaid", cardLast4: "1111" },
  { id: 1002, tenantId: "acme", ownerUserId: 2, total: 89.99, status: "paid", cardLast4: "4242" },
  { id: 2001, tenantId: "globex", ownerUserId: 3, total: 2200.0, status: "unpaid", cardLast4: "0005" },
  { id: 2002, tenantId: "globex", ownerUserId: 4, total: 456.2, status: "paid", cardLast4: "9001" }
];

const reports = [
  { id: "rpt-acme-1", tenantId: "acme", visibility: "internal", body: "ACME Q2 revenue projections" },
  { id: "rpt-globex-1", tenantId: "globex", visibility: "internal", body: "Globex M&A due diligence notes" }
];

const documents = [
  {
    id: "4a870e0c-0f4c-40ee-a12c-8f336f84d84f",
    tenantId: "acme",
    ownerUserId: 1,
    aclUserIds: [1, 2],
    fileName: "tax-form-alice.pdf",
    body: "[PDF CONTENT] Alice tax form"
  },
  {
    id: "98f7722f-d8f7-462b-8b2b-bf484f8f2ffd",
    tenantId: "globex",
    ownerUserId: 3,
    aclUserIds: [3, 4],
    fileName: "legal-brief-globex.pdf",
    body: "[PDF CONTENT] Globex legal brief"
  }
];

function publicProfile(user) {
  if (!user) return null;

  return {
    id: user.id,
    uuid: user.uuid,
    tenantId: user.tenantId,
    role: user.role,
    email: user.email,
    shippingAddress: user.shippingAddress,
    salaryBand: user.salaryBand
  };
}

module.exports = {
  users,
  invoices,
  reports,
  documents,
  publicProfile
};
