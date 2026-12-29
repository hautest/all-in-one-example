export interface LockNoticeProps {
  remainingSeconds: number;
}

export function LockNotice({ remainingSeconds }: LockNoticeProps) {
  const minutes = Math.max(1, Math.ceil(remainingSeconds / 60));
  return (
    <section
      role="alert"
      style={{
        maxWidth: 360,
        padding: 24,
        border: "1px solid #e5e5e5",
        borderRadius: 12,
        fontFamily: "system-ui, sans-serif",
      }}
    >
      <h2 style={{ margin: 0, fontSize: 18 }}>계정이 잠시 잠겼어요</h2>
      <p style={{ margin: "8px 0 0", color: "#525252" }}>
        {minutes}분 뒤에 다시 로그인할 수 있어요.
      </p>
    </section>
  );
}
