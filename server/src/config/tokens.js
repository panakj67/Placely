import jwt from "jsonwebtoken";

function getEnv(name, fallback = "") {
  return process.env[name] || fallback;
}

export function signAccessToken(user) {
  return jwt.sign(
    { sub: user._id.toString(), email: user.email, roles: user.roles || ["user"] },
    getEnv("JWT_SECRET"),
    { expiresIn: getEnv("JWT_EXPIRES_IN", "30d") }
  );
}

export function signRefreshToken(user) {
  return jwt.sign(
    { sub: user._id.toString() },
    getEnv("JWT_REFRESH_SECRET"),
    { expiresIn: getEnv("JWT_REFRESH_EXPIRES_IN", "7d") }
  );
}

export function verifyAccessToken(token) {
  return jwt.verify(token, getEnv("JWT_SECRET"));
}

export function verifyRefreshToken(token) {
  return jwt.verify(token, getEnv("JWT_REFRESH_SECRET"));
}
