import { decideLoginLock } from "./all-in-one/login-lock";
import { createSession } from "./session";

const LOCK_MS = 10 * 60 * 1000;

export interface Account {
  password: string;
  failures: number;
  lockedUntil: number;
}

export function createLogin(accounts: Map<string, Account>, now: () => number) {
  return async (id: string, password: string) => {
    const account = accounts.get(id);
    if (!account) return { ok: false as const, reason: "거부" as const };

    const decision = await decideLoginLock(id, {
      isLocked: account.lockedUntil > now(),
      isPasswordCorrect: account.password === password,
      failures: account.failures,
    });
    if (decision.allowed) {
      account.failures = 0;
      return { ok: true as const, session: createSession(id, decision.pass) };
    }

    const { outcome } = decision.result;
    if (outcome === "잠금") {
      account.failures = 0;
      account.lockedUntil = now() + LOCK_MS;
    } else if (outcome === "거부") {
      account.failures += 1;
    }
    const remainingSeconds = Math.max(0, Math.ceil((account.lockedUntil - now()) / 1000));
    return { ok: false as const, reason: outcome, remainingSeconds };
  };
}
