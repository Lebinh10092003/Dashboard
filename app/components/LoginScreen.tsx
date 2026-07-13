export default function LoginScreen() {
  return (
    <main className="login-shell">
      <section className="login-card">
        <div className="login-brand">
          <span className="brand-mark" aria-hidden="true">
            <i /><i /><i />
          </span>
          <span>Fermat Social</span>
        </div>

        <span className="login-kicker">QUẢN TRỊ TRUYỀN THÔNG</span>

        <h1>Đăng nhập để quản lý dữ liệu mạng xã hội</h1>

        <p>
          Kết nối nhiều Facebook Page và Zalo OA, lưu lịch sử đồng bộ, phân
          tích tương tác và xuất báo cáo sang Google Sheets.
        </p>

        <a
          className="chatgpt-login"
          href="/signin-with-chatgpt?return_to=%2F"
        >
          <span aria-hidden="true">✦</span>
          Đăng nhập với ChatGPT
        </a>

        <div className="login-security">
          <span aria-hidden="true">✓</span>
          <p>
            <strong>Dữ liệu được bảo vệ</strong>
            <br />
            Access Token được mã hóa trên máy chủ và không xuất hiện trong mã
            nguồn.
          </p>
        </div>
      </section>

      <aside className="login-preview" aria-hidden="true">
        <div className="preview-orb one" />
        <div className="preview-orb two" />

        <article>
          <span>Đồng bộ đa kênh</span>
          <strong>Facebook + Zalo OA</strong>
          <div className="preview-bars">
            <i /><i /><i /><i /><i />
          </div>
        </article>

        <article>
          <span>Báo cáo tập trung</span>
          <strong>Dữ liệu theo thời gian thực</strong>
          <div className="preview-metrics">
            <b>128K</b>
            <b>9.2K</b>
            <b>4.6K</b>
          </div>
        </article>
      </aside>
    </main>
  );
}
