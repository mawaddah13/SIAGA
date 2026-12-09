// template.jsx dibuat ulang setiap pindah halaman, sehingga animasi transisi selalu diputar.
export default function PublicTemplate({ children }) {
  return <div className="animate-page">{children}</div>;
}
