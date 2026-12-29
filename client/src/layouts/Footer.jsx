
export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-brand">
        <img
          src="/rona-logo.png"
          alt="Logo Rona Ponorogo"
          className="footer-logo"
        />

        <p>
          © {new Date().getFullYear()} Rona Ponorogo
          <span className="footer-separator">·</span>
          Jelajahi wisata Ponorogo
        </p>
      </div>
    </footer>
  );
}
