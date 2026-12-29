import { randomUUID } from "node:crypto";
import type { LoginLockPass } from "./all-in-one/login-lock";

export function createSession(accountId: string, pass: LoginLockPass) {
  pass.assertFor(accountId);
  return { id: randomUUID(), accountId };
}
