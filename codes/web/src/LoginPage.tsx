import { LockNotice } from "../../../designs/LockNotice";

interface LoginPageProps {
  remainingSeconds: number;
}

export function LoginPage({ remainingSeconds }: LoginPageProps) {
  if (remainingSeconds > 0) return <LockNotice remainingSeconds={remainingSeconds} />;
  return (
    <form>
      <input name="id" aria-label="아이디" />
      <input name="password" type="password" aria-label="비밀번호" />
      <button type="submit">로그인</button>
    </form>
  );
}
