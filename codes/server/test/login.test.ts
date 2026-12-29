import { expect, test } from "vitest";
import { createLogin, type Account } from "../src/login";

const setup = async (failures: number) => {
  const clock = { now: 1_000_000 };
  const accounts = new Map<string, Account>([
    ["kim", { password: "right", failures: 0, lockedUntil: 0 }],
  ]);
  const login = createLogin(accounts, () => clock.now);
  for (let count = 0; count < failures; count += 1) await login("kim", "wrong");
  return { clock, login };
};

test("4번 틀린 뒤 또 틀리면 잠긴다", async () => {
  const { login } = await setup(4);
  expect(await login("kim", "wrong")).toEqual({ ok: false, reason: "잠금", remainingSeconds: 600 });
});

test("잠긴 동안 맞는 비밀번호를 넣으면 거부한다", async () => {
  const { clock, login } = await setup(5);
  clock.now += 9 * 60 * 1000 + 59_000;
  expect(await login("kim", "right")).toMatchObject({ ok: false, reason: "잠김" });
  clock.now += 1000;
  expect(await login("kim", "right")).toMatchObject({ ok: true });
});

test("성공하면 틀린 횟수가 0이 된다", async () => {
  const { login } = await setup(4);
  expect(await login("kim", "right")).toMatchObject({ ok: true });
  expect(await login("kim", "wrong")).toMatchObject({ ok: false, reason: "거부" });
});
