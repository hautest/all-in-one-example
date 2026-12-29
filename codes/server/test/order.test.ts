import { expect, test } from "vitest";
import { priceOrder } from "../src/order";

test("첫 구매로 5만 원을 주문하면 5천 원 할인한다", async () => {
  const order = { id: "1", amount: 50_000, isFirstPurchase: true, isBirthMonth: false };
  expect(await priceOrder(order)).toEqual({ discount: 5000, payment: 45_000 });
});

test("5만 원보다 1원 적으면 할인하지 않는다", async () => {
  const order = { id: "2", amount: 49_999, isFirstPurchase: true, isBirthMonth: true };
  expect(await priceOrder(order)).toEqual({ discount: 0, payment: 49_999 });
});
