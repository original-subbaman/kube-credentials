import crypto from "crypto";

function canonicalString(obj: any): string {
  if (obj === null || typeof obj !== "object") {
    return JSON.stringify(obj);
  }
  if (Array.isArray(obj)) {
    return `[${obj.map(canonicalString).join(",")}]`;
  }
  const keys = Object.keys(obj).sort();
  return `{${keys
    .map((k) => JSON.stringify(k) + ":" + canonicalString(obj[k]))
    .join(",")}}`;
}

export function credentialIdFromJSON(obj: any): string {
  const s = canonicalString(obj);
  return crypto.createHash("sha256").update(s).digest("hex");
}
