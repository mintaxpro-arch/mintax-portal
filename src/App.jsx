import { Link, Route, Routes, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import Home from "./pages/Home.jsx";
import IntakePage from "./pages/IntakePage.jsx";
import RequestPage from "./pages/RequestPage.jsx";
import ServicesPage from "./pages/ServicesPage.jsx";
import FAQPage from "./pages/FAQPage.jsx";
import AdminBoard from "./pages/AdminBoard.jsx";
import "./App.css";

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const isAdmin = location.pathname === "/admin";

  // 페이지 이동 시 메뉴 닫기
  useEffect(() => { setMenuOpen(false); }, [location]);

  return (
    <div className="app">
      {/* ═══ HEADER ═══ */}
      <header className="hd">
        <div className="hd-inner">
          <Link to="/" className="hd-logo">
            <div className="hd-logo-mark">MT</div>
            <div className="hd-logo-text">
              <span className="hd-logo-name">세무회계 민택스</span>
              <span className="hd-logo-sub">Min Tax, Max Trust</span>
            </div>
          </Link>

          <nav className={`hd-nav ${menuOpen ? "open" : ""}`}>
            <Link to="/" className="hd-link">홈</Link>
            <Link to="/services/inheritance" className="hd-link">전문분야</Link>
            <Link to="/faq" className="hd-link">FAQ</Link>
            <Link to="/intake" className="hd-link">상담예약</Link>
            <Link to="/admin" className="hd-link">⚙️ 관리</Link>
            <Link to="/intake" className="hd-cta">무료 상담 예약 →</Link>
          </nav>

          <button className="hd-hamburger" onClick={() => setMenuOpen(!menuOpen)} aria-label="메뉴">
            <span /><span /><span />
          </button>
        </div>
      </header>

      {/* ═══ ROUTES ═══ */}
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/intake" element={<IntakePage />} />
          <Route path="/services/:id" element={<ServicesPage />} />
          <Route path="/faq" element={<FAQPage />} />
          <Route path="/admin" element={<AdminBoard />} />
          <Route path="/r/:token" element={<RequestPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      {/* ═══ FOOTER (관리 페이지에서는 숨김) ═══ */}
      {!isAdmin && (
        <footer className="ft">
          <div className="ft-inner">
            <div className="ft-brand">
              <div className="hd-logo-mark ft-mark">MT</div>
              <div>
                <div className="ft-name">세무회계 민택스</div>
                <div className="ft-slogan">Min Tax, Max Trust</div>
              </div>
            </div>
            <div className="ft-info">
              <p>대표 세무사: 민OO | 사업자등록번호: 000-00-00000</p>
              <p>서울특별시 OO구 OO로 00, 0층</p>
              <p>Tel: 02-0000-0000 | Email: contact@mintax.kr</p>
            </div>
            <div className="ft-copy">© 2026 세무회계 민택스. All rights reserved.</div>
          </div>
        </footer>
      )}
    </div>
  );
}

function NotFound() {
  return (
    <div className="nf">
      <div className="nf-icon">🔍</div>
      <h2 className="nf-title">페이지를 찾을 수 없습니다</h2>
      <p className="nf-desc">주소를 확인해주세요.</p>
      <Link to="/" className="nf-link">홈으로 돌아가기</Link>
    </div>
  );
}
