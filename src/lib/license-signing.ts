import "server-only";

import {
  createHash,
  createPrivateKey,
  createPublicKey,
  sign,
  verify,
  type KeyObject,
} from "node:crypto";

/**
 * Ed25519 public key (SPKI DER, base64).
 * MUST match LICENSE_PUBLIC_KEY_B64 in desktop app (voice-studio/backend/license.py)
 * and correspond to LICENSE_PRIVATE_KEY_B64 in the server environment.
 */
export const LICENSE_PUBLIC_KEY_B64 =
  "MCowBQYDK2VwAyEA9YZF+jbPq5Jl85urg6j4NFrMCxdAWNNeUx8Y29Acftw=";

export interface LicenseTokenPayload {
  /** Product slug, e.g. "voice-studio" */
  p: string;
  /** SHA-256 hex of lowercased trimmed raw HWID */
  h: string;
  /** Issued-at timestamp in epoch milliseconds */
  i: number;
  /** License expiry timestamp in epoch milliseconds (0 = perpetual) */
  e: number;
  /** Offline grace deadline in epoch milliseconds */
  g: number;
}

let cachedPrivateKey: KeyObject | null = null;
let cachedPublicKey: KeyObject | null = null;

function getPrivateKey(): KeyObject {
  if (cachedPrivateKey) return cachedPrivateKey;
  const rawB64 = process.env.LICENSE_PRIVATE_KEY_B64?.trim();
  if (!rawB64) {
    throw new Error(
      "Thiếu biến môi trường LICENSE_PRIVATE_KEY_B64 trên máy chủ.",
    );
  }
  const der = Buffer.from(rawB64, "base64");
  cachedPrivateKey = createPrivateKey({
    key: der,
    format: "der",
    type: "pkcs8",
  });
  return cachedPrivateKey;
}

function getPublicKey(): KeyObject {
  if (cachedPublicKey) return cachedPublicKey;
  const der = Buffer.from(LICENSE_PUBLIC_KEY_B64, "base64");
  cachedPublicKey = createPublicKey({
    key: der,
    format: "der",
    type: "spki",
  });
  return cachedPublicKey;
}

/**
 * Must match Python's hwid_hash(): sha256 of lowercased trimmed string.
 */
export function hashHwid(rawHwid: string): string {
  return createHash("sha256")
    .update(rawHwid.trim().toLowerCase(), "utf8")
    .digest("hex");
}

/**
 * Sign a payload into `<base64url(json)>.<base64url(ed25519_sig)>`.
 * Signature covers the ASCII bytes of the base64url body string.
 */
export function signLicenseToken(payload: LicenseTokenPayload): string {
  const bodyB64 = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url",
  );
  const sig = sign(null, Buffer.from(bodyB64, "ascii"), getPrivateKey());
  return `${bodyB64}.${sig.toString("base64url")}`;
}

/**
 * Verify a signed token using LICENSE_PUBLIC_KEY_B64.
 */
export function verifyLicenseToken(token: string): LicenseTokenPayload | null {
  if (!token || !token.includes(".")) return null;
  try {
    const dot = token.indexOf(".");
    const bodyB64 = token.slice(0, dot);
    const sigB64 = token.slice(dot + 1);
    const ok = verify(
      null,
      Buffer.from(bodyB64, "ascii"),
      getPublicKey(),
      Buffer.from(sigB64, "base64url"),
    );
    if (!ok) return null;
    const parsed = JSON.parse(
      Buffer.from(bodyB64, "base64url").toString("utf8"),
    ) as LicenseTokenPayload;
    return parsed;
  } catch {
    return null;
  }
}
