import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "change-this-secret";

export function signJwt(
  payload: Record<string, any>,
  options: jwt.SignOptions = {},
) {
  // Default to 1 hour lifetime for access tokens
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "1h", ...options });
}

export function verifyJwt(token: string) {
  return jwt.verify(token, JWT_SECRET) as Record<string, any>;
}

export function signResetToken(email: string) {
  return signJwt({ type: "reset", email }, { expiresIn: "1h" });
}

export function verifyResetToken(token: string) {
  const payload = verifyJwt(token);
  if (payload.type !== "reset" || !payload.email) {
    throw new Error("Invalid or expired reset token");
  }
  return payload.email as string;
}
