/* eslint-disable */
// All in One이 rules/login-lock.json에서 만든 파일입니다. 직접 고치지 마세요.
import { ZenEngine } from "@gorules/zen-engine";

/** 규칙에 넣는 값: 로그인 잠금 */
export interface LoginLockInput {
  /** 잠겨 있음 */
  readonly isLocked: boolean;
  /** 비밀번호가 맞음 */
  readonly isPasswordCorrect: boolean;
  /** 지금까지 연속으로 틀린 횟수 */
  readonly failures: number;
}

/** 규칙이 정한 결과: 로그인 잠금 */
export interface LoginLockResult {
  /** 결과 */
  readonly outcome: "로그인" | "거부" | "잠금" | "잠김";
}

export type LoginLockDecision =
  | { readonly allowed: true; readonly result: LoginLockResult; readonly pass: LoginLockPass }
  | { readonly allowed: false; readonly result: LoginLockResult };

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
      "name": "로그인 잠금",
      "type": "decisionTableNode",
      "position": {
        "x": 300,
        "y": 0
      },
      "content": {
        "hitPolicy": "first",
        "inputs": [
          {
            "id": "isLocked",
            "name": "잠겨 있음",
            "field": "isLocked"
          },
          {
            "id": "isPasswordCorrect",
            "name": "비밀번호가 맞음",
            "field": "isPasswordCorrect"
          },
          {
            "id": "failures",
            "name": "지금까지 연속으로 틀린 횟수",
            "field": "failures"
          }
        ],
        "outputs": [
          {
            "id": "outcome",
            "name": "결과",
            "field": "outcome"
          }
        ],
        "rules": [
          {
            "_id": "r1",
            "isLocked": "true",
            "isPasswordCorrect": "",
            "failures": "",
            "outcome": "\"잠김\""
          },
          {
            "_id": "r2",
            "isLocked": "false",
            "isPasswordCorrect": "true",
            "failures": "",
            "outcome": "\"로그인\""
          },
          {
            "_id": "r3",
            "isLocked": "false",
            "isPasswordCorrect": "false",
            "failures": "< 4",
            "outcome": "\"거부\""
          },
          {
            "_id": "r4",
            "isLocked": "false",
            "isPasswordCorrect": "false",
            "failures": ">= 4",
            "outcome": "\"잠금\""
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
    "name": "로그인 잠금",
    "usedBy": [
      "server"
    ],
    "pass": {
      "field": "outcome",
      "value": "로그인"
    },
    "conditions": [
      {
        "field": "isLocked",
        "name": "잠겨 있음",
        "type": "boolean"
      },
      {
        "field": "isPasswordCorrect",
        "name": "비밀번호가 맞음",
        "type": "boolean"
      },
      {
        "field": "failures",
        "name": "지금까지 연속으로 틀린 횟수",
        "type": "integer",
        "min": 0
      }
    ],
    "results": [
      {
        "field": "outcome",
        "name": "결과",
        "type": "enum",
        "values": [
          "로그인",
          "거부",
          "잠금",
          "잠김"
        ]
      }
    ],
    "citations": {
      "r1": [],
      "r2": [],
      "r3": [],
      "r4": []
    }
  }
};

const engine = new ZenEngine();
const decisionTable = engine.createDecision(RULE);

function checkInput(input: LoginLockInput) {
  if (!(typeof input.isLocked === "boolean")) throw new TypeError("규칙에 넣은 값이 잘못되었습니다: 잠겨 있음");
  if (!(typeof input.isPasswordCorrect === "boolean")) throw new TypeError("규칙에 넣은 값이 잘못되었습니다: 비밀번호가 맞음");
  if (!(Number.isInteger(input.failures) && input.failures >= 0)) throw new TypeError("규칙에 넣은 값이 잘못되었습니다: 지금까지 연속으로 틀린 횟수");
}

function checkResult(result: LoginLockResult) {
  if (!((["로그인","거부","잠금","잠김"] as unknown[]).includes(result.outcome))) throw new TypeError("규칙의 결과이 잘못되었습니다: 결과");
}

/** 규칙을 거쳐야만 받을 수 있는 통과증. 직접 만들 수 없다. */
export class LoginLockPass {
  readonly #subject: string;
  readonly result: LoginLockResult & { readonly outcome: "로그인" };

  private constructor(subject: string, result: LoginLockResult & { readonly outcome: "로그인" }) {
    this.#subject = subject;
    this.result = result;
  }

  /** 이 통과증이 그 사람(또는 주문 등)의 것이 아니면 거부한다. */
  assertFor(subject: string): void {
    if (this.#subject !== subject) throw new Error("다른 대상의 통과증입니다.");
  }

  static async decide(subject: string, input: LoginLockInput): Promise<LoginLockDecision> {
    checkInput(input);
    const { result: raw } = await decisionTable.evaluate(input);
    const result = Object.freeze({ ...(raw as LoginLockResult) });
    checkResult(result);
    return result.outcome === "로그인"
      ? { allowed: true, result, pass: new LoginLockPass(subject, result as LoginLockResult & { readonly outcome: "로그인" }) }
      : { allowed: false, result };
  }
}

/** 로그인 잠금: subject는 누구의(무엇의) 판단인지 구분하는 값이다. */
export const decideLoginLock = LoginLockPass.decide;
