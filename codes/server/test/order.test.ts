import { expect, test } from "vitest";
import { priceOrder } from "../src/order";

test("첫 구매로 3만 원을 주문하면 3천 원 할인한다", async () => {
  const order = { id: "1", amount: 30_000, isFirstPurchase: true, isBirthMonth: false };
  expect(await priceOrder(order)).toEqual({ discount: 3000, payment: 27_000 });
});

test("3만 원보다 1원 적으면 할인하지 않는다", async () => {
  const order = { id: "2", amount: 29_999, isFirstPurchase: true, isBirthMonth: true };
  expect(await priceOrder(order)).toEqual({ discount: 0, payment: 29_999 });
});
