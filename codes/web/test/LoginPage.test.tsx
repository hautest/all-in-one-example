import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { LoginPage } from "../src/LoginPage";

test("잠기면 입력창 대신 남은 시간을 보여 준다", () => {
  const html = renderToStaticMarkup(<LoginPage remainingSeconds={61} />);
  expect(html).toContain("2분 뒤에");
  expect(html).not.toContain("<input");
});
