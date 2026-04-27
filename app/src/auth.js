const jwt = require("jsonwebtoken");
const { users } = require("./data");

const JWT_SECRET = process.env.JWT_SECRET || "lab-super-secret-change-me";

function issueToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      role: user.role,
      tenantId: user.tenantId,
      email: user.email
    },
    JWT_SECRET,
    { expiresIn: "12h" }
  );
}

function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ error: "Missing bearer token" });
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    next();
  } catch (error) {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}

function login(email, password) {
  const user = users.find((u) => u.email === email && u.password === password);
  if (!user) return null;
  return { user, token: issueToken(user) };
}

module.exports = {
  requireAuth,
  login,
  issueToken
};
