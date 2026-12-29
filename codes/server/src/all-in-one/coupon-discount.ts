/* eslint-disable */
// All in One이 rules/coupon-discount.json에서 만든 파일입니다. 직접 고치지 마세요.
import { ZenEngine } from "@gorules/zen-engine";

/** 규칙에 넣는 값: 쿠폰 할인 */
export interface CouponDiscountInput {
  /** 주문 금액 */
  readonly amount: number;
  /** 첫 구매 */
  readonly isFirstPurchase: boolean;
  /** 생일인 달 */
  readonly isBirthMonth: boolean;
}

/** 규칙이 정한 결과: 쿠폰 할인 */
export interface CouponDiscountResult {
  /** 할인율 */
  readonly percent: number;
}

export type CouponDiscountDecision = { readonly allowed: true; readonly result: CouponDiscountResult; readonly pass: CouponDiscountPass };

const RULE = {
  "contentType": "application/vnd.gorules.decision",
  "nodes": [
    {
      "id": "input",
      "name": "조건",
      "type": "inputNode",
      "position": {
        "x": 0,
        "y": 0
      }
    },
    {
      "id": "table",
      "name": "쿠폰 할인",
      "type": "decisionTableNode",
      "position": {
        "x": 300,
        "y": 0
      },
      "content": {
        "hitPolicy": "first",
        "inputs": [
          {
            "id": "amount",
            "name": "주문 금액",
            "field": "amount"
          },
          {
            "id": "isFirstPurchase",
            "name": "첫 구매",
            "field": "isFirstPurchase"
          },
          {
            "id": "isBirthMonth",
            "name": "생일인 달",
            "field": "isBirthMonth"
          }
        ],
        "outputs": [
          {
            "id": "percent",
            "name": "할인율",
            "field": "percent"
          }
        ],
        "rules": [
          {
            "_id": "r1",
            "amount": "< 50000",
            "isFirstPurchase": "",
            "isBirthMonth": "",
            "percent": "0"
          },
          {
            "_id": "r2",
            "amount": ">= 50000",
            "isFirstPurchase": "true",
            "isBirthMonth": "true",
            "percent": "25"
          },
          {
            "_id": "r3",
            "amount": ">= 50000",
            "isFirstPurchase": "false",
            "isBirthMonth": "true",
            "percent": "25"
          },
          {
            "_id": "r4",
            "amount": ">= 50000",
            "isFirstPurchase": "true",
            "isBirthMonth": "false",
            "percent": "10"
          },
          {
            "_id": "r5",
            "amount": ">= 50000",
            "isFirstPurchase": "false",
            "isBirthMonth": "false",
            "percent": "0"
          }
        ]
      }
    },
    {
      "id": "output",
      "name": "결과",
      "type": "outputNode",
      "position": {
        "x": 600,
        "y": 0
      }
    }
  ],
  "edges": [
    {
      "id": "input-table",
      "sourceId": "input",
      "targetId": "table",
      "type": "edge"
    },
    {
      "id": "table-output",
      "sourceId": "table",
      "targetId": "output",
      "type": "edge"
    }
  ],
  "allInOne": {
    "name": "쿠폰 할인",
    "usedBy": [
      "server"
    ],
    "conditions": [
      {
        "field": "amount",
        "name": "주문 금액",
        "type": "integer",
        "min": 0
      },
      {
        "field": "isFirstPurchase",
        "name": "첫 구매",
        "type": "boolean"
      },
      {
        "field": "isBirthMonth",
        "name": "생일인 달",
        "type": "boolean"
      }
    ],
    "results": [
      {
        "field": "percent",
        "name": "할인율",
        "type": "integer",
        "min": 0,
        "max": 100
      }
    ],
    "citations": {
      "r1": [],
      "r2": [],
      "r3": [],
      "r4": [],
      "r5": []
    }
  }
};

const engine = new ZenEngine();
const decisionTable = engine.createDecision(RULE);
// 타입을 보지 않는 코드에서도 통과증을 직접 만들지 못하게, 이 파일만 아는 값을 확인한다.
const KEY = Symbol("coupon-discount");

function checkInput(input: CouponDiscountInput) {
  if (!(Number.isInteger(input.amount) && input.amount >= 0)) throw new TypeError("규칙에 넣은 값이 잘못되었습니다: 주문 금액");
  if (!(typeof input.isFirstPurchase === "boolean")) throw new TypeError("규칙에 넣은 값이 잘못되었습니다: 첫 구매");
  if (!(typeof input.isBirthMonth === "boolean")) throw new TypeError("규칙에 넣은 값이 잘못되었습니다: 생일인 달");
}

function checkResult(result: CouponDiscountResult) {
  if (!(Number.isInteger(result.percent) && result.percent >= 0 && result.percent <= 100)) throw new TypeError("규칙의 결과가 잘못되었습니다: 할인율");
}

/** 규칙을 거쳐야만 받을 수 있는 통과증. 직접 만들 수 없다. */
export class CouponDiscountPass {
  readonly #subject: string;
  readonly result: CouponDiscountResult;

  private constructor(key: symbol, subject: string, result: CouponDiscountResult) {
    if (key !== KEY) throw new TypeError("통과증은 규칙을 거쳐야만 받을 수 있습니다.");
    this.#subject = subject;
    this.result = result;
  }

  /** 이 통과증이 그 사람(또는 주문 등)의 것이 아니면 거부한다. */
  assertFor(subject: string): void {
    if (this.#subject !== subject) throw new Error("다른 대상의 통과증입니다.");
  }

  static async decide(subject: string, values: CouponDiscountInput): Promise<CouponDiscountDecision> {
    if (typeof subject !== "string" || subject === "") {
      throw new TypeError("누구의(무엇의) 판단인지 구분하는 값이 없습니다.");
    }
    // 검사한 값과 규칙에 넣는 값이 달라지지 않게 한 번만 읽어 둔다.
    const input: CouponDiscountInput = { amount: values.amount, isFirstPurchase: values.isFirstPurchase, isBirthMonth: values.isBirthMonth };
    checkInput(input);
    const { result: raw } = await decisionTable.evaluate(input);
    const result = Object.freeze({ ...(raw as CouponDiscountResult) });
    checkResult(result);
    return { allowed: true, result, pass: new CouponDiscountPass(KEY, subject, result as CouponDiscountResult) };
  }
}

/** 쿠폰 할인: subject는 누구의(무엇의) 판단인지 구분하는 값이다. */
export const decideCouponDiscount = CouponDiscountPass.decide;
