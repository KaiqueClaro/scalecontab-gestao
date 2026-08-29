import { randomBytes } from "crypto";

// Small dependency-free unique id generator, sortable-ish by time.
export function newId(prefix?: string): string {
  const time = Date.now().toString(36);
  const rand = randomBytes(6).toString("hex");
  return prefix ? `${prefix}_${time}${rand}` : `${time}${rand}`;
}
