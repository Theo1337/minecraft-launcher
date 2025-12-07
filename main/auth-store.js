const fs = require("fs").promises;
const path = require("path");
const { app } = require("electron");

const FILENAME = "auth.json";

function storePath() {
  const dir = app.getPath("userData");
  return path.join(dir, FILENAME);
}

async function saveAuth({ authorization, token }) {
  const now = Date.now();

  // Ensure authorization object contains name/uuid when possible
  if ((!authorization || !authorization.uuid || !authorization.name) && token) {
    authorization = authorization || {};
    if (!authorization.uuid) {
      if (token.uuid) authorization.uuid = token.uuid;
      else if (token.id) authorization.uuid = token.id;
      else if (token.meta && token.meta.xuid)
        authorization.uuid = String(token.meta.xuid);
    }
    if (!authorization.name) {
      if (token.name) authorization.name = token.name;
      else if (token.username) authorization.name = token.username;
      else if (token.profile && token.profile.name)
        authorization.name = token.profile.name;
    }
  }

  const item = {
    authorization: authorization || null,
    token: token || null,
    savedAt: now,
  };

  // compute expiresAt heuristically from token (or token.meta)
  const expiresAt =
    computeExpiresAt(token) ||
    computeExpiresAt(item.token) ||
    (item.authorization && item.authorization.expiresAt);
  if (expiresAt) item.expiresAt = expiresAt;

  const p = storePath();
  await fs.mkdir(path.dirname(p), { recursive: true });
  await fs.writeFile(p, JSON.stringify(item, null, 2), { encoding: "utf8" });
  return item;
}

async function loadAuth() {
  try {
    const p = storePath();
    const raw = await fs.readFile(p, "utf8");
    const item = JSON.parse(raw);
    return item;
  } catch (e) {
    return null;
  }
}

async function clearAuth() {
  try {
    const p = storePath();
    await fs.unlink(p);
  } catch (e) {
    // ignore
  }
}

function computeExpiresAt(token) {
  if (!token) return null;

  // Try common keys in token and nested objects
  // 1) direct seconds value: expiresIn / expires_in
  const maybe = (obj, keys) => {
    for (const k of keys) {
      if (obj && Object.prototype.hasOwnProperty.call(obj, k)) return obj[k];
    }
    return undefined;
  };

  // 1) token.meta.exp is used by msmc in some shapes (already ms)
  if (
    token.meta &&
    (token.meta.exp || token.meta.expires || token.meta.expiration)
  ) {
    const v = token.meta.exp || token.meta.expires || token.meta.expiration;
    if (typeof v === "number") {
      // assume milliseconds when large (> 1e12), otherwise if 10 digits assume seconds
      if (String(v).length === 10) return v * 1000;
      return v;
    }
    if (typeof v === "string") {
      const parsed = Date.parse(v);
      if (!Number.isNaN(parsed)) return parsed;
    }
  }

  // 2) seconds-based fields (expiresIn etc.)
  let seconds = maybe(token, ["expiresIn", "expires_in", "expires"]);
  if (!seconds && token.xbox)
    seconds = maybe(token.xbox, ["expiresIn", "expires_in"]);
  if (!seconds && token.msa)
    seconds = maybe(token.msa, ["expiresIn", "expires_in"]);
  if (typeof seconds === "number") return Date.now() + seconds * 1000;

  // 3) absolute timestamp fields on token root or nested
  let at = maybe(token, ["expires_at", "expiry", "expiration", "exp"]);
  if (!at && token.xbox)
    at = maybe(token.xbox, ["expires_at", "expiration", "exp"]);
  if (typeof at === "number") {
    if (String(at).length === 10) return at * 1000;
    return at;
  }

  if (typeof at === "string") {
    const parsed = Date.parse(at);
    if (!Number.isNaN(parsed)) return parsed;
  }

  return null;
}

function isExpired(item) {
  if (!item) return true;
  if (item.expiresAt) return Date.now() > item.expiresAt;
  // If no expiry info, assume still valid (caller may verify by other means)
  return false;
}

module.exports = { saveAuth, loadAuth, clearAuth, isExpired };
