import { decideCouponDiscount } from "./all-in-one/coupon-discount";

export interface Order {
  id: string;
  amount: number;
  isFirstPurchase: boolean;
  isBirthMonth: boolean;
}

export async function priceOrder({ id, ...order }: Order) {
  const { result } = await decideCouponDiscount(id, order);
  const discount = Math.floor((order.amount * result.percent) / 100);
  return { discount, payment: order.amount - discount };
}
