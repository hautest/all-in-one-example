import { createServer } from "node:http";
import { createLogin, type Account } from "./login";
import { priceOrder } from "./order";

const accounts = new Map<string, Account>([
  ["demo", { password: "demo-password", failures: 0, lockedUntil: 0 }],
]);
const login = createLogin(accounts, Date.now);

const server = createServer(async (request, response) => {
  const url = new URL(request.url ?? "/", "http://localhost");
  const reply = (status: number, body: object) => {
    response.writeHead(status, { "content-type": "application/json" });
    response.end(JSON.stringify(body));
  };
  try {
    if (url.pathname === "/login") {
      const result = await login(
        url.searchParams.get("id") ?? "",
        url.searchParams.get("password") ?? "",
      );
      reply(result.ok ? 200 : 401, result);
    } else if (url.pathname === "/order") {
      reply(
        200,
        await priceOrder({
          id: "demo-order",
          amount: Number(url.searchParams.get("amount")),
          isFirstPurchase: url.searchParams.get("first") === "true",
          isBirthMonth: url.searchParams.get("birthday") === "true",
        }),
      );
    } else {
      reply(404, { message: "없는 주소입니다." });
    }
  } catch (error) {
    reply(400, { message: error instanceof Error ? error.message : "처리하지 못했습니다." });
  }
});

server.listen(Number(process.env.PORT ?? 4000));
